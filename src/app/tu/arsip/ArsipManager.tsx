"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import Modal from "@/components/Modal";
import PreviewSuratModal from "@/components/PreviewSuratModal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { BadgePersetujuan, EmptyState, Spinner } from "@/components/ui";
import {
  formatTanggal,
  namaFileDariUrl,
  unduhFile,
} from "@/lib/format";
import { MAX_FILE_SIZE } from "@/lib/supabase";
import type { ArsipSurat, Surat } from "@/lib/types";

const TIPE_BOLEH = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

interface Props {
  awalArsip: ArsipSurat[];
  awalPerluArsip: Surat[];
}

export default function ArsipManager({ awalArsip, awalPerluArsip }: Props) {
  const router = useRouter();
  const { tambah } = useToast();

  const [arsip, setArsip] = useState<ArsipSurat[]>(awalArsip);
  const [perluArsip, setPerluArsip] = useState<Surat[]>(awalPerluArsip);
  const [cari, setCari] = useState("");
  const [memuatCari, setMemuatCari] = useState(false);

  const [arsipkan, setArsipkan] = useState<Surat | null>(null);
  const [kataKunci, setKataKunci] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

  const [ubah, setUbah] = useState<ArsipSurat | null>(null);
  const [kataBaru, setKataBaru] = useState("");
  const [pratinjau, setPratinjau] = useState<Surat | null>(null);

  async function cariArsip(q: string) {
    setCari(q);
    setMemuatCari(true);
    try {
      const res = await fetch(`/api/arsip?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (res.ok) setArsip(data.arsip ?? []);
    } catch {
      tambah("Gagal mencari arsip.", "error");
    } finally {
      setMemuatCari(false);
    }
  }

  function pilihFile(f: File | null) {
    setError(null);
    if (!f) {
      setFile(null);
      return;
    }
    if (!TIPE_BOLEH.includes(f.type)) {
      setError("Format file harus PDF, JPG, atau PNG.");
      return;
    }
    if (f.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 10 MB.");
      return;
    }
    setFile(f);
  }

  async function submitArsip(e: FormEvent) {
    e.preventDefault();
    if (!arsipkan || proses) return;
    setError(null);
    if (!kataKunci.trim()) return setError("Kata kunci wajib diisi.");
    if (!file) return setError("File scan arsip wajib diunggah.");

    setProses(true);
    try {
      const form = new FormData();
      form.append("suratId", arsipkan.id);
      form.append("kataKunci", kataKunci.trim());
      form.append("fileScanArsip", file);
      const res = await fetch("/api/arsip", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal mengarsipkan surat.");
        return;
      }
      tambah("Surat berhasil diarsipkan.", "sukses");
      setArsipkan(null);
      setKataKunci("");
      setFile(null);
      setPerluArsip((prev) => prev.filter((s) => s.id !== data.arsip.suratId));
      setArsip((prev) => [data.arsip, ...prev]);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setProses(false);
    }
  }

  async function simpanKataKunci() {
    if (!ubah || proses) return;
    if (!kataBaru.trim()) {
      tambah("Kata kunci wajib diisi.", "error");
      return;
    }
    setProses(true);
    try {
      const res = await fetch(`/api/arsip/${ubah.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kataKunci: kataBaru.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal mengubah kata kunci.", "error");
        return;
      }
      tambah("Kata kunci diperbarui.", "sukses");
      setArsip((prev) =>
        prev.map((a) => (a.id === data.arsip.id ? data.arsip : a))
      );
      setUbah(null);
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  return (
    <>
      {/* Surat menunggu arsipkan */}
      <section className="mb-8">
        <h2 className="mb-3 flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-xs font-bold text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
            {perluArsip.length}
          </span>
          Surat Disetujui Menunggu Pengarsipan
        </h2>
        {perluArsip.length === 0 ? (
          <EmptyState
            judul="Semua surat sudah diarsipkan"
            pesan="Surat yang disetujui Kepsek akan muncul di sini untuk diunggah hasil scan-nya."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-4 py-3">Nomor Surat</th>
                  <th className="px-4 py-3">Jenis / Pemohon</th>
                  <th className="px-4 py-3">Disetujui</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {perluArsip.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {s.nomorSurat}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {s.permohonan?.jenisSurat?.namaJenis}
                      </p>
                      <p className="text-xs text-slate-500">
                        {s.permohonan?.user?.namaLengkap}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatTanggal(s.tanggalDisetujui)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="btn-primary !px-2.5 !py-1.5 !text-xs"
                        onClick={() => {
                          setArsipkan(s);
                          setKataKunci("");
                          setFile(null);
                          setError(null);
                        }}
                      >
                        <Ikon nama="arsip" size={14} /> Arsipkan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pencarian arsip */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Arsip Surat
          </h2>
          <div className="relative w-full sm:w-80">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Ikon nama="cari" size={16} />
            </span>
            <input
              className="input !pl-9"
              placeholder="Cari kata kunci / nomor / pemohon…"
              value={cari}
              onChange={(e) => cariArsip(e.target.value)}
            />
            {memuatCari ? (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                <Spinner kecil />
              </span>
            ) : null}
          </div>
        </div>

        {arsip.length === 0 ? (
          <EmptyState
            judul="Arsip tidak ditemukan"
            pesan={
              cari
                ? `Tidak ada arsip yang cocok dengan "${cari}".`
                : "Belum ada arsip surat tersimpan."
            }
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-4 py-3">Tanggal Arsip</th>
                  <th className="px-4 py-3">Surat</th>
                  <th className="px-4 py-3">Kata Kunci</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {arsip.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                      {formatTanggal(a.tanggalArsip)}
                      <p className="text-xs text-slate-400">
                        oleh {a.diarsipkanolehUser?.namaLengkap ?? "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {a.surat?.nomorSurat ?? "—"}
                      </p>
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {a.surat?.permohonan?.jenisSurat?.namaJenis}
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.surat?.permohonan?.user?.namaLengkap}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {a.kataKunci}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {a.surat?.isiSurat ? (
                          <button
                            type="button"
                            className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                            onClick={() => setPratinjau(a.surat!)}
                          >
                            <Ikon nama="mata" size={14} /> Lihat
                          </button>
                        ) : null}
                        <button
                          type="button"
                          className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                          onClick={() => unduhFile(a.fileScanArsip)}
                        >
                          <Ikon nama="unduh" size={14} /> Unduh
                        </button>
                        <button
                          type="button"
                          className="btn-secondary !px-2.5 !py-1.5 !text-xs"
                          onClick={() => {
                            setUbah(a);
                            setKataBaru(a.kataKunci);
                          }}
                        >
                          <Ikon nama="pensil" size={14} /> Kata Kunci
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal arsipkan */}
      <Modal
        open={!!arsipkan}
        onClose={() => setArsipkan(null)}
        title="Arsipkan Surat Jadi"
        lebar="lg"
      >
        {arsipkan ? (
          <form onSubmit={submitArsip} className="space-y-4" noValidate>
            <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm dark:bg-slate-800">
              <p className="font-mono text-xs text-slate-500">
                {arsipkan.nomorSurat}
              </p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {arsipkan.permohonan?.jenisSurat?.namaJenis}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                {arsipkan.permohonan?.user?.namaLengkap} —{" "}
                {arsipkan.permohonan?.perihal}
              </p>
            </div>
            <div>
              <label className="label" htmlFor="kata">
                Kata Kunci <span className="text-red-500">*</span>
              </label>
              <input
                id="kata"
                className="input"
                placeholder="mis. keterangan aktif budi siswa kelas x"
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
                disabled={proses}
              />
              <p className="mt-1 text-xs text-slate-500">
                Pisahkan dengan spasi; digunakan untuk pencarian arsip.
              </p>
            </div>
            <div>
              <label className="label" htmlFor="scan">
                Hasil Scan Bertanda Tangan/Stempel{" "}
                <span className="text-red-500">*</span>
              </label>
              <input
                id="scan"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="input"
                onChange={(e) => pilihFile(e.target.files?.[0] ?? null)}
                disabled={proses}
              />
              {file ? (
                <p className="mt-1 text-xs text-slate-500">
                  Dipilih: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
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
                onClick={() => setArsipkan(null)}
                disabled={proses}
              >
                Batal
              </button>
              <button type="submit" className="btn-primary" disabled={proses}>
                {proses ? <Spinner kecil /> : "Simpan ke Arsip"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      {/* Modal ubah kata kunci */}
      <Modal
        open={!!ubah}
        onClose={() => setUbah(null)}
        title="Ubah Kata Kunci Arsip"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {ubah?.surat?.nomorSurat} — {ubah?.surat?.permohonan?.jenisSurat?.namaJenis}
        </p>
        <input
          className="input mt-3"
          value={kataBaru}
          onChange={(e) => setKataBaru(e.target.value)}
          disabled={proses}
          placeholder="Kata kunci baru…"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setUbah(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={simpanKataKunci}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Simpan"}
          </button>
        </div>
      </Modal>

      {/* Pratinjau arsip */}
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
