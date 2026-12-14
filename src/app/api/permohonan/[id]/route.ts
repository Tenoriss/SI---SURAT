import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import {
  deletePermohonan,
  findPermohonan,
  updatePermohonan,
} from "@/lib/db";
import { simpanFile } from "@/lib/upload";
import { BUCKETS } from "@/lib/supabase";
import type { StatusPermohonan } from "@/lib/types";

type Params = { params: Promise<{ id: string }> };

const STATUS_VALID: StatusPermohonan[] = [
  "MENUNGGU_VERIFIKASI",
  "DITOLAK",
  "DIPROSES_TU",
  "SELESAI",
];

async function muat(id: string, req: Request) {
  const user = await requireAuth(req);
  if (user instanceof NextResponse) return { user, res: user };
  const p = await findPermohonan(id);
  if (!p) return { user, res: gagal("Permohonan tidak ditemukan.", 404) };
  if (user.role === "PEMOHON" && p.userId !== user.id) {
    return { user, res: gagal("Ini bukan permohonan Anda.", 403) };
  }
  return { user, res: null, p };
}

/** GET /api/permohonan/[id] → detail permohonan */
export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req);
  if (hasil.res) return hasil.res;
  return ok({ permohonan: hasil.p });
}

/**
 * PUT /api/permohonan/[id]
 * - PEMOHON: ubah data selama status masih MENUNGGU_VERIFIKASI (JSON atau
 *   multipart jika filePersyaratan ikut diganti).
 * - TU: ubah status verifikasi (DIPROSES_TU / DITOLAK + catatanPenolakan).
 */
export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req);
  if (hasil.res) return hasil.res;
  const { user, p } = hasil;

  const contentType = req.headers.get("content-type") ?? "";
  let fields: Record<string, string> = {};
  let file: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData();
    for (const [k, v] of form.entries()) {
      if (v instanceof File) {
        if (k === "filePersyaratan" && v.size > 0) file = v;
      } else {
        fields[k] = String(v);
      }
    }
  } else {
    try {
      const body = await req.json();
      fields = Object.fromEntries(
        Object.entries(body).map(([k, v]) => [k, String(v ?? "")])
      );
    } catch {
      return gagal("Format permintaan tidak valid.");
    }
  }

  // ── Aksi TU: verifikasi / tolak ──────────────────────────────────────
  if (user.role === "TU") {
    if (!("status" in fields)) {
      return gagal("Field status wajib diisi untuk aksi verifikasi.");
    }
    const status = fields.status as StatusPermohonan;
    if (!STATUS_VALID.includes(status)) {
      return gagal("Status tidak valid.");
    }
    if (status === "DITOLAK") {
      const alasan = (fields.catatanPenolakan ?? "").trim();
      if (!alasan) {
        return gagal("Alasan penolakan wajib diisi.");
      }
      const updated = await updatePermohonan(id, {
        status: "DITOLAK",
        catatanPenolakan: alasan,
      });
      return ok({ permohonan: updated });
    }
    if (status !== "DIPROSES_TU") {
      return gagal("Status verifikasi harus DIPROSES_TU atau DITOLAK.");
    }
    const updated = await updatePermohonan(id, {
      status: "DIPROSES_TU",
      catatanPenolakan: null,
    });
    return ok({ permohonan: updated });
  }

  // ── Aksi PEMOHON: ubah selama MENUNGGU_VERIFIKASI ────────────────────
  if (p.status !== "MENUNGGU_VERIFIKASI") {
    return gagal(
      "Permohonan tidak dapat diubah karena sudah diproses atau selesai.",
      409
    );
  }

  const data: Parameters<typeof updatePermohonan>[1] = {};
  if (fields.jenisSuratId) data.jenisSuratId = fields.jenisSuratId;
  if (fields.perihal !== undefined) {
    const perihal = fields.perihal.trim();
    if (!perihal) return gagal("Perihal wajib diisi.");
    data.perihal = perihal;
  }
  if (fields.keteranganKeperluan !== undefined) {
    const ket = fields.keteranganKeperluan.trim();
    if (!ket) return gagal("Keterangan keperluan wajib diisi.");
    data.keteranganKeperluan = ket;
  }
  if (file) {
    try {
      data.filePersyaratan = await simpanFile(file, BUCKETS.persyaratan, "persyaratan");
    } catch (e) {
      return gagal((e as Error).message, 500);
    }
  }
  if (Object.keys(data).length === 0) {
    return gagal("Tidak ada perubahan untuk disimpan.");
  }

  const updated = await updatePermohonan(id, data);
  return ok({ permohonan: updated });
}

/** DELETE /api/permohonan/[id] → hapus selama masih MENUNGGU_VERIFIKASI */
export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req);
  if (hasil.res) return hasil.res;
  const { user, p } = hasil;

  const boleh =
    (user.role === "PEMOHON" && p.status === "MENUNGGU_VERIFIKASI") ||
    user.role === "TU";
  if (!boleh) {
    return gagal(
      "Hanya permohonan berstatus Menunggu Verifikasi yang dapat dihapus.",
      409
    );
  }
  if (p.surat && p.surat.statusPersetujuan !== "DRAFT") {
    return gagal("Tidak dapat menghapus: sudah ada konsep surat terkait.", 409);
  }
  await deletePermohonan(id);
  return ok({ ok: true });
}
