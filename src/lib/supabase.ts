import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Helper Supabase Storage & REST API.
 *
 * - getSupabaseAdmin()  → service_role key, HANYA untuk server (API route).
 *                         Melewati RLS sehingga bisa membaca/menulis semua tabel
 *                         dan mengunggah file ke bucket.
 * - getSupabasePublic() → anon key, aman untuk client.
 *
 * Bucket publik:
 *   1. persyaratan-surat → berkas syarat dari Pemohon
 *   2. arsip-surat       → hasil scan surat bertanda tangan/stempel dari TU
 */

export const BUCKETS = {
  persyaratan: "persyaratan-surat",
  arsip: "arsip-surat",
} as const;

let adminClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Supabase belum dikonfigurasi: isi NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di .env.local"
    );
  }
  if (!adminClient) {
    adminClient = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminClient;
}

let publicClient: SupabaseClient | null = null;

export function getSupabasePublic(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      "Supabase belum dikonfigurasi: isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local"
    );
  }
  if (!publicClient) {
    publicClient = createClient(url, anonKey);
  }
  return publicClient;
}

/** URL publik file di bucket */
export function publicFileUrl(bucket: string, path: string): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  return `${url}/storage/v1/object/public/${bucket}/${path}`;
}

/** Ekstensi file yang diizinkan untuk unggahan */
export const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function validateUploadFile(file: File): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return "Format file harus PDF, JPG, atau PNG.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "Ukuran file maksimal 10 MB.";
  }
  return null;
}
