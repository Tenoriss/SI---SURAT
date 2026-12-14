// ─── Generator nomor surat otomatis ────────────────────────────────────────
// Pola resmi: {001}/{kodeSurat}/SMK-YS/{BULAN_ROMAWI}/{TAHUN}
// Contoh: 001/421.3/SMK-YS/XII/2026

const ROMAWI = [
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];

/** Bulan (1–12) → angka Romawi */
export function bulanRomawi(date: Date): string {
  return ROMAWI[date.getMonth()] ?? "";
}

/** Kode sekolah untuk penomoran (dapat diatur via NEXT_PUBLIC_SCHOOL_CODE) */
export function schoolCode(): string {
  return process.env.NEXT_PUBLIC_SCHOOL_CODE || "SMK-YS";
}

/**
 * Format nomor surat resmi.
 * @param nomorUrut nomor urut dalam tahun berjalan (1, 2, 3, ...)
 * @param kodeSurat kode dari JenisSurat (mis. "421.3")
 * @param date tanggal persetujuan (menentukan bulan Romawi & tahun)
 */
export function formatNomorSurat(
  nomorUrut: number,
  kodeSurat: string,
  date: Date
): string {
  const urut = String(nomorUrut).padStart(3, "0");
  return `${urut}/${kodeSurat}/${schoolCode()}/${bulanRomawi(date)}/${date.getFullYear()}`;
}

/** Awal & akhir tahun berjalan untuk menghitung nomor urut tahunan */
export function rentangTahun(date: Date): { awal: Date; akhir: Date } {
  const tahun = date.getFullYear();
  return {
    awal: new Date(tahun, 0, 1, 0, 0, 0, 0),
    akhir: new Date(tahun, 11, 31, 23, 59, 59, 999),
  };
}

/**
 * Render template konsep JenisSurat dengan mengganti placeholder:
 * {NOMOR_SURAT} {NAMA_PEMOHON} {NOMOR_IDENTITAS} {PERIHAL} {TANGGAL}
 */
export function renderTemplate(
  template: string,
  vars: {
    nomorSurat?: string;
    namaPemohon?: string;
    nomorIdentitas?: string;
    perihal?: string;
    tanggal?: string;
  }
): string {
  return template
    .replaceAll("{NOMOR_SURAT}", vars.nomorSurat ?? "—")
    .replaceAll("{NAMA_PEMOHON}", vars.namaPemohon ?? "—")
    .replaceAll("{NOMOR_IDENTITAS}", vars.nomorIdentitas ?? "—")
    .replaceAll("{PERIHAL}", vars.perihal ?? "—")
    .replaceAll("{TANGGAL}", vars.tanggal ?? "—");
}
