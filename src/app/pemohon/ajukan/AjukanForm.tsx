"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { MAX_FILE_SIZE } from "@/lib/supabase";
import type { JenisSurat } from "@/lib/types";

const TIPE_BOLEH = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];

export default function AjukanForm({ jenis }: { jenis: JenisSurat[] }) {
  const router = useRouter();
  const { tambah } = useToast();

  const [jenisSuratId, setJenisSuratId] = useState("");
  const [perihal, setPerihal] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [proses, setProses] = useState(false);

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

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (proses) return;
    setError(null);

    if (!jenisSuratId) return setError("Pilih jenis surat terlebih dahulu.");
    if (!perihal.trim()) return setError("Perihal wajib diisi.");
    if (!keterangan.trim())
      return setError("Keterangan keperluan wajib diisi.");
    if (!file) return setError("Berkas persyaratan wajib diunggah.");

    setProses(true);
    try {
      const form = new FormData();
      form.append("jenisSuratId", jenisSuratId);
      form.append("perihal", perihal.trim());
      form.append("keteranganKeperluan", keterangan.trim());
      form.append("filePersyaratan", file);

      const res = await fetch("/api/permohonan", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim permohonan.");
        return;
      }
      tambah("Permohonan berhasil diajukan dan menunggu verifikasi TU.", "sukses");
      router.push("/pemohon/kelola");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setProses(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel space-y-5" noValidate>
      <div>
        <label htmlFor="jenis" className="label">
          Jenis Surat <span style={{ color: "#DC2626" }}>*</span>
        </label>
        <select
          id="jenis"
          className="in"
          value={jenisSuratId}
          onChange={(e) => setJenisSuratId(e.target.value)}
          disabled={proses}
        >
          <option value="">— Pilih jenis surat —</option>
          {jenis.map((j) => (
            <option key={j.id} value={j.id}>
              {j.namaJenis} ({j.kodeSurat})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="perihal" className="label">
          Perihal <span style={{ color: "#DC2626" }}>*</span>
        </label>
        <input
          id="perihal"
          className="in"
          placeholder="mis. Pengajuan beasiswa prestasi"
          value={perihal}
          onChange={(e) => setPerihal(e.target.value)}
          disabled={proses}
        />
      </div>

      <div>
        <label htmlFor="keterangan" className="label">
          Keterangan Keperluan <span style={{ color: "#DC2626" }}>*</span>
        </label>
        <textarea
          id="keterangan"
          className="in"
          placeholder="Jelaskan keperluan penggunaan surat…"
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          disabled={proses}
        />
      </div>

      <div>
        <label htmlFor="file" className="label">
          Berkas Persyaratan <span style={{ color: "#DC2626" }}>*</span>{" "}
          <span className="label-sub">(PDF/JPG/PNG, maks 10 MB)</span>
        </label>
        <input
          id="file"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="in file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-[#e6d9b8] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-ink"
          onChange={(e) => pilihFile(e.target.files?.[0] ?? null)}
          disabled={proses}
        />
        {file ? (
          <p className="mt-1.5 text-xs" style={{ color: "var(--abu)" }}>
            Dipilih: <span className="font-bold">{file.name}</span> (
            {(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2.5 border-t pt-4" style={{ borderColor: "var(--garis)" }}>
        <button type="submit" disabled={proses} className="btn-utama">
          {proses ? (
            <>
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Mengirim…
            </>
          ) : (
            <>
              <Ikon nama="centang" size={16} />
              Kirim Permohonan
            </>
          )}
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setJenisSuratId("");
            setPerihal("");
            setKeterangan("");
            setFile(null);
            setError(null);
          }}
          disabled={proses}
        >
          Reset
        </button>
      </div>
    </form>
  );
}
