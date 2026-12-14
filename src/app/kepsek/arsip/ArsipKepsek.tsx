"use client";

import { useState } from "react";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { EmptyState, Spinner } from "@/components/ui";
import { formatTanggal, unduhFile } from "@/lib/format";
import type { ArsipSurat, Surat } from "@/lib/types";

export default function ArsipKepsek({ awal }: { awal: ArsipSurat[] }) {
  const { tambah } = useToast();
  const [daftar, setDaftar] = useState<ArsipSurat[]>(awal);
  const [cari, setCari] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [pratinjau, setPratinjau] = useState<Surat | null>(null);

  async function cariArsip(q: string) {
    setCari(q);
    setMemuat(true);
    try {
      const res = await fetch(`/api/arsip?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok) {
        setDaftar(data.arsip ?? []);
      } else {
        tambah(data.error ?? "Gagal mencari arsip.", "error");
      }
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <>
      <div className="mb-4 flex items-center gap-3">
        <div className="relative w-full sm:max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-abu">
            <Ikon nama="cari" size={16} />
          </span>
          <input
            className="in !pl-9"
            placeholder="Cari kata kunci / nomor surat / nama pemohon…"
            value={cari}
            onChange={(e) => cariArsip(e.target.value)}
          />
          {memuat ? (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-abu">
              <Spinner kecil />
            </span>
          ) : null}
        </div>
        <span className="pill">{daftar.length} arsip</span>
      </div>

      {daftar.length === 0 ? (
        <EmptyState
          judul="Arsip tidak ditemukan"
          pesan={
            cari
              ? `Tidak ada arsip yang cocok dengan "${cari}".`
              : "Belum ada arsip surat."
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {daftar.map((a) => (
            <div key={a.id} className="panel flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="card-ico">
                  <Ikon nama="arsip" size={20} />
                </div>
                <span className="text-xs text-abu">{formatTanggal(a.tanggalArsip)}
                </span>
              </div>
              <p className="mt-3 font-mono text-xs text-abu">
                {a.surat?.nomorSurat ?? "—"}
              </p>
              <h2 className="mt-1 font-bold">
                {a.surat?.permohonan?.jenisSurat?.namaJenis ?? "Arsip Surat"}
              </h2>
              <p className="mt-0.5 text-sm text-abu">
                {a.surat?.permohonan?.user?.namaLengkap} —{" "}
                {a.surat?.permohonan?.perihal}
              </p>
              <p className="pill mt-3 self-start">
                {a.kataKunci}
              </p>
              <div className="mt-4 flex gap-2">
                {a.surat?.isiSurat ? (
                  <button
                    type="button"
                    className="btn flex-1"
                    onClick={() => setPratinjau(a.surat!)}
                  >
                    <Ikon nama="mata" size={14} /> Pratinjau
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-hijau flex-1"
                  onClick={() => unduhFile(a.fileScanArsip)}
                >
                  <Ikon nama="unduh" size={14} /> Unduh Scan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pratinjau ? (
        <PreviewSuratModal
          open={!!pratinjau}
          onClose={() => setPratinjau(null)}
          nomorSurat={pratinjau.nomorSurat}
          isiSurat={pratinjau.isiSurat}
          judul={pratinjau.permohonan?.jenisSurat?.namaJenis ?? "Arsip Surat"}
          tanggalDisetujui={pratinjau.tanggalDisetujui}
          fileSalinanDigital={pratinjau.fileSalinanDigital}
        />
      ) : null}
    </>
  );
}
