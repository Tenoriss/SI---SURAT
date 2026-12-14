"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import { Ikon } from "@/components/AppShell";
import { EmptyState, Spinner } from "@/components/ui";
import { formatTanggalWaktu, formatUkuranFile } from "@/lib/format";
import type { RiwayatBackup } from "@/lib/types";

const LABEL_MODE: Record<string, string> = {
  prisma: "Prisma ORM → PostgreSQL (Supabase)",
  supabase: "Supabase REST API",
  demo: "Mode demo (data in-memory)",
};

const LANGKAH = [
  {
    judul: "Ekspor data",
    isi: "Unduh salinan seluruh data dalam format JSON.",
  },
  {
    judul: "Simpan salinan",
    isi: "Simpan file backup di penyimpanan eksternal yang aman.",
  },
  {
    judul: "Periksa kembali",
    isi: "Pastikan file backup dapat diunduh dan dibuka kembali.",
  },
];

export default function BackupPanel({
  awalRiwayat,
  mode,
}: {
  awalRiwayat: RiwayatBackup[];
  mode: string;
}) {
  const { tambah } = useToast();
  const [riwayat, setRiwayat] = useState<RiwayatBackup[]>(awalRiwayat);
  const [proses, setProses] = useState(false);

  async function refreshLog() {
    try {
      const res = await fetch("/api/backup?aksi=log");
      const data = await res.json();
      if (res.ok) setRiwayat(data.riwayat ?? []);
    } catch {
      /* abaikan */
    }
  }

  async function ekspor() {
    if (proses) return;
    setProses(true);
    try {
      const res = await fetch("/api/backup?aksi=ekspor");
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        tambah(data.error ?? "Backup gagal.", "error");
        return;
      }
      const blob = await res.blob();
      const disp = res.headers.get("Content-Disposition") ?? "";
      const cocok = disp.match(/filename="([^"]+)"/);
      const nama = cocok?.[1] ?? `backup-si-surat-${Date.now()}.json`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nama;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      tambah(`Backup berhasil diunduh: ${nama}`, "sukses");
      await refreshLog();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  return (
    <div>
      {/* Ekspor + langkah backup */}
      <div className="grid2 rata">
        <div className="panel">
          <h3>Ekspor seluruh data (.json)</h3>
          <p className="mt2">
            Berisi data User, Jenis Surat, Permohonan, Surat, Arsip, dan
            Riwayat Backup (password disembunyikan).
          </p>
          <div className="backup-steps">
            {LANGKAH.map((l, i) => (
              <div key={l.judul} className="backup-step">
                <span className="backup-no">{i + 1}</span>
                <div>
                  <strong>{l.judul}</strong>
                  <p>{l.isi}</p>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="btn-utama mt-4"
            onClick={ekspor}
            disabled={proses}
          >
            {proses ? (
              <>
                <Spinner kecil /> Menyiapkan…
              </>
            ) : (
              <>
                <Ikon nama="unduh" size={16} /> Unduh Backup JSON
              </>
            )}
          </button>
        </div>

        <div className="panel">
          <h3>Sumber data aktif</h3>
          <div
            className="rounded-[var(--radius-kecil)] px-4 py-3 text-sm"
            style={{ background: "var(--emas-muda)", color: "var(--th-ink)" }}
          >
            <b>{LABEL_MODE[mode] ?? mode}</b>
          </div>
          <p className="mt2">
            Backup mencakup seluruh tabel aplikasi. File JSON aman disimpan
            di luar server sekolah (flashdisk, cloud, atau cetak arsip
            berkala).
          </p>
          <p className="cnt">
            Log backup tercatat otomatis setiap kali ekspor berhasil
            dilakukan.
          </p>
        </div>
      </div>

      {/* Log riwayat */}
      <div className="panel">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 style={{ marginBottom: 0 }}>Log riwayat backup</h3>
          <button
            type="button"
            className="btn"
            onClick={refreshLog}
            disabled={proses}
          >
            Muat Ulang
          </button>
        </div>

        {riwayat.length === 0 ? (
          <EmptyState
            judul="Belum ada backup"
            pesan="Belum ada ekspor yang pernah dilakukan. Klik Unduh Backup JSON untuk memulai."
          />
        ) : (
          <div className="tb">
            <table className="min-w-[640px]">
              <thead>
                <tr>
                  <th>Nama File</th>
                  <th>Ukuran</th>
                  <th>Status</th>
                  <th>Dibuat Oleh</th>
                  <th>Waktu</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.map((r) => (
                  <tr key={r.id}>
                    <td className="font-mono text-xs">{r.namaFileBackup}</td>
                    <td className="whitespace-nowrap text-abu">
                      {formatUkuranFile(r.ukuranFile)}
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          r.status === "BERHASIL" ? "pill-ok" : "pill-no"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="text-abu">
                      {r.dibuatolehUser?.namaLengkap ?? "—"}
                    </td>
                    <td className="whitespace-nowrap text-abu">
                      {formatTanggalWaktu(r.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
