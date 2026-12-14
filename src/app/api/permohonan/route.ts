import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import { createPermohonan, listAllPermohonan, listPermohonanByUser } from "@/lib/db";
import { simpanFile } from "@/lib/upload";
import { BUCKETS } from "@/lib/supabase";

/**
 * GET  /api/permohonan          → daftar permohonan sesuai role
 *      ?userId=xxx               → milik user tertentu (PEMOHON)
 *      ?semua=1                  → semua permohonan (TU/KEPSEK)
 * POST /api/permohonan          → buat pengajuan baru (PEMOHON, multipart)
 */
export async function GET(req: Request) {
  const user = await requireAuth(req);
  if (user instanceof NextResponse) return user;

  const url = new URL(req.url);
  const userId = url.searchParams.get("userId");
  const semua = url.searchParams.get("semua") === "1";

  if (semua) {
    if (user.role === "PEMOHON") {
      return gagal("Anda tidak memiliki akses untuk melihat semua permohonan.", 403);
    }
    return ok({ permohonan: await listAllPermohonan() });
  }

  const targetId = userId ?? (user.role === "PEMOHON" ? user.id : null);
  if (!targetId) {
    return gagal("Parameter userId wajib diisi.", 400);
  }
  if (user.role === "PEMOHON" && targetId !== user.id) {
    return gagal("Anda hanya dapat melihat permohonan Anda sendiri.", 403);
  }
  return ok({ permohonan: await listPermohonanByUser(targetId) });
}

export async function POST(req: Request) {
  const user = await requireAuth(req, ["PEMOHON"]);
  if (user instanceof NextResponse) return user;

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return gagal("Format permintaan tidak valid (butuh multipart/form-data).");
  }

  const jenisSuratId = String(form.get("jenisSuratId") ?? "").trim();
  const perihal = String(form.get("perihal") ?? "").trim();
  const keteranganKeperluan = String(form.get("keteranganKeperluan") ?? "").trim();
  const file = form.get("filePersyaratan");

  if (!jenisSuratId || !perihal || !keteranganKeperluan) {
    return gagal("Jenis surat, perihal, dan keterangan keperluan wajib diisi.");
  }
  if (!(file instanceof File) || file.size === 0) {
    return gagal("Berkas persyaratan wajib diunggah (PDF/JPG/PNG, maks 10 MB).");
  }

  let filePersyaratan: string;
  try {
    filePersyaratan = await simpanFile(file, BUCKETS.persyaratan, "persyaratan");
  } catch (e) {
    return gagal((e as Error).message, 500);
  }

  const permohonan = await createPermohonan({
    userId: user.id,
    jenisSuratId,
    perihal,
    keteranganKeperluan,
    filePersyaratan,
  });
  return ok({ permohonan }, { status: 201 });
}
