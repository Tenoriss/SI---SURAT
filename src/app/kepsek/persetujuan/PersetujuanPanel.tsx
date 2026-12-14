"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Modal from "@/components/Modal";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { BadgePersetujuan, EmptyState, Spinner } from "@/components/ui";
import { formatTanggal } from "@/lib/format";
import type { Surat } from "@/lib/types";

export default function PersetujuanPanel({ daftar }: { daftar: Surat[] }) {
  const router = useRouter();
  const { tambah } = useToast();

  const [pratinjau, setPratinjau] = useState<Surat | null>(null);
  const [setujuDari, setSetujuDari] = useState<Surat | null>(null);
  const [revisiDari, setRevisiDari] = useState<Surat | null>(null);
  const [alasan, setAlasan] = useState("");
  const [proses, setProses] = useState(false);

  async function setujui(s: Surat) {
    if (proses) return;
    setProses(true);
    try {
      const res = await fetch("/api/surat/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suratId: s.id, action: "approve" }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal menyetujui konsep.", "error");
        return;
      }
      tambah(
        `Surat disetujui & nomor otomatis terbit: ${data.surat.nomorSurat}`,
        "sukses"
      );
      setSetujuDari(null);
      setPratinjau(null);
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  async function mintaRevisi() {
    if (!revisiDari || proses) return;
    if (!alasan.trim()) {
      tambah("Catatan revisi wajib diisi.", "error");
      return;
    }
    setProses(true);
    try {
      const res = await fetch("/api/surat/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          suratId: revisiDari.id,
          action: "revise",
          catatanRevisi: alasan.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal mengembalikan konsep.", "error");
        return;
      }
      tambah("Konsep dikembalikan ke TU untuk diperbaiki.", "sukses");
      setRevisiDari(null);
      setPratinjau(null);
      setAlasan("");
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  if (daftar.length === 0) {
    return (
      <EmptyState
        judul="Tidak ada konsep menunggu"
        pesan="Semua konsep surat dari Tata Usaha sudah Anda tinjau. Konsep baru akan muncul di sini."
      />
    );
  }

  return (
    <>
      <div className="space-y-3">
        {daftar.map((s) => (
          <div key={s.id} className="card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                    {s.permohonan?.jenisSurat?.namaJenis}
                  </h3>
                  <span className="font-mono text-xs text-slate-500">
                    {s.permohonan?.jenisSurat?.kodeSurat}
                  </span>
                  <BadgePersetujuan status={s.statusPersetujuan} />
                </div>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  {s.permohonan?.perihal} — {s.permohonan?.user?.namaLengkap} (
                  {s.permohonan?.user?.nomorIdentitas ?? "—"})
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Diajukan pemohon {formatTanggal(s.permohonan?.createdAt)} ·
                  konsep dibuat {formatTanggal(s.createdAt)} oleh{" "}
                  {s.createdBy?.namaLengkap ?? "TU"}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                  onClick={() => setPratinjau(s)}
                >
                  <Ikon nama="mata" size={14} /> Buka Pratinjau
                </button>
                <button
                  type="button"
                  className="btn-success !px-2.5 !py-1.5 !text-xs"
                  onClick={() => setSetujuDari(s)}
                >
                  <Ikon nama="centang" size={14} /> Setuju
                </button>
                <button
                  type="button"
                  className="btn-secondary !border-orange-300 !px-2.5 !py-1.5 !text-xs !text-orange-700 hover:!bg-orange-50 dark:!border-orange-800 dark:!text-orange-300 dark:hover:!bg-orange-950"
                  onClick={() => {
                    setRevisiDari(s);
                    setAlasan("");
                    setPratinjau(null);
                  }}
                >
                  Minta Revisi
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pratinjau dokumen lengkap + aksi */}
      {pratinjau ? (
        <PreviewSuratModal
          open={!!pratinjau}
          onClose={() => setPratinjau(null)}
          nomorSurat={pratinjau.nomorSurat}
          isiSurat={pratinjau.isiSurat}
          judul={`Konsep: ${pratinjau.permohonan?.jenisSurat?.namaJenis ?? "Surat"}`}
          tanggalDisetujui={pratinjau.tanggalDisetujui}
          fileSalinanDigital={pratinjau.fileSalinanDigital}
          aksiTambahan={
            <>
              <button
                type="button"
                className="btn-success"
                onClick={() => {
                  setSetujuDari(pratinjau);
                  setPratinjau(null);
                }}
              >
                <Ikon nama="centang" size={16} /> Setuju Konsep
              </button>
              <button
                type="button"
                className="btn-secondary !border-orange-300 !text-orange-700 hover:!bg-orange-50 dark:!border-orange-800 dark:!text-orange-300 dark:hover:!bg-orange-950"
                onClick={() => {
                  setRevisiDari(pratinjau);
                  setAlasan("");
                  setPratinjau(null);
                }}
              >
                Minta Revisi
              </button>
            </>
          }
        />
      ) : null}

      {/* Konfirmasi setuju */}
      <Modal
        open={!!setujuDari}
        onClose={() => setSetujuDari(null)}
        title="Setujui Konsep Surat?"
      >
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <p>
            Konsep <strong>{setujuDari?.permohonan?.jenisSurat?.namaJenis}</strong>{" "}
            untuk <strong>{setujuDari?.permohonan?.user?.namaLengkap}</strong>{" "}
            akan disetujui.
          </p>
          <ul className="list-inside list-disc space-y-1 text-slate-500 dark:text-slate-400">
            <li>
              Nomor urut tahun berjalan dihitung otomatis (MAX + 1), format{" "}
              <span className="font-mono">001/kode/SMK-YS/BULAN/TAHUN</span>.
            </li>
            <li>Status surat menjadi DISETUJUI (terbit).</li>
            <li>Status permohonan pemohon menjadi SELESAI.</li>
          </ul>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setSetujuDari(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-success"
            onClick={() => setujuDari && setujui(setujuDari)}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Ya, Setujui & Terbitkan Nomor"}
          </button>
        </div>
      </Modal>

      {/* Minta revisi (catatan wajib) */}
      <Modal
        open={!!revisiDari}
        onClose={() => setRevisiDari(null)}
        title="Minta Revisi Konsep"
        lebar="lg"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Konsep <strong>{revisiDari?.permohonan?.jenisSurat?.namaJenis}</strong>{" "}
          akan dikembalikan ke Tata Usaha. <strong>Catatan revisi wajib diisi</strong>{" "}
          dan akan ditampilkan kepada TU.
        </p>
        <textarea
          className="input mt-3 min-h-[120px]"
          placeholder="Tuliskan catatan revisi, mis. Perbaiki format kop surat dan tanggal…"
          value={alasan}
          onChange={(e) => setAlasan(e.target.value)}
          disabled={proses}
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setRevisiDari(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={mintaRevisi}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Kirim Catatan Revisi"}
          </button>
        </div>
      </Modal>
    </>
  );
}
