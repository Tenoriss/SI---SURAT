import type { ReactNode } from "react";
import {
  LABEL_STATUS_PERMOHONAN,
  LABEL_STATUS_PERSETUJUAN,
  warnaStatusPermohonan,
  warnaStatusPersetujuan,
} from "@/lib/format";
import type { StatusPermohonan, StatusPersetujuan } from "@/lib/types";

/** Badge status permohonan */
export function BadgePermohonan({ status }: { status: StatusPermohonan }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${warnaStatusPermohonan(status)}`}
    >
      {LABEL_STATUS_PERMOHONAN[status]}
    </span>
  );
}

/** Badge status persetujuan surat */
export function BadgePersetujuan({ status }: { status: StatusPersetujuan }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${warnaStatusPersetujuan(status)}`}
    >
      {LABEL_STATUS_PERSETUJUAN[status]}
    </span>
  );
}

/** Kartu statistik dashboard */
export function StatCard({
  label,
  nilai,
  ikon,
  warna = "brand",
  sub,
}: {
  label: string;
  nilai: number | string;
  ikon: ReactNode;
  warna?: "brand" | "amber" | "blue" | "emerald" | "red" | "slate";
  sub?: string;
}) {
  const warnaMap = {
    brand: "bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
    emerald:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    red: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    slate: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
  return (
    <div className="card flex items-start gap-4 p-4">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${warnaMap[warna]}`}>
        {ikon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {nilai}
        </p>
        {sub ? (
          <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">
            {sub}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Empty state (data kosong) */
export function EmptyState({
  judul,
  pesan,
  aksi,
}: {
  judul: string;
  pesan: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-slate-300 dark:text-slate-600"
      >
        <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
      </svg>
      <p className="font-semibold text-slate-700 dark:text-slate-200">{judul}</p>
      <p className="max-w-md text-sm text-slate-500 dark:text-slate-400">{pesan}</p>
      {aksi ? <div className="mt-2">{aksi}</div> : null}
    </div>
  );
}

/** Indikator loading (spinner) */
export function Spinner({ kecil = false }: { kecil?: boolean }) {
  return (
    <span
      aria-label="Memuat"
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${
        kecil ? "h-4 w-4" : "h-6 w-6"
      }`}
    />
  );
}

/** Judul bagian halaman */
export function Judul({
  teks,
  deskripsi,
  aksi,
}: {
  teks: string;
  deskripsi?: string;
  aksi?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">
          {teks}
        </h1>
        {deskripsi ? (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {deskripsi}
          </p>
        ) : null}
      </div>
      {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}
