import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePersetujuan, EmptyState, Judul, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listAllSurat, listArsip } from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard Kepsek" };

export default async function DashboardKepsek() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [surat, arsip] = await Promise.all([listAllSurat(), listArsip()]);
  const menunggu = surat.filter((s) => s.statusPersetujuan === "MENUNGGU_KEPSEK");
  const disetujui = surat.filter((s) => s.statusPersetujuan === "DISETUJUI");
  const revisi = surat.filter((s) => s.statusPersetujuan === "REVISI");

  return (
    <div>
      <Judul
        teks="Dashboard Kepala Sekolah"
        deskripsi={`Selamat bertugas, ${user.namaLengkap}. Tinjau konsep surat yang menunggu persetujuan Anda.`}
        aksi={
          <Link href="/kepsek/persetujuan" className="btn-primary">
            <Ikon nama="centang" size={16} /> Persetujuan Konsep
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Menunggu Persetujuan"
          nilai={menunggu.length}
          warna="amber"
          ikon={<Ikon nama="jam" size={20} />}
          sub="konsep siap ditinjau"
        />
        <StatCard
          label="Surat Disetujui"
          nilai={disetujui.length}
          warna="emerald"
          ikon={<Ikon nama="centang" size={20} />}
          sub="terbit & bernomor"
        />
        <StatCard
          label="Dikembalikan (Revisi)"
          nilai={revisi.length}
          warna="red"
          ikon={<Ikon nama="pensil" size={20} />}
          sub="diperbaiki TU"
        />
        <StatCard
          label="Total Arsip Surat"
          nilai={arsip.length}
          warna="blue"
          ikon={<Ikon nama="arsip" size={20} />}
          sub="tersimpan digital"
        />
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Konsep Menunggu Persetujuan
          </h2>
          <Link
            href="/kepsek/persetujuan"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            Buka halaman persetujuan →
          </Link>
        </div>

        {menunggu.length === 0 ? (
          <EmptyState
            judul="Tidak ada antrean persetujuan"
            pesan="Semua konsep surat sudah Anda tinjau. Konsep baru dari TU akan muncul di sini."
          />
        ) : (
          <div className="card divide-y divide-slate-100 dark:divide-slate-800">
            {menunggu.slice(0, 6).map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                    {s.permohonan?.jenisSurat?.namaJenis} — {s.permohonan?.perihal}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    Pemohon: {s.permohonan?.user?.namaLengkap} · dibuat{" "}
                    {formatTanggal(s.createdAt)} oleh {s.createdBy?.namaLengkap}
                  </p>
                </div>
                <BadgePersetujuan status={s.statusPersetujuan} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
