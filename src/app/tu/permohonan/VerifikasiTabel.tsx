"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Modal from "@/components/Modal";
import { Ikon } from "@/components/AppShell";
import { useToast } from "@/components/Toast";
import { BadgePermohonan, BadgePersetujuan, EmptyState, Spinner } from "@/components/ui";
import {
  formatTanggal,
  namaFileDariUrl,
  unduhFile,
} from "@/lib/format";
import type { Permohonan, Surat } from "@/lib/types";

interface Props {
  permohonan: Permohonan[];
  surat: Surat[];
}

type FilterStatus = "SEMUA" | "MENUNGGU_VERIFIKASI" | "DIPROSES_TU" | "LAINNYA";

export default function VerifikasiTabel({ permohonan, surat }: Props) {
  const router = useRouter();
  const { tambah } = useToast();

  const [filter, setFilter] = useState<FilterStatus>("SEMUA");
  const [cari, setCari] = useState("");
  const [lihat, setLihat] = useState<Permohonan | null>(null);
  const [tolak, setTolak] = useState<Permohonan | null>(null);
  const [alasan, setAlasan] = useState("");
  const [proses, setProses] = useState(false);

  const punyaKonsep = new Set(surat.map((s) => s.permohonanId));

  const hasil = permohonan.filter((p) => {
    const cocokFilter =
      filter === "SEMUA"
        ? true
        : filter === "LAINNYA"
          ? p.status === "DITOLAK" || p.status === "SELESAI"
          : p.status === filter;
    const q = cari.trim().toLowerCase();
    const cocokCari =
      !q ||
      [p.perihal, p.user?.namaLengkap ?? "", p.jenisSurat?.namaJenis ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return cocokFilter && cocokCari;
  });

  async function verifikasi(p: Permohonan) {
    if (proses) return;
    setProses(true);
    try {
      const res = await fetch(`/api/permohonan/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DIPROSES_TU" }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal memverifikasi.", "error");
        return;
      }
      tambah("Permohonan diverifikasi → Diproses TU. Silakan buat konsep surat.", "sukses");
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  async function tolakPermohonan() {
    if (!tolak || proses) return;
    if (!alasan.trim()) {
      tambah("Alasan penolakan wajib diisi.", "error");
      return;
    }
    setProses(true);
    try {
      const res = await fetch(`/api/permohonan/${tolak.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "DITOLAK", catatanPenolakan: alasan.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        tambah(data.error ?? "Gagal menolak permohonan.", "error");
        return;
      }
      tambah("Permohonan ditolak dengan alasan.", "sukses");
      setTolak(null);
      setAlasan("");
      router.refresh();
    } catch {
      tambah("Tidak dapat terhubung ke server.", "error");
    } finally {
      setProses(false);
    }
  }

  const FILTER: { id: FilterStatus; label: string }[] = [
    { id: "SEMUA", label: "Semua" },
    { id: "MENUNGGU_VERIFIKASI", label: "Menunggu" },
    { id: "DIPROSES_TU", label: "Diproses" },
    { id: "LAINNYA", label: "Selesai/Ditolak" },
  ];

  return (
    <>
      {/* Toolbar */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTER.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filter === f.id
                  ? "bg-brand-600 text-white"
                  : "border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Ikon nama="cari" size={16} />
          </span>
          <input
            className="input !pl-9"
            placeholder="Cari pemohon / perihal…"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
          />
        </div>
      </div>

      {hasil.length === 0 ? (
        <EmptyState
          judul="Tidak ada permohonan"
          pesan="Tidak ada data yang cocok dengan filter atau pencarian Anda."
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th className="px-4 py-3">Pemohon</th>
                <th className="px-4 py-3">Permohonan</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {hasil.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-slate-100 align-top last:border-0 dark:border-slate-800"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {p.user?.namaLengkap ?? "—"}
                    </p>
                    <p className="text-xs text-slate-500">
                      @{p.user?.username} · {p.user?.nomorIdentitas ?? "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-700 dark:text-slate-200">
                      {p.perihal}
                    </p>
                    <p className="text-xs text-slate-500">
                      {p.jenisSurat?.namaJenis} ({p.jenisSurat?.kodeSurat})
                    </p>
                    {p.filePersyaratan ? (
                      <button
                        type="button"
                        onClick={() => unduhFile(p.filePersyaratan!)}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-brand-400"
                      >
                        <Ikon nama="unduh" size={13} />
                        {namaFileDariUrl(p.filePersyaratan)}
                      </button>
                    ) : (
                      <p className="mt-1 text-xs text-slate-400">
                        Tanpa berkas persyaratan
                      </p>
                    )}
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
                        <Ikon nama="mata" size={14} /> Tinjau
                      </button>
                      {p.status === "MENUNGGU_VERIFIKASI" ? (
                        <>
                          <button
                            type="button"
                            className="btn-success !px-2.5 !py-1.5 !text-xs"
                            onClick={() => verifikasi(p)}
                            disabled={proses}
                          >
                            {proses ? <Spinner kecil /> : "Verifikasi"}
                          </button>
                          <button
                            type="button"
                            className="btn-danger !px-2.5 !py-1.5 !text-xs"
                            onClick={() => {
                              setTolak(p);
                              setAlasan("");
                            }}
                            disabled={proses}
                          >
                            Tolak
                          </button>
                        </>
                      ) : null}
                      {p.status === "DIPROSES_TU" &&
                      !punyaKonsep.has(p.id) ? (
                        <Link
                          href={`/tu/konsep?buat=${p.id}`}
                          className="btn-primary !px-2.5 !py-1.5 !text-xs"
                        >
                          <Ikon nama="pensil" size={14} /> Buat Konsep
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal tinjau */}
      <Modal
        open={!!lihat}
        onClose={() => setLihat(null)}
        title="Tinjau Permohonan"
        lebar="lg"
      >
        {lihat ? (
          <div className="space-y-3 text-sm">
            <Baris label="Pemohon" nilai={lihat.user?.namaLengkap ?? "—"} />
            <Baris
              label="NIP/NISN/NIK"
              nilai={lihat.user?.nomorIdentitas ?? "—"}
            />
            <Baris
              label="Jenis Surat"
              nilai={`${lihat.jenisSurat?.namaJenis ?? "—"} (${lihat.jenisSurat?.kodeSurat ?? "—"})`}
            />
            <Baris label="Perihal" nilai={lihat.perihal} />
            <Baris
              label="Keterangan Keperluan"
              nilai={lihat.keteranganKeperluan}
            />
            <Baris label="Diajukan" nilai={formatTanggal(lihat.createdAt)} />
            <div className="flex gap-2">
              <span className="w-40 shrink-0 text-slate-500">Status</span>
              <BadgePermohonan status={lihat.status} />
            </div>
            {lihat.status === "DITOLAK" && lihat.catatanPenolakan ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                <p className="font-semibold">Alasan penolakan:</p>
                <p>{lihat.catatanPenolakan}</p>
              </div>
            ) : null}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
              <p className="mb-2 font-medium text-slate-700 dark:text-slate-200">
                Berkas Persyaratan
              </p>
              {lihat.filePersyaratan ? (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={lihat.filePersyaratan}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary !py-1.5 !text-xs"
                  >
                    Buka Berkas
                  </a>
                  <button
                    type="button"
                    className="btn-secondary !py-1.5 !text-xs"
                    onClick={() => unduhFile(lihat.filePersyaratan!)}
                  >
                    <Ikon nama="unduh" size={14} /> Unduh
                  </button>
                  <span className="text-xs text-slate-500">
                    {namaFileDariUrl(lihat.filePersyaratan)}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-500">Tidak ada berkas.</p>
              )}
            </div>
            {lihat.surat ? (
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Konsep surat:</span>
                  <BadgePersetujuan status={lihat.surat.statusPersetujuan} />
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Modal tolak */}
      <Modal
        open={!!tolak}
        onClose={() => setTolak(null)}
        title="Tolak Permohonan"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tolak permohonan <strong>{tolak?.perihal}</strong> dari{" "}
          <strong>{tolak?.user?.namaLengkap}</strong>. Alasan penolakan wajib
          diisi dan akan ditampilkan kepada pemohon.
        </p>
        <textarea
          className="input mt-3 min-h-[110px]"
          placeholder="Tuliskan alasan penolakan…"
          value={alasan}
          onChange={(e) => setAlasan(e.target.value)}
          disabled={proses}
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setTolak(null)}
            disabled={proses}
          >
            Batal
          </button>
          <button
            type="button"
            className="btn-danger"
            onClick={tolakPermohonan}
            disabled={proses}
          >
            {proses ? <Spinner kecil /> : "Tolak Permohonan"}
          </button>
        </div>
      </Modal>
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
