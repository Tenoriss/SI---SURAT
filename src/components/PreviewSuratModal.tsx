"use client";

import type { ReactNode } from "react";
import { formatTanggal } from "@/lib/format";
import { unduhFile } from "@/lib/format";

interface PreviewSuratModalProps {
  open: boolean;
  onClose: () => void;
  /** Nomor surat resmi (null → tampilkan "Belum bernomor") */
  nomorSurat: string | null | undefined;
  /** Isi lengkap surat (plain text, dipreserve whitespace) */
  isiSurat: string;
  /** Info tambahan di header modal */
  judul?: string;
  tanggalDisetujui?: string | null;
  /** Link salinan digital (jika ada) untuk diunduh */
  fileSalinanDigital?: string | null;
  /** Tombol aksi tambahan di toolbar (mis. Setuju / Minta Revisi) */
  aksiTambahan?: ReactNode;
}

/**
 * Modal pratinjau dokumen surat siap cetak.
 * - Kertas putih menyerupai A4; tombol Cetak memakai window.print()
 *   (CSS globals hanya mencetak #area-cetak).
 * - Tombol Unduh menyimpan salinan surat sebagai file teks.
 */
export default function PreviewSuratModal({
  open,
  onClose,
  nomorSurat,
  isiSurat,
  judul = "Pratinjau Surat",
  tanggalDisetujui,
  fileSalinanDigital,
  aksiTambahan,
}: PreviewSuratModalProps) {
  if (!open) return null;

  const sekolah =
    process.env.NEXT_PUBLIC_SCHOOL_NAME || "SD KARITAS PURWOKERTO";
  const alamatSekolah = process.env.NEXT_PUBLIC_SCHOOL_ADDRESS || "";

  function cetak() {
    window.print();
  }

  function unduhSalinan() {
    const header = [
      sekolah,
      alamatSekolah,
      "",
      `Nomor : ${nomorSurat ?? "—"}`,
      `Tanggal : ${formatTanggal(tanggalDisetujui)}`,
      "",
      "=".repeat(60),
      "",
    ].join("\n");
    const blob = new Blob([header + isiSurat], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `salinan-${(nomorSurat ?? "tanpa-nomor").replace(/[^\w.-]+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="my-6 w-full max-w-3xl">
        {/* Toolbar (tidak ikut tercetak) */}
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-kecil)] px-4 py-3"
          style={{ background: "var(--putih)", border: "1px solid var(--garis)", boxShadow: "var(--bayangan)" }}>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              {judul}
            </p>
            <p className="truncate font-mono text-xs text-abu">
              {nomorSurat ?? "Belum bernomor"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {aksiTambahan}
            <button type="button" className="btn" onClick={unduhSalinan}>
              Unduh Salinan
            </button>
            {fileSalinanDigital ? (
              <button
                type="button"
                className="btn"
                onClick={() => unduhFile(fileSalinanDigital)}
              >
                File Digital
              </button>
            ) : null}
            <button type="button" className="btn-utama !h-9 !text-sm" onClick={cetak}>
              Cetak
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Tutup
            </button>
          </div>
        </div>

        {/* Kertas dokumen */}
        <div
          id="area-cetak"
          className="mx-auto mb-8 min-h-[29.7cm] w-full max-w-[21cm] rounded-lg bg-white p-8 text-[14px] leading-relaxed text-slate-900 shadow-2xl sm:p-12"
        >
          {/* Kop surat */}
          <header className="mb-6 flex flex-col items-center border-b-4 border-double border-slate-900 pb-4 text-center">
            <p className="text-sm font-bold uppercase tracking-wide">
              {sekolah}
            </p>
            {alamatSekolah ? (
              <p className="text-xs">{alamatSekolah}</p>
            ) : null}
          </header>

          <pre className="whitespace-pre-wrap font-serif text-[15px] leading-relaxed">
            {isiSurat}
          </pre>

          {nomorSurat ? (
            <p className="mt-6 text-center font-mono text-xs text-slate-500">
              Nomor: {nomorSurat}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
