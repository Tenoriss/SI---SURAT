// ─── Helper format & label untuk UI ────────────────────────────────────────

import type { StatusPermohonan, StatusPersetujuan } from "./types";

export function formatTanggal(iso: string | Date | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatTanggalWaktu(
  iso: string | Date | null | undefined
): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatUkuranFile(byte: number): string {
  if (byte < 1024) return `${byte} B`;
  if (byte < 1024 * 1024) return `${(byte / 1024).toFixed(1)} KB`;
  return `${(byte / (1024 * 1024)).toFixed(2)} MB`;
}

/** Unduh objek sebagai file .json di browser */
export function unduhJson(namaFile: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Unduh file dari URL (Supabase Storage) */
export function unduhFile(url: string, namaFile?: string): void {
  const a = document.createElement("a");
  a.href = url;
  if (namaFile) a.download = namaFile;
  a.target = "_blank";
  a.rel = "noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export const LABEL_STATUS_PERMOHONAN: Record<StatusPermohonan, string> = {
  MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
  DITOLAK: "Ditolak",
  DIPROSES_TU: "Diproses TU",
  SELESAI: "Selesai",
};

export const LABEL_STATUS_PERSETUJUAN: Record<StatusPersetujuan, string> = {
  DRAFT: "Draf",
  MENUNGGU_KEPSEK: "Menunggu Kepsek",
  REVISI: "Revisi",
  DISETUJUI: "Disetujui",
};

/** Warna badge status permohonan (kelas Tailwind) */
export function warnaStatusPermohonan(s: StatusPermohonan): string {
  switch (s) {
    case "MENUNGGU_VERIFIKASI":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    case "DITOLAK":
      return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    case "DIPROSES_TU":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
    case "SELESAI":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
  }
}

/** Warna badge status persetujuan surat */
export function warnaStatusPersetujuan(s: StatusPersetujuan): string {
  switch (s) {
    case "DRAFT":
      return "bg-slate-100 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300";
    case "MENUNGGU_KEPSEK":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    case "REVISI":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300";
    case "DISETUJUI":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
  }
}

/** Ambil nama file dari URL Supabase Storage */
export function namaFileDariUrl(url: string | null | undefined): string {
  if (!url) return "—";
  try {
    const u = new URL(url);
    const parts = u.pathname.split("/").filter(Boolean);
    return decodeURIComponent(parts[parts.length - 1] ?? url);
  } catch {
    return url;
  }
}
