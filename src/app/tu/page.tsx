import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePermohonan, BadgePersetujuan, EmptyState, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listAllPermohonan, listAllSurat, listArsip } from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard TU" };

const ALUR = [
  "Pemohon mengajukan permohonan",
  "TU menerima dan membuat konsep",
  "Kepala Sekolah menyetujui konsep",
  "TU mencetak, Kepala Sekolah menandatangani, TU menstempel",
  "TU scan dan menyimpan ke arsip",
  "Surat asli diberikan, salinan digital bisa diunduh",
];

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
  const aktivitas = permohonan.slice(0, 5);

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <h2>Kelola pengajuan dan surat sekolah</h2>
        <p>
          Terima permohonan, buat konsep surat, teruskan untuk pemeriksaan
          Kepala Sekolah, lalu arsipkan surat yang sudah selesai.
        </p>
        <div className="hero-aksi">
          <Link prefetch={null} unstable_dynamicOnHover href="/tu/permohonan" className="btn-emas">
            <Ikon nama="dokumen" size={16} /> Permohonan masuk
          </Link>
          <Link prefetch={null} unstable_dynamicOnHover href="/tu/konsep" className="btn-emas">
            <Ikon nama="pensil" size={16} /> Buat konsep surat
          </Link>
          <Link prefetch={null} unstable_dynamicOnHover href="/tu/backup" className="btn-emas">
            <Ikon nama="db" size={16} /> Backup arsip
          </Link>
        </div>
      </div>

      {/* Kartu statistik */}
      <div className="cards">
        <StatCard
          label="Permohonan Masuk"
          nilai={masuk.length}
          sub="Menunggu verifikasi"
          ikon={<Ikon nama="dokumen" size={22} />}
        />
        <StatCard
          label="Konsep Perlu Revisi"
          nilai={perluRevisi.length}
          sub="Dikembalikan Kepsek"
          ikon={<Ikon nama="pensil" size={22} />}
        />
        <StatCard
          label="Surat Terbit"
          nilai={terbit.length}
          sub="Disetujui Kepsek"
          ikon={<Ikon nama="centang" size={22} />}
        />
        <StatCard
          label="Total Arsip"
          nilai={arsip.length}
          sub="Dokumen tersimpan"
          ikon={<Ikon nama="arsip" size={22} />}
        />
      </div>

      {/* Alur + aktivitas */}
      <div className="grid2 rata">
        <div className="panel">
          <h3>Alur layanan surat</h3>
          <div className="status-flow alur">
            {ALUR.map((t, i) => (
              <div className="step" key={i}>
                <span className="no">{i + 1}</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>Permohonan terbaru</h3>
          {aktivitas.length === 0 ? (
            <EmptyState judul="Belum ada permohonan" pesan="Antrean kosong." />
          ) : (
            <ul className="log">
              {aktivitas.map((p) => (
                <li key={p.id}>
                  <div className="min-w-0">
                    <b className="block truncate">{p.perihal}</b>
                    <small className="mt-0.5 block" style={{ color: "var(--abu)" }}>
                      {p.user?.namaLengkap} · {formatTanggal(p.createdAt)} ·{" "}
                      <BadgePermohonan status={p.status} />
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link prefetch={null} unstable_dynamicOnHover href="/tu/permohonan" className="btn">
              Verifikasi permohonan
            </Link>
            <Link prefetch={null} unstable_dynamicOnHover href="/tu/konsep" className="btn">
              Konsep surat
            </Link>
          </div>
        </div>
      </div>

      {/* Konsep terbaru */}
      {surat.length > 0 ? (
        <div className="panel">
          <h3>Konsep surat terbaru</h3>
          <div className="tb">
            <table>
              <thead>
                <tr>
                  <th>Jenis Surat</th>
                  <th>Pemohon</th>
                  <th>Nomor</th>
                  <th>Status</th>
                  <th>Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {surat.slice(0, 5).map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium">
                      {s.permohonan?.jenisSurat?.namaJenis ?? "Konsep"}
                    </td>
                    <td className="text-abu">
                      {s.permohonan?.user?.namaLengkap ?? "—"}
                    </td>
                    <td className="font-mono text-xs">
                      {s.nomorSurat ?? "belum bernomor"}
                    </td>
                    <td>
                      <BadgePersetujuan status={s.statusPersetujuan} />
                    </td>
                    <td className="text-abu">{formatTanggal(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
