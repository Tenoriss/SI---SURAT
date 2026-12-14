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
      <div className="cards !mb-0 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
        {daftar.map((item) => (
          <div key={item.id} className="card !flex-col !items-stretch !gap-0">
            <div className="flex items-start justify-between gap-2">
              <div className="card-ico">
                <Ikon nama="dokumen" size={20} />
              </div>
              <span className="pill pill-ok">Terbit</span>
            </div>
            <h2 className="mt-3 font-extrabold">{item.jenisNama}</h2>
            <p className="mt-0.5 text-sm text-abu">{item.perihal}</p>
            <p className="mt-3 font-mono text-xs text-abu">{item.surat.nomorSurat}</p>
            <p className="mt-1 text-xs text-abu">
              Disetujui {formatTanggal(item.surat.tanggalDisetujui)}
            </p>
            <button
              type="button"
              className="btn-utama mt-4 w-full"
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
