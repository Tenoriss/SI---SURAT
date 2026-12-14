import { randomUUID } from "crypto";
import {
  BUCKETS,
  getSupabaseAdmin,
  publicFileUrl,
  validateUploadFile,
} from "./supabase";
import { getMode } from "./db";

/**
 * Simpan berkas ke Supabase Storage.
 * - Mode "prisma"/"supabase" (production): unggah sungguhan ke bucket.
 * - Mode "demo" (pratinjau lokal): URL disimulasikan agar alur aplikasi
 *   tetap bisa dicoba tanpa koneksi storage.
 *
 * @returns URL publik file tersimpan.
 */
export async function simpanFile(
  file: File,
  bucket: (typeof BUCKETS)[keyof typeof BUCKETS],
  prefix: "persyaratan" | "scan"
): Promise<string> {
  const salah = validateUploadFile(file);
  if (salah) throw new Error(salah);
  if (!file.size) throw new Error("File tidak boleh kosong.");

  const ext = (file.name.split(".").pop() ?? "bin").toLowerCase();
  const aman = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-40);
  const path = `${prefix}-${randomUUID()}-${aman}`;

  if (getMode() === "demo") {
    // Simulasi penyimpanan untuk mode demo
    return `/demo/${bucket}/${path}`;
  }

  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const { error } = await getSupabaseAdmin()
      .storage.from(bucket)
      .upload(path, buf, { contentType: file.type, upsert: false });
    if (error) throw new Error(`Gagal mengunggah file: ${error.message}`);
    return publicFileUrl(bucket, path);
  } catch (e) {
    if (process.env.NODE_ENV !== "production") {
      // Storage tidak terjangkau (mis. sandbox) → jatuh ke simulasi
      console.warn("[upload] storage tidak terjangkau:", (e as Error).message);
      return `/demo/${bucket}/${path}`;
    }
    throw e;
  }
}
