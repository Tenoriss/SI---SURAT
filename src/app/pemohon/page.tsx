import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePermohonan, EmptyState, Judul, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listPermohonanByUser } from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard Pemohon" };

export default async function DashboardPemohon() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const daftar = await listPermohonanByUser(user.id);
  const hitung = (s: string) => daftar.filter((p) => p.status === s).length;

  const terbaru = daftar.slice(0, 5);

  return (
    <div>
      <Judul
        teks={`Halo, ${user.namaLengkap.split(" ")[0]} 👋`}
        deskripsi="Pantau status pengajuan surat Anda di sini."
        aksi={
          <>
            <Link href="/pemohon/ajukan" className="btn-primary">
              <Ikon nama="tambah" size={16} />
              Ajukan Surat
            </Link>
            <Link href="/pemohon/kelola" className="btn-secondary">
              Kelola Permohonan
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Menunggu Verifikasi"
          nilai={hitung("MENUNGGU_VERIFIKASI")}
          warna="amber"
          ikon={<Ikon nama="jam" size={20} />}
        />
        <StatCard
          label="Sedang Diproses TU"
          nilai={hitung("DIPROSES_TU")}
          warna="blue"
          ikon={<Ikon nama="pensil" size={20} />}
        />
        <StatCard
          label="Selesai / Terbit"
          nilai={hitung("SELESAI")}
          warna="emerald"
          ikon={<Ikon nama="centang" size={20} />}
        />
        <StatCard
          label="Ditolak"
          nilai={hitung("DITOLAK")}
          warna="red"
          ikon={<Ikon nama="keluar" size={20} />}
        />
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 dark:text-slate-100">
            Permohonan Terbaru
          </h2>
          <Link
            href="/pemohon/kelola"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            Lihat semua →
          </Link>
        </div>

        {terbaru.length === 0 ? (
          <EmptyState
            judul="Belum ada permohonan"
            pesan="Mulai dengan mengajukan surat pertama Anda."
            aksi={
              <Link href="/pemohon/ajukan" className="btn-primary">
                Ajukan Surat
              </Link>
            }
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <th className="px-4 py-3">Jenis Surat</th>
                  <th className="px-4 py-3">Perihal</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {terbaru.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {p.jenisSurat?.namaJenis ?? "—"}
                      </p>
                      <p className="text-xs text-slate-500">
                        Kode {p.jenisSurat?.kodeSurat ?? "—"}
                      </p>
                    </td>
                    <td className="max-w-[240px] truncate px-4 py-3 text-slate-600 dark:text-slate-300">
                      {p.perihal}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500 dark:text-slate-400">
                      {formatTanggal(p.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <BadgePermohonan status={p.status} />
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
