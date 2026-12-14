import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import {
  createArsip,
  listArsip,
  listSuratDisetujuiTanpaArsip,
} from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { getMode } from "@/lib/db";
import { simpanFile } from "@/lib/upload";
import { BUCKETS } from "@/lib/supabase";

/**
 * GET  /api/arsip               → pencarian arsip (?q=kata) + surat
 *                                  DISETUJUI yang belum diarsipkan (TU)
 * POST /api/arsip               → arsipkan surat jadi (TU, multipart)
 */
export async function GET(req: Request) {
  const user = await requireAuth(req, ["TU", "KEPSEK"]);
  if (user instanceof NextResponse) return user;

  const url = new URL(req.url);
  const q = url.searchParams.get("q") ?? "";
  const perluArsip = url.searchParams.get("perluArsip") === "1";

  const hasil: Record<string, unknown> = {
    arsip: await listArsip(q || undefined),
  };
  if (perluArsip && user.role === "TU") {
    hasil.perluArsip = await listSuratDisetujuiTanpaArsip();
  }
  return ok(hasil);
}

/** POST /api/arsip — unggah scan bertanda tangan/stempel + kata kunci (TU) */
export async function POST(req: Request) {
  const user = await requireAuth(req, ["TU"]);
  if (user instanceof NextResponse) return user;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return gagal("Format permintaan tidak valid (butuh multipart/form-data).");
  }

  const suratId = String(form.get("suratId") ?? "").trim();
  const kataKunci = String(form.get("kataKunci") ?? "").trim();
  const file = form.get("fileScanArsip");

  if (!suratId || !kataKunci) {
    return gagal("Surat dan kata kunci wajib diisi.");
  }
  if (!(file instanceof File) || file.size === 0) {
    return gagal("File scan arsip wajib diunggah (PDF/JPG/PNG, maks 10 MB).");
  }

  // Pastikan surat berstatus DISETUJUI dan belum diarsipkan
  let surat: { statusPersetujuan: string; permohonanId: string } | null = null;
  if (getMode() === "prisma") {
    surat = await prisma.surat.findUnique({
      where: { id: suratId },
      select: { statusPersetujuan: true, permohonanId: true },
    });
  } else {
    const semua = await import("@/lib/db").then((m) => m.listAllSurat());
    surat =
      semua
        .filter((s) => s.id === suratId)
        .map((s) => ({
          statusPersetujuan: s.statusPersetujuan,
          permohonanId: s.permohonanId,
        }))[0] ?? null;
  }
  if (!surat) return gagal("Surat tidak ditemukan.", 404);
  if (surat.statusPersetujuan !== "DISETUJUI") {
    return gagal("Hanya surat yang sudah disetujui Kepsek yang dapat diarsipkan.", 409);
  }

  const sudah = await listArsip();
  if (sudah.some((a) => a.suratId === suratId)) {
    return gagal("Surat ini sudah pernah diarsipkan.", 409);
  }

  let fileScanArsip: string;
  try {
    fileScanArsip = await simpanFile(file, BUCKETS.arsip, "scan");
  } catch (e) {
    return gagal((e as Error).message, 500);
  }

  const arsip = await createArsip({
    suratId,
    kataKunci,
    fileScanArsip,
    diarsipkanoleh: user.id,
  });
  return ok({ arsip }, { status: 201 });
}
