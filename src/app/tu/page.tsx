import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePermohonan, BadgePersetujuan, EmptyState, Judul, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import {
  listAllPermohonan,
  listAllSurat,
  listArsip,
} from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard TU" };

export default async function DashboardTU() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [permohonan, surat, arsip] = await Promise.all([
    listAllPermohonan(),
    listAllSurat(),
    listArsip(),
  ]);

  const masuk = permohonan.filter((p) => p.status === "MENUNGGU_VERIFIKASI");
  const perluRevisi = surat.filter((s) => s.statusPersetujuan === "REVISI");
  const terbit = surat.filter((s) => s.statusPersetujuan === "DISETUJUI");
  const menungguVerif = masuk.slice(0, 5);

  return (
    <div>
      <Judul
        teks={`Dashboard Tata Usaha`}
        deskripsi={`Selamat bertugas, ${user.namaLengkap}. Berikut ringkasan persuratan hari ini.`}
        aksi={
          <>
            <Link href="/tu/permohonan" className="btn-primary">
              Permohonan Masuk
            </Link>
            <Link href="/tu/konsep" className="btn-secondary">
              Konsep Surat
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Permohonan Menunggu"
          nilai={masuk.length}
          warna="amber"
          ikon={<Ikon nama="jam" size={20} />}
          sub="perlu verifikasi"
        />
        <StatCard
          label="Konsep Perlu Revisi"
          nilai={perluRevisi.length}
          warna="red"
          ikon={<Ikon nama="pensil" size={20} />}
          sub="dikembalikan Kepsek"
        />
        <StatCard
          label="Surat Terbit"
          nilai={terbit.length}
          warna="emerald"
          ikon={<Ikon nama="centang" size={20} />}
          sub="disetujui Kepsek"
        />
        <StatCard
          label="Total Arsip"
          nilai={arsip.length}
          warna="blue"
          ikon={<Ikon nama="arsip" size={20} />}
          sub="dokumen tersimpan"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Menunggu verifikasi */}
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              Menunggu Verifikasi
            </h2>
            <Link
              href="/tu/permohonan"
              className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Semua permohonan →
            </Link>
          </div>
          {menungguVerif.length === 0 ? (
            <EmptyState
              judul="Tidak ada antrean"
              pesan="Semua permohonan sudah diverifikasi."
            />
          ) : (
            <div className="card divide-y divide-slate-100 dark:divide-slate-800">
              {menungguVerif.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {p.perihal}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {p.user?.namaLengkap} · {p.jenisSurat?.namaJenis} ·{" "}
                      {formatTanggal(p.createdAt)}
                    </p>
                  </div>
                  <BadgePermohonan status={p.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Konsep terbaru */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100">
              Konsep Surat Terbaru
            </h2>
            <Link
              href="/tu/konsep"
              className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              Kelola →
            </Link>
          </div>
          {surat.length === 0 ? (
            <EmptyState
              judul="Belum ada konsep"
              pesan="Buat konsep dari permohonan yang sudah diverifikasi."
            />
          ) : (
            <div className="card divide-y divide-slate-100 dark:divide-slate-800">
              {surat.slice(0, 5).map((s) => (
                <div key={s.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {s.permohonan?.jenisSurat?.namaJenis ?? "Konsep"}
                    </p>
                    <BadgePersetujuan status={s.statusPersetujuan} />
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-slate-500">
                    {s.nomorSurat ?? "belum bernomor"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
