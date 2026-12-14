import type { ReactNode } from "react";
import {
  LABEL_STATUS_PERMOHONAN,
  LABEL_STATUS_PERSETUJUAN,
  kelasPillPermohonan,
  kelasPillPersetujuan,
} from "@/lib/format";
import type { StatusPermohonan, StatusPersetujuan } from "@/lib/types";

/** Pill status permohonan (gaya referensi) */
export function BadgePermohonan({ status }: { status: StatusPermohonan }) {
  return (
    <span className={`pill ${kelasPillPermohonan(status)}`}>
      {LABEL_STATUS_PERMOHONAN[status]}
    </span>
  );
}

/** Pill status persetujuan surat */
export function BadgePersetujuan({ status }: { status: StatusPersetujuan }) {
  return (
    <span className={`pill ${kelasPillPersetujuan(status)}`}>
      {LABEL_STATUS_PERSETUJUAN[status]}
    </span>
  );
}

/** Kartu statistik dashboard (gaya .card referensi) */
export function StatCard({
  label,
  nilai,
  ikon,
  sub,
}: {
  label: string;
  nilai: number | string;
  ikon: ReactNode;
  sub?: string;
}) {
  return (
    <div className="card">
      <div className="card-ico">{ikon}</div>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold" style={{ color: "var(--abu)" }}>
          {label}
        </div>
        <div className="text-[clamp(22px,2.4vw,28px)] font-extrabold leading-tight">
          {nilai}
        </div>
        {sub ? (
          <div className="truncate text-xs" style={{ color: "var(--abu)" }}>
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Empty state (gaya .kos referensi) */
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
    <div className="kos">
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.5"
      >
        <path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
      </svg>
      <b>{judul}</b>
      <span className="max-w-md text-sm">{pesan}</span>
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

/**
 * Intro halaman: judul + deskripsi + aksi.
 * Dirender ringkas mengikuti ritme konten referensi.
 */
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
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold leading-tight sm:text-xl" style={{ color: "var(--ink)" }}>
          {teks}
        </h2>
        {deskripsi ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed" style={{ color: "var(--abu)" }}>
            {deskripsi}
          </p>
        ) : null}
      </div>
      {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

/** Banner informasi (gaya .info referensi) */
export function InfoBar({ children }: { children: ReactNode }) {
  return (
    <p className="info">
      <svg
        className="ic"
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8h.01M11 12h1v4h1" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
