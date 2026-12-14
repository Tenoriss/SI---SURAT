/**
 * Seed data SI-SURAT
 * Jalankan: npm run db:seed
 *
 * Akun contoh (password sama untuk ketiganya — GANTI untuk produksi):
 *   pemohon / password123  → role PEMOHON
 *   tu      / password123  → role TU
 *   kepsek  / password123  → role KEPSEK
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PASSWORD = "password123";

const JENIS_SURAT = [
  {
    kodeSurat: "421.3",
    namaJenis: "Surat Keterangan Aktif Siswa",
    templateKonsep: `SURAT KETERANGAN AKTIF SISWA

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa aktif di sekolah kami.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
  {
    kodeSurat: "422.2",
    namaJenis: "Surat Keterangan Pindah Sekolah",
    templateKonsep: `SURAT KETERANGAN PINDAH SEKOLAH

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa kami yang mengajukan pindah sekolah.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
  {
    kodeSurat: "423.1",
    namaJenis: "Surat Keterangan Kelakuan Baik",
    templateKonsep: `SURAT KETERANGAN KELAKUAN BAIK

Nomor: {NOMOR_SURAT}

Yang bertanda tangan di bawah ini, Kepala SD Karitas Purwokerto, menerangkan bahwa:

Nama        : {NAMA_PEMOHON}
NISN        : {NOMOR_IDENTITAS}
Perihal     : {PERIHAL}

adalah benar siswa kami dengan kelakuan baik selama menempuh pendidikan.

Surat keterangan ini dibuat untuk dipergunakan sebagaimana mestinya.

Purwokerto, {TANGGAL}
Kepala Sekolah,

(............................)`,
  },
];

async function main() {
  const hash = await bcrypt.hash(PASSWORD, 10);

  const users = [
    {
      namaLengkap: "Budi Santoso",
      username: "pemohon",
      email: "pemohon@sisurat.sch.id",
      password: hash,
      role: "PEMOHON" as const,
      nomorIdentitas: "2024001234",
    },
    {
      namaLengkap: "Siti Rahayu",
      username: "tu",
      email: "tu@sisurat.sch.id",
      password: hash,
      role: "TU" as const,
      nomorIdentitas: "198505152010012001",
    },
    {
      namaLengkap: "Dr. H. Ahmad Fauzi",
      username: "kepsek",
      email: "kepsek@sisurat.sch.id",
      password: hash,
      role: "KEPSEK" as const,
      nomorIdentitas: "197001011995031002",
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { username: u.username },
      update: { password: hash },
      create: u,
    });
  }
  console.log("✓ 3 akun contoh dibuat (pemohon / tu / kepsek — password: password123)");

  for (const j of JENIS_SURAT) {
    await prisma.jenisSurat.upsert({
      where: { kodeSurat: j.kodeSurat },
      update: { namaJenis: j.namaJenis, templateKonsep: j.templateKonsep },
      create: j,
    });
  }
  console.log("✓ 3 jenis surat dibuat");

  console.log("Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
