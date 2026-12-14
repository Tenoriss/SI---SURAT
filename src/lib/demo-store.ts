/**
 * Penyimpanan demo in-memory (fallback).
 *
 * Dipakai otomatis apabila database tidak dapat dijangkau dari server
 * (mis. pratinjau lokal tanpa koneksi ke Supabase). Data di sini meniru
 * data seed yang sama dengan Supabase, sehingga seluruh alur aplikasi
 * tetap dapat dicoba end-to-end. Perubahan hanya tersimpan selama
 * proses server berjalan.
 */
import bcrypt from "bcryptjs";
import type {
  ArsipSurat,
  JenisSurat,
  Permohonan,
  RiwayatBackup,
  Surat,
  User,
} from "./types";

/**
 * Simpan data di globalThis agar tetap satu instance walau Next.js dev
 * memuat modul route secara terpisah (hot-reload juga aman).
 */
function simpanGlobal<T>(key: string, init: () => T): T {
  const g = globalThis as unknown as Record<string, unknown>;
  if (!(key in g)) g[key] = init();
  return g[key] as T;
}

const HASH = bcrypt.hashSync("password123", 10);

function hariLalu(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const demoUsers: User[] = simpanGlobal("__sisurat_users", () => [
  {
    id: "u-pemohon",
    namaLengkap: "Budi Santoso",
    username: "pemohon",
    email: "pemohon@sisurat.sch.id",
    password: HASH,
    role: "PEMOHON",
    nomorIdentitas: "2024001234",
    createdAt: hariLalu(30),
  },
  {
    id: "u-tu",
    namaLengkap: "Siti Rahayu",
    username: "tu",
    email: "tu@sisurat.sch.id",
    password: HASH,
    role: "TU",
    nomorIdentitas: "198505152010012001",
    createdAt: hariLalu(30),
  },
  {
    id: "u-kepsek",
    namaLengkap: "Dr. H. Ahmad Fauzi",
    username: "kepsek",
    email: "kepsek@sisurat.sch.id",
    password: HASH,
    role: "KEPSEK",
    nomorIdentitas: "197001011995031002",
    createdAt: hariLalu(30),
  },
]);

export const demoJenisSurat: JenisSurat[] = simpanGlobal("__sisurat_jenis", () => [
  {
    id: "js-1",
    kodeSurat: "421.3",
    namaJenis: "Surat Keterangan Aktif Siswa",
    templateKonsep: `SURAT KETERANGAN AKTIF SISWA

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa aktif di sekolah kami.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
  {
    id: "js-2",
    kodeSurat: "422.2",
    namaJenis: "Surat Keterangan Pindah Sekolah",
    templateKonsep: `SURAT KETERANGAN PINDAH SEKOLAH

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa kami yang mengajukan pindah sekolah.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
  {
    id: "js-3",
    kodeSurat: "423.1",
    namaJenis: "Surat Keterangan Kelakuan Baik",
    templateKonsep: `SURAT KETERANGAN KELAKUAN BAIK

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa kami dengan kelakuan baik selama menempuh pendidikan.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
]);

export const demoPermohonan: Permohonan[] = simpanGlobal("__sisurat_permohonan", () => [
  {
    id: "p-1",
    userId: "u-pemohon",
    jenisSuratId: "js-1",
    perihal: "Pengajuan beasiswa prestasi",
    keteranganKeperluan:
      "Memerlukan surat keterangan aktif siswa untuk melengkapi berkas beasiswa prestasi tingkat kota.",
    filePersyaratan: null,
    status: "MENUNGGU_VERIFIKASI",
    catatanPenolakan: null,
    createdAt: hariLalu(2),
    updatedAt: hariLalu(2),
  },
  {
    id: "p-2",
    userId: "u-pemohon",
    jenisSuratId: "js-3",
    perihal: "Pendaftaran lomba olimpiade",
    keteranganKeperluan:
      "Memerlukan surat keterangan kelakuan baik untuk pendaftaran lomba olimpiade sains tingkat provinsi.",
    filePersyaratan: null,
    status: "DIPROSES_TU",
    catatanPenolakan: null,
    createdAt: hariLalu(5),
    updatedAt: hariLalu(4),
  },
  {
    id: "p-3",
    userId: "u-pemohon",
    jenisSuratId: "js-2",
    perihal: "Pindah ke sekolah negeri",
    keteranganKeperluan:
      "Memerlukan surat keterangan pindah sekolah untuk proses mutasi ke sekolah negeri di kota yang sama.",
    filePersyaratan: null,
    status: "SELESAI",
    catatanPenolakan: null,
    createdAt: hariLalu(10),
    updatedAt: hariLalu(8),
  },
]);

export const demoSurat: Surat[] = simpanGlobal("__sisurat_surat", () => [
  {
    id: "s-2",
    permohonanId: "p-2",
    nomorUrut: null,
    nomorSurat: null,
    isiSurat: `SURAT KETERANGAN KELAKUAN BAIK

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : Budi Santoso
NISN        : 2024001234
Perihal     : Pendaftaran lomba olimpiade

adalah benar siswa kami dengan kelakuan baik selama menempuh pendidikan.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, 14 Desember 2026
Kepala Sekolah,

(............................)`,
    statusPersetujuan: "MENUNGGU_KEPSEK",
    catatanRevisi: null,
    fileSalinanDigital: null,
    tanggalDisetujui: null,
    createdById: "u-tu",
    approvedById: null,
    createdAt: hariLalu(4),
    updatedAt: hariLalu(4),
  },
  {
    id: "s-3",
    permohonanId: "p-3",
    nomorUrut: 1,
    nomorSurat: "001/422.2/SMK-YS/XII/2026",
    isiSurat: `SURAT KETERANGAN PINDAH SEKOLAH

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : Budi Santoso
NISN        : 2024001234
Perihal     : Pindah ke sekolah negeri

adalah benar siswa kami yang mengajukan pindah sekolah.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, 6 Desember 2026
Kepala Sekolah,

(............................)`,
    statusPersetujuan: "DISETUJUI",
    catatanRevisi: null,
    fileSalinanDigital: null,
    tanggalDisetujui: hariLalu(8),
    createdById: "u-tu",
    approvedById: "u-kepsek",
    createdAt: hariLalu(9),
    updatedAt: hariLalu(8),
  },
]);

export const demoArsip: ArsipSurat[] = simpanGlobal("__sisurat_arsip", () => [
  {
    id: "a-3",
    suratId: "s-3",
    kataKunci: "pindah sekolah budi santoso mutasi",
    fileScanArsip:
      "https://jlekoumotaeearucltwc.supabase.co/storage/v1/object/public/arsip-surat/contoh-scan-pindah-sekolah.pdf",
    tanggalArsip: hariLalu(7),
    diarsipkanoleh: "u-tu",
  },
]);

export const demoRiwayatBackup: RiwayatBackup[] = simpanGlobal("__sisurat_backup", (): RiwayatBackup[] => []);

const counter = simpanGlobal("__sisurat_counter", () => ({ n: 1000 }));
export function demoId(prefix: string): string {
  counter.n += 1;
  return `${prefix}-${counter.n}`;
}
