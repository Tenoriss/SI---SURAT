import { redirect } from "next/navigation";
import SalinanDaftar from "./SalinanDaftar";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listPermohonanByUser } from "@/lib/db";

export const metadata = { title: "Salinan Surat Terbit" };

export default async function HalamanSalinan() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const daftar = await listPermohonanByUser(user.id);
  const terbit = daftar
    .filter((p) => p.status === "SELESAI" && p.surat?.nomorSurat)
    .map((p) => ({
      id: p.id,
      perihal: p.perihal,
      jenisNama: p.jenisSurat?.namaJenis ?? "Surat",
      surat: p.surat!,
    }));

  return (
    <div>
      <Judul
        teks="Salinan Surat Terbit"
        deskripsi="Pratinjau, unduh, dan cetak salinan surat resmi yang sudah disetujui Kepala Sekolah."
      />
      <SalinanDaftar daftar={terbit} />
    </div>
  );
}
