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
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Ikon nama="cari" size={16} />
          </span>
          <input
            className="input !pl-9"
            placeholder="Cari kata kunci / nomor surat / nama pemohon…"
            value={cari}
            onChange={(e) => cariArsip(e.target.value)}
          />
          {memuat ? (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Spinner kecil />
            </span>
          ) : null}
        </div>
        <span className="text-sm text-slate-500">{daftar.length} arsip</span>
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
            <div key={a.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                  <Ikon nama="arsip" size={20} />
                </div>
                <span className="text-xs text-slate-400">
                  {formatTanggal(a.tanggalArsip)}
                </span>
              </div>
              <p className="mt-3 font-mono text-xs text-slate-500">
                {a.surat?.nomorSurat ?? "—"}
              </p>
              <h2 className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                {a.surat?.permohonan?.jenisSurat?.namaJenis ?? "Arsip Surat"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                {a.surat?.permohonan?.user?.namaLengkap} —{" "}
                {a.surat?.permohonan?.perihal}
              </p>
              <p className="mt-3 rounded bg-slate-100 px-2 py-1.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {a.kataKunci}
              </p>
              <div className="mt-4 flex gap-2">
                {a.surat?.isiSurat ? (
                  <button
                    type="button"
                    className="btn-secondary flex-1 !py-1.5 !text-xs"
                    onClick={() => setPratinjau(a.surat!)}
                  >
                    <Ikon nama="mata" size={14} /> Pratinjau
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-primary flex-1 !py-1.5 !text-xs"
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
