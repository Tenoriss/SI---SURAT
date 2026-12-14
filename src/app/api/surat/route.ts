import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import {
  createSurat,
  findJenisSurat,
  findPermohonan,
  findSuratByPermohonan,
  listAllSurat,
} from "@/lib/db";
import { renderTemplate } from "@/lib/nomor-surat";
import { formatTanggal } from "@/lib/format";

/**
 * GET  /api/surat               → daftar surat sesuai role & filter
 *      ?status=DRAFT            → filter statusPersetujuan
 *      ?userId=xxx              → surat milik pemohon tertentu
 * POST /api/surat               → buat konsep surat dari permohonan (TU)
 */
export async function GET(req: Request) {
  const user = await requireAuth(req);
  if (user instanceof NextResponse) return user;

  const url = new URL(req.url);
  const status = url.searchParams.get("status");
  const userId = url.searchParams.get("userId");

  let surat = await listAllSurat();

  if (user.role === "PEMOHON") {
    const idPemohon = userId ?? user.id;
    if (idPemohon !== user.id) {
      return gagal("Anda hanya dapat melihat surat Anda sendiri.", 403);
    }
    surat = surat.filter((s) => s.permohonan?.userId === user.id);
    // Pemohon hanya melihat surat yang sudah terbit (SELESAI)
    surat = surat.filter((s) => s.statusPersetujuan === "DISETUJUI");
  }

  if (status) {
    surat = surat.filter((s) => s.statusPersetujuan === status);
  }
  return ok({ surat });
}

/** POST /api/surat — buat konsep dari permohonan terverifikasi (TU) */
export async function POST(req: Request) {
  const user = await requireAuth(req, ["TU"]);
  if (user instanceof NextResponse) return user;

  let body: { permohonanId?: string; isiSurat?: string };
  try {
    body = await req.json();
  } catch {
    return gagal("Format permintaan tidak valid.");
  }

  const permohonanId = (body.permohonanId ?? "").trim();
  if (!permohonanId) return gagal("permohonanId wajib diisi.");

  const p = await findPermohonan(permohonanId);
  if (!p) return gagal("Permohonan tidak ditemukan.", 404);
  if (p.status !== "DIPROSES_TU") {
    return gagal(
      "Hanya permohonan berstatus Diproses TU yang dapat dijadikan konsep surat.",
      409
    );
  }
  const existing = await findSuratByPermohonan(permohonanId);
  if (existing) {
    return gagal("Konsep surat untuk permohonan ini sudah ada.", 409);
  }

  const jenis = await findJenisSurat(p.jenisSuratId);
  if (!jenis) return gagal("Jenis surat tidak ditemukan.", 404);

  // Isi otomatis dari template JenisSurat
  const isi =
    body.isiSurat?.trim() ||
    renderTemplate(jenis.templateKonsep, {
      nomorSurat: "—",
      namaPemohon: p.user?.namaLengkap ?? "—",
      nomorIdentitas: p.user?.nomorIdentitas ?? "—",
      perihal: p.perihal,
      tanggal: formatTanggal(new Date()),
    });

  const surat = await createSurat({
    permohonanId,
    isiSurat: isi,
    createdById: user.id,
  });
  return ok({ surat }, { status: 201 });
}
