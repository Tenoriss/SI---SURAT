// ─── Tipe data SI-SURAT (selaras dengan prisma/schema.prisma) ──────────────

export type Role = "PEMOHON" | "TU" | "KEPSEK";

export type StatusPermohonan =
  | "MENUNGGU_VERIFIKASI"
  | "DITOLAK"
  | "DIPROSES_TU"
  | "SELESAI";

export type StatusPersetujuan =
  | "DRAFT"
  | "MENUNGGU_KEPSEK"
  | "REVISI"
  | "DISETUJUI";

export type StatusBackup = "BERHASIL" | "GAGAL";

export interface User {
  id: string;
  namaLengkap: string;
  username: string;
  email: string;
  password: string;
  role: Role;
  nomorIdentitas: string | null;
  createdAt: string;
}

export interface JenisSurat {
  id: string;
  kodeSurat: string;
  namaJenis: string;
  templateKonsep: string;
}

export interface Permohonan {
  id: string;
  userId: string;
  jenisSuratId: string;
  perihal: string;
  keteranganKeperluan: string;
  filePersyaratan: string | null;
  status: StatusPermohonan;
  catatanPenolakan: string | null;
  createdAt: string;
  updatedAt: string;
  user?: User;
  jenisSurat?: JenisSurat;
  surat?: Surat | null;
}

export interface Surat {
  id: string;
  permohonanId: string;
  nomorUrut: number | null;
  nomorSurat: string | null;
  isiSurat: string;
  statusPersetujuan: StatusPersetujuan;
  catatanRevisi: string | null;
  fileSalinanDigital: string | null;
  tanggalDisetujui: string | null;
  createdById: string;
  approvedById: string | null;
  createdAt: string;
  updatedAt: string;
  permohonan?: Permohonan;
  createdBy?: User;
  approvedBy?: User | null;
  arsip?: ArsipSurat | null;
}

export interface ArsipSurat {
  id: string;
  suratId: string;
  kataKunci: string;
  fileScanArsip: string;
  tanggalArsip: string;
  diarsipkanoleh: string;
  surat?: Surat;
  diarsipkanolehUser?: User;
}

export interface RiwayatBackup {
  id: string;
  namaFileBackup: string;
  ukuranFile: number;
  status: StatusBackup;
  dibuatoleh: string;
  createdAt: string;
  dibuatolehUser?: User;
}

/** Payload sesi login (tanpa password) */
export interface SessionUser {
  id: string;
  namaLengkap: string;
  username: string;
  email: string;
  role: Role;
  nomorIdentitas: string | null;
}

export function toSessionUser(u: User): SessionUser {
  return {
    id: u.id,
    namaLengkap: u.namaLengkap,
    username: u.username,
    email: u.email,
    role: u.role,
    nomorIdentitas: u.nomorIdentitas,
  };
}

/** Hapus password sebelum dikirim ke client */
export function stripPassword<T extends User>(u: T): Omit<T, "password"> {
  const { password: _pw, ...rest } = u;
  return rest;
}
