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
    <div className="space-y-6">
      {/* Kartu aksi ekspor */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Ekspor Seluruh Data (.json)
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Berisi data User, Jenis Surat, Permohonan, Surat, Arsip, dan Riwayat
            Backup (password disembunyikan).
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Sumber data: <span className="font-medium">{LABEL_MODE[mode] ?? mode}</span>
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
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

      {/* Log riwayat */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Log Riwayat Backup
          </h2>
          <button
            type="button"
            className="btn-secondary !py-1.5 !text-xs"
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
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-4 py-3">Nama File</th>
                  <th className="px-4 py-3">Ukuran</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Dibuat Oleh</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody>
                {riwayat.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                      {r.namaFileBackup}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatUkuranFile(r.ukuranFile)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          r.status === "BERHASIL"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {r.dibuatolehUser?.namaLengkap ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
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
