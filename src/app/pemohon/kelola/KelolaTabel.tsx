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
      <div className="tb">
        <table className="min-w-[760px]">
          <thead>
            <tr>
              <th>Jenis / Perihal</th>
              <th>Diajukan</th>
              <th>Status</th>
              <th className="text-right">Aksi</th>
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
                <tr key={p.id} className="align-top">
                  <td>
                    <p className="font-medium">
                      {p.jenisSurat?.namaJenis ?? "—"}
                    </p>
                    <p className="mt-0.5 text-abu">
                      {p.perihal}
                    </p>
                    <p className="mt-0.5 text-xs text-abu">
                      Kode {p.jenisSurat?.kodeSurat ?? "—"}
                    </p>
                    {p.status === "DITOLAK" && p.catatanPenolakan ? (
                      <p className="mt-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
                        <strong>Alasan penolakan:</strong> {p.catatanPenolakan}
                      </p>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap text-abu">
                    {formatTanggal(p.createdAt)}
                  </td>
                  <td>
                    <BadgePermohonan status={p.status} />
                  </td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setLihat(p)}
                      >
                        <Ikon nama="mata" size={14} /> Lihat
                      </button>
                      <button
                        type="button"
                        className="btn"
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
                          className="btn-hijau"
                          onClick={() => setPratinjau(suratTerbit)}
                        >
                          <Ikon nama="dokumen" size={14} /> Surat Terbit
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="btn-bahaya"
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
              <span className="w-40 shrink-0 text-abu">Status</span>
              <BadgePermohonan status={lihat.status} />
            </div>
            {lihat.status === "DITOLAK" && lihat.catatanPenolakan ? (
              <div className="alert">
                <p className="font-semibold">Alasan penolakan:</p>
                <p>{lihat.catatanPenolakan}</p>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <span className="w-40 shrink-0 text-abu">Berkas Persyaratan</span>
              {lihat.filePersyaratan ? (
                <button
                  type="button"
                  className="font-bold text-merah underline"
                  onClick={() => unduhFile(lihat.filePersyaratan!)}
                >
                  {namaFileDariUrl(lihat.filePersyaratan)}
                </button>
              ) : (
                <span className="text-abu opacity-70">Tidak ada berkas</span>
              )}
            </div>
            {lihat.surat?.nomorSurat ? (
              <div className="rounded-[var(--radius-kecil)] border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                <p className="font-semibold">Surat sudah terbit</p>
                <p className="font-mono text-sm">{lihat.surat.nomorSurat}</p>
                <button
                  type="button"
                  className="btn-hijau mt-2"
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
                className="in"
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
                className="in"
                value={fPerihal}
                onChange={(e) => setFPerihal(e.target.value)}
                disabled={proses}
              />
            </div>
            <div>
              <label className="label" htmlFor="e-ket">Keterangan Keperluan</label>
              <textarea
                id="e-ket"
                className="in"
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
                className="in file:cursor-pointer"
                onChange={(e) => setFFile(e.target.files?.[0] ?? null)}
                disabled={proses}
              />
              {edit.filePersyaratan && !fFile ? (
                <p className="mt-1 text-xs text-abu">
                  Berkas saat ini: {namaFileDariUrl(edit.filePersyaratan)}
                </p>
              ) : null}
            </div>

            {error ? (
              <p className="alert" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => setEdit(null)}
                disabled={proses}
              >
                Batal
              </button>
              <button type="submit" className="btn-utama" disabled={proses}>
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
        <p className="text-sm text-abu">
          Permohonan <strong>{hapus?.perihal}</strong> akan dihapus permanen.
          Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => setHapus(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-bahaya"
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
      <span className="w-40 shrink-0 text-abu">{label}</span>
      <span>{nilai}</span>
    </div>
  );
}
