import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePermohonan, EmptyState, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listPermohonanByUser } from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard Pemohon" };

const ALUR = [
  "Pemohon mengajukan permohonan",
  "TU menerima dan membuat konsep",
  "Kepala Sekolah menyetujui konsep",
  "TU mencetak, Kepala Sekolah menandatangani, TU menstempel",
  "TU scan dan menyimpan ke arsip",
  "Surat asli diberikan, salinan digital bisa diunduh",
];

export default async function DashboardPemohon() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const daftar = await listPermohonanByUser(user.id);
  const hitung = (s: string) => daftar.filter((p) => p.status === s).length;
  const terbaru = daftar.slice(0, 5);

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <h2>Kelola permohonan dan surat Anda</h2>
        <p>
          Ajukan permohonan surat, pantau prosesnya, lalu lihat dan unduh
          surat yang sudah selesai.
        </p>
        <div className="hero-aksi">
          <Link prefetch={null} unstable_dynamicOnHover href="/pemohon/ajukan" className="btn-emas">
            <Ikon nama="tambah" size={16} /> Ajukan permohonan
          </Link>
          <Link prefetch={null} unstable_dynamicOnHover href="/pemohon/salinan" className="btn-emas">
            <Ikon nama="folder" size={16} /> Lihat surat saya
          </Link>
        </div>
      </div>

      {/* Kartu statistik */}
      <div className="cards">
        <StatCard
          label="Menunggu Verifikasi"
          nilai={hitung("MENUNGGU_VERIFIKASI")}
          sub="Pengajuan baru"
          ikon={<Ikon nama="jam" size={22} />}
        />
        <StatCard
          label="Sedang Diproses TU"
          nilai={hitung("DIPROSES_TU")}
          sub="Konsep sedang disusun"
          ikon={<Ikon nama="pensil" size={22} />}
        />
        <StatCard
          label="Surat Selesai"
          nilai={hitung("SELESAI")}
          sub="Siap dilihat/diunduh"
          ikon={<Ikon nama="centang" size={22} />}
        />
        <StatCard
          label="Ditolak"
          nilai={hitung("DITOLAK")}
          sub="Lihat alasan penolakan"
          ikon={<Ikon nama="keluar" size={22} />}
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
          <h3>Aktivitas terbaru</h3>
          {terbaru.length === 0 ? (
            <EmptyState
              judul="Belum ada aktivitas"
              pesan="Ajukan surat pertama Anda untuk memulai."
              aksi={
                <Link prefetch={null} unstable_dynamicOnHover href="/pemohon/ajukan" className="btn-utama mt-2">
                  Ajukan Surat
                </Link>
              }
            />
          ) : (
            <ul className="log">
              {terbaru.map((p) => (
                <li key={p.id}>
                  <div className="min-w-0">
                    <b className="block truncate">{p.perihal}</b>
                    <small className="mt-0.5 block" style={{ color: "var(--abu)" }}>
                      {p.jenisSurat?.namaJenis} · {formatTanggal(p.createdAt)} ·{" "}
                      <BadgePermohonan status={p.status} />
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/pemohon/kelola"
            className="btn mt-4 inline-flex"
          >
            Kelola permohonan →
          </Link>
        </div>
      </div>
    </div>
  );
}
