import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import { deleteSurat, updateSurat } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { getMode } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

/** Cari surat by id lintas backend (db.ts hanya punya by permohonanId) */
async function cariSurat(id: string) {
  if (getMode() === "prisma") {
    const s = await prisma.surat.findUnique({
      where: { id },
      include: {
        permohonan: { include: { user: true, jenisSurat: true } },
        createdBy: true,
        approvedBy: true,
        arsip: true,
      },
    });
    return s ? (JSON.parse(JSON.stringify(s)) as NonNullable<typeof s>) : null;
  }
  // mode supabase / demo: telusuri lewat permohonan
  const semua = await import("@/lib/db").then((m) => m.listAllSurat());
  return semua.find((s) => s.id === id) ?? null;
}

async function muat(id: string, req: Request, roles?: ("PEMOHON" | "TU" | "KEPSEK")[]) {
  const user = await requireAuth(req, roles);
  if (user instanceof NextResponse) return { user, res: user };
  const surat = await cariSurat(id);
  if (!surat) return { user, res: gagal("Surat tidak ditemukan.", 404) };
  if (user.role === "PEMOHON" && surat.permohonan?.userId !== user.id) {
    return { user, res: gagal("Ini bukan surat Anda.", 403) };
  }
  return { user, res: null, surat };
}

/** GET /api/surat/[id] → detail surat + relasi */
export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req);
  if (hasil.res) return hasil.res;
  return ok({ surat: hasil.surat });
}

/**
 * PUT /api/surat/[id] (TU) — kelola konsep surat:
 *   { isiSurat, aksi: "simpan" | "kirim" }
 *   simpan → status DRAFT (perbaikan REVISI juga lewat aksi ini)
 *   kirim  → status MENUNGGU_KEPSEK
 */
export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req, ["TU"]);
  if (hasil.res) return hasil.res;
  const { surat } = hasil;

  let body: { isiSurat?: string; aksi?: string };
  try {
    body = await req.json();
  } catch {
    return gagal("Format permintaan tidak valid.");
  }

  const aksi = body.aksi ?? "simpan";
  const isiSurat = (body.isiSurat ?? "").trim();
  if (!isiSurat) return gagal("Isi surat tidak boleh kosong.");

  if (aksi === "kirim") {
    if (!["DRAFT", "REVISI"].includes(surat.statusPersetujuan)) {
      return gagal(
        "Hanya konsep berstatus Draf atau Revisi yang dapat dikirim ke Kepsek.",
        409
      );
    }
    const updated = await updateSurat(id, {
      isiSurat,
      statusPersetujuan: "MENUNGGU_KEPSEK",
      catatanRevisi: null,
    });
    return ok({ surat: updated });
  }

  if (aksi === "simpan") {
    if (!["DRAFT", "REVISI"].includes(surat.statusPersetujuan)) {
      return gagal(
        "Konsep yang sudah dikirim ke Kepsek tidak dapat diubah di sini.",
        409
      );
    }
    const updated = await updateSurat(id, { isiSurat });
    return ok({ surat: updated });
  }

  return gagal("Aksi tidak dikenal (simpan | kirim).");
}

/** DELETE /api/surat/[id] (TU) — hapus konsep draf */
export async function DELETE(req: Request, { params }: Params) {
  const { id } = await params;
  const hasil = await muat(id, req, ["TU"]);
  if (hasil.res) return hasil.res;
  const { surat } = hasil;

  if (surat.statusPersetujuan !== "DRAFT") {
    return gagal("Hanya konsep berstatus Draf yang dapat dihapus.", 409);
  }
  await deleteSurat(id);
  return ok({ ok: true });
}
