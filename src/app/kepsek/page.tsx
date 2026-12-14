import Link from "next/link";
import { redirect } from "next/navigation";
import { Ikon } from "@/components/AppShell";
import { BadgePersetujuan, EmptyState, StatCard } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listAllSurat, listArsip } from "@/lib/db";
import { formatTanggal } from "@/lib/format";

export const metadata = { title: "Dashboard Kepsek" };

const ALUR = [
  "Pemohon mengajukan permohonan",
  "TU menerima dan membuat konsep",
  "Kepala Sekolah menyetujui konsep",
  "TU mencetak, Kepala Sekolah menandatangani, TU menstempel",
  "TU scan dan menyimpan ke arsip",
  "Surat asli diberikan, salinan digital bisa diunduh",
];

export default async function DashboardKepsek() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [surat, arsip] = await Promise.all([listAllSurat(), listArsip()]);
  const menunggu = surat.filter((s) => s.statusPersetujuan === "MENUNGGU_KEPSEK");
  const disetujui = surat.filter((s) => s.statusPersetujuan === "DISETUJUI");
  const revisi = surat.filter((s) => s.statusPersetujuan === "REVISI");

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <h2>Pemeriksaan surat</h2>
        <p>
          Periksa konsep surat dari Tata Usaha, setujui jika sudah benar atau
          kembalikan untuk diperbaiki.
        </p>
        <div className="hero-aksi">
          <Link prefetch={null} unstable_dynamicOnHover href="/kepsek/persetujuan" className="btn-emas">
            <Ikon nama="centang" size={16} /> Periksa surat
          </Link>
          <Link prefetch={null} unstable_dynamicOnHover href="/kepsek/arsip" className="btn-emas">
            <Ikon nama="cari" size={16} /> Cari arsip
          </Link>
        </div>
      </div>

      {/* Kartu statistik */}
      <div className="cards">
        <StatCard
          label="Menunggu Pemeriksaan"
          nilai={menunggu.length}
          sub="Konsep surat"
          ikon={<Ikon nama="jam" size={22} />}
        />
        <StatCard
          label="Perlu Revisi"
          nilai={revisi.length}
          sub="Dikembalikan ke TU"
          ikon={<Ikon nama="pensil" size={22} />}
        />
        <StatCard
          label="Surat Disetujui"
          nilai={disetujui.length}
          sub="Terbit & bernomor"
          ikon={<Ikon nama="centang" size={22} />}
        />
        <StatCard
          label="Total Arsip"
          nilai={arsip.length}
          sub="Tersimpan digital"
          ikon={<Ikon nama="arsip" size={22} />}
        />
      </div>

      {/* Alur + antrean */}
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
          <h3>Menunggu pemeriksaan</h3>
          {menunggu.length === 0 ? (
            <EmptyState
              judul="Tidak ada antrean"
              pesan="Semua konsep surat sudah Anda periksa."
            />
          ) : (
            <ul className="log">
              {menunggu.slice(0, 5).map((s) => (
                <li key={s.id}>
                  <div className="min-w-0">
                    <b className="block truncate">
                      {s.permohonan?.jenisSurat?.namaJenis}
                    </b>
                    <small className="mt-0.5 block" style={{ color: "var(--abu)" }}>
                      {s.permohonan?.user?.namaLengkap} ·{" "}
                      {formatTanggal(s.createdAt)} ·{" "}
                      <BadgePersetujuan status={s.statusPersetujuan} />
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <Link prefetch={null} unstable_dynamicOnHover href="/kepsek/persetujuan" className="btn mt-4 inline-flex">
            Buka halaman pemeriksaan →
          </Link>
        </div>
      </div>
    </div>
  );
}
