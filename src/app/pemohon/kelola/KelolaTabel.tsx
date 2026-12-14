"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Modal from "@/components/Modal";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { BadgePermohonan, EmptyState, Spinner } from "@/components/ui";
import {
  formatTanggal,
  namaFileDariUrl,
  unduhFile,
} from "@/lib/format";
import type { JenisSurat, Permohonan, Surat } from "@/lib/types";

interface Props {
  permohonan: Permohonan[];
  jenis: JenisSurat[];
}

export default function KelolaTabel({ permohonan, jenis }: Props) {
  const router = useRouter();
  const { tambah } = useToast();

  const [lihat, setLihat] = useState<Permohonan | null>(null);
  const [edit, setEdit] = useState<Permohonan | null>(null);
  const [hapus, setHapus] = useState<Permohonan | null>(null);
  const [pratinjau, setPratinjau] = useState<Surat | null>(null);
  const [proses, setProses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // form edit
  const [fJenis, setFJenis] = useState("");
  const [fPerihal, setFPerihal] = useState("");
  const [fKeterangan, setFKeterangan] = useState("");
  const [fFile, setFFile] = useState<File | null>(null);

  function bukaEdit(p: Permohonan) {
    setEdit(p);
    setFJenis(p.jenisSuratId);
    setFPerihal(p.perihal);
    setFKeterangan(p.keteranganKeperluan);
    setFFile(null);
    setError(null);
  }

  async function simpanEdit(e: FormEvent) {
    e.preventDefault();
    if (!edit || proses) return;
    setError(null);
    if (!fPerihal.trim() || !fKeterangan.trim()) {
      setError("Perihal dan keterangan wajib diisi.");
      return;
    }
    setProses(true);
    try {
      let res: Response;
      if (fFile) {
        const form = new FormData();
        form.append("jenisSuratId", fJenis);
        form.append("perihal", fPerihal.trim());
        form.append("keteranganKeperluan", fKeterangan.trim());
        form.append("filePersyaratan", fFile);
        res = await fetch(`/api/permohonan/${edit.id}`, {
          method: "PUT",
          body: form,
        });
      } else {
        res = await fetch(`/api/permohonan/${edit.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jenisSuratId: fJenis,
            perihal: fPerihal.trim(),
            keteranganKeperluan: fKeterangan.trim(),
          }),
        });
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal menyimpan perubahan.");
        return;
      }
      tambah("Perubahan permohonan tersimpan.", "sukses");
      setEdit(null);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setProses(false);
    }
  }

  async function konfirmasiHapus() {
    if (!hapus || proses) return;
    setProses(true);
    setError(null);
    try {
      const res = await fetch(`/api/permohonan/${hapus.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal menghapus permohonan.", "error");
        setHapus(null);
        return;
      }
      tambah("Permohonan dihapus.", "sukses");
      setHapus(null);
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  if (permohonan.length === 0) {
    return (
      <EmptyState
        judul="Belum ada permohonan"
        pesan="Ajukan surat pertama Anda untuk memulai siklus persuratan."
      />
    );
  }

  return (
    <>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
              <th className="px-4 py-3">Jenis / Perihal</th>
              <th className="px-4 py-3">Diajukan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {permohonan.map((p) => {
              const bisaUbah = p.status === "MENUNGGU_VERIFIKASI";
              const suratTerbit =
                p.status === "SELESAI" && p.surat?.nomorSurat
                  ? p.surat
                  : null;
              return (
                <tr
                  key={p.id}
                  className="border-b border-slate-100 align-top last:border-0 dark:border-slate-800"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {p.jenisSurat?.namaJenis ?? "—"}
                    </p>
                    <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                      {p.perihal}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Kode {p.jenisSurat?.kodeSurat ?? "—"}
                    </p>
                    {p.status === "DITOLAK" && p.catatanPenolakan ? (
                      <p className="mt-1.5 rounded-md border border-red-200 bg-red-50 px-2 py-1.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                        <strong>Alasan penolakan:</strong> {p.catatanPenolakan}
                      </p>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                    {formatTanggal(p.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <BadgePermohonan status={p.status} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                        onClick={() => setLihat(p)}
                      >
                        <Ikon nama="mata" size={14} /> Lihat
                      </button>
                      <button
                        type="button"
                        className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                        onClick={() => bukaEdit(p)}
                        disabled={!bisaUbah}
                        title={
                          bisaUbah
                            ? "Ubah permohonan"
                            : "Terkunci: permohonan sudah diproses"
                        }
                      >
                        <Ikon nama="pensil" size={14} /> Ubah
                      </button>
                      {suratTerbit ? (
                        <button
                          type="button"
                          className="btn-primary !px-2.5 !py-1.5 !text-xs"
                          onClick={() => setPratinjau(suratTerbit)}
                        >
                          <Ikon nama="dokumen" size={14} /> Surat Terbit
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="btn-danger !px-2.5 !py-1.5 !text-xs"
                        onClick={() => setHapus(p)}
                        disabled={!bisaUbah}
                        title={
                          bisaUbah
                            ? "Hapus permohonan"
                            : "Hanya bisa dihapus saat Menunggu Verifikasi"
                        }
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal detail */}
      <Modal
        open={!!lihat}
        onClose={() => setLihat(null)}
        title="Detail Permohonan"
        lebar="lg"
      >
        {lihat ? (
          <div className="space-y-3 text-sm">
            <Baris label="Jenis Surat" nilai={`${lihat.jenisSurat?.namaJenis ?? "—"} (${lihat.jenisSurat?.kodeSurat ?? "—"})`} />
            <Baris label="Perihal" nilai={lihat.perihal} />
            <Baris label="Keterangan Keperluan" nilai={lihat.keteranganKeperluan} />
            <Baris label="Diajukan" nilai={formatTanggal(lihat.createdAt)} />
            <div className="flex items-center gap-2">
              <span className="w-40 shrink-0 text-slate-500">Status</span>
              <BadgePermohonan status={lihat.status} />
            </div>
            {lihat.status === "DITOLAK" && lihat.catatanPenolakan ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                <p className="font-semibold">Alasan penolakan:</p>
                <p>{lihat.catatanPenolakan}</p>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <span className="w-40 shrink-0 text-slate-500">Berkas Persyaratan</span>
              {lihat.filePersyaratan ? (
                <button
                  type="button"
                  className="text-brand-600 underline hover:text-brand-700 dark:text-brand-400"
                  onClick={() => unduhFile(lihat.filePersyaratan!)}
                >
                  {namaFileDariUrl(lihat.filePersyaratan)}
                </button>
              ) : (
                <span className="text-slate-400">Tidak ada berkas</span>
              )}
            </div>
            {lihat.surat?.nomorSurat ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                <p className="font-semibold">Surat sudah terbit</p>
                <p className="font-mono text-sm">{lihat.surat.nomorSurat}</p>
                <button
                  type="button"
                  className="btn-success mt-2 !py-1.5 !text-xs"
                  onClick={() => {
                    setPratinjau(lihat.surat!);
                    setLihat(null);
                  }}
                >
                  Lihat Pratinjau Surat
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Modal edit */}
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title="Ubah Permohonan"
        lebar="lg"
      >
        {edit ? (
          <form onSubmit={simpanEdit} className="space-y-4" noValidate>
            <div>
              <label className="label" htmlFor="e-jenis">Jenis Surat</label>
              <select
                id="e-jenis"
                className="input"
                value={fJenis}
                onChange={(e) => setFJenis(e.target.value)}
                disabled={proses}
              >
                {jenis.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.namaJenis} ({j.kodeSurat})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="e-perihal">Perihal</label>
              <input
                id="e-perihal"
                className="input"
                value={fPerihal}
                onChange={(e) => setFPerihal(e.target.value)}
                disabled={proses}
              />
            </div>
            <div>
              <label className="label" htmlFor="e-ket">Keterangan Keperluan</label>
              <textarea
                id="e-ket"
                className="input min-h-[100px]"
                value={fKeterangan}
                onChange={(e) => setFKeterangan(e.target.value)}
                disabled={proses}
              />
            </div>
            <div>
              <label className="label" htmlFor="e-file">
                Ganti Berkas (opsional)
              </label>
              <input
                id="e-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="input"
                onChange={(e) => setFFile(e.target.files?.[0] ?? null)}
                disabled={proses}
              />
              {edit.filePersyaratan && !fFile ? (
                <p className="mt-1 text-xs text-slate-500">
                  Berkas saat ini: {namaFileDariUrl(edit.filePersyaratan)}
                </p>
              ) : null}
            </div>

            {error ? (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setEdit(null)}
                disabled={proses}
              >
                Batal
              </button>
              <button type="submit" className="btn-primary" disabled={proses}>
                {proses ? <Spinner kecil /> : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Modal hapus */}
      <Modal
        open={!!hapus}
        onClose={() => setHapus(null)}
        title="Hapus Permohonan?"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Permohonan <strong>{hapus?.perihal}</strong> akan dihapus permanen.
          Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setHapus(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={konfirmasiHapus}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Ya, Hapus"}
          </button>
        </div>
      </Modal>

      {/* Pratinjau surat terbit */}
      {pratinjau ? (
        <PreviewSuratModal
          open={!!pratinjau}
          onClose={() => setPratinjau(null)}
          nomorSurat={pratinjau.nomorSurat}
          isiSurat={pratinjau.isiSurat}
          judul={pratinjau.permohonan?.jenisSurat?.namaJenis ?? "Salinan Surat"}
          tanggalDisetujui={pratinjau.tanggalDisetujui}
          fileSalinanDigital={pratinjau.fileSalinanDigital}
        />
      ) : null}
    </>
  );
}

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex gap-2">
      <span className="w-40 shrink-0 text-slate-500">{label}</span>
      <span className="text-slate-800 dark:text-slate-200">{nilai}</span>
    </div>
  );
}
