"use client";

import { useState } from "react";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { EmptyState } from "@/components/ui";
import { formatTanggal } from "@/lib/format";
import type { Surat } from "@/lib/types";

interface Item {
  id: string;
  perihal: string;
  jenisNama: string;
  surat: Surat;
}

export default function SalinanDaftar({ daftar }: { daftar: Item[] }) {
  const [aktif, setAktif] = useState<Item | null>(null);

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Belum ada surat terbit"
        pesan="Salinan surat akan muncul di sini setelah permohonan Anda selesai diproses dan disetujui Kepala Sekolah."
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {daftar.map((item) => (
          <div key={item.id} className="card flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                <Ikon nama="dokumen" size={20} />
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                Terbit
              </span>
            </div>
            <h2 className="mt-3 font-semibold text-slate-900 dark:text-slate-100">
              {item.jenisNama}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              {item.perihal}
            </p>
            <p className="mt-3 font-mono text-xs text-slate-500 dark:text-slate-400">
              {item.surat.nomorSurat}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Disetujui {formatTanggal(item.surat.tanggalDisetujui)}
            </p>
            <button
              type="button"
              className="btn-primary mt-4 w-full"
              onClick={() => setAktif(item)}
            >
              <Ikon nama="mata" size={16} />
              Lihat, Unduh &amp; Cetak
            </button>
          </div>
        ))}
      </div>

      {aktif ? (
        <PreviewSuratModal
          open={!!aktif}
          onClose={() => setAktif(null)}
          nomorSurat={aktif.surat.nomorSurat}
          isiSurat={aktif.surat.isiSurat}
          judul={aktif.jenisNama}
          tanggalDisetujui={aktif.surat.tanggalDisetujui}
          fileSalinanDigital={aktif.surat.fileSalinanDigital}
        />
      ) : null}
    </>
  );
}
