import { redirect } from "next/navigation";
import VerifikasiTabel from "./VerifikasiTabel";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listAllPermohonan, listAllSurat } from "@/lib/db";

export const metadata = { title: "Permohonan Masuk" };

export default async function HalamanPermohonanTU() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [permohonan, surat] = await Promise.all([
    listAllPermohonan(),
    listAllSurat(),
  ]);

  return (
    <div>
      <Judul
        teks="Kelola Permohonan Masuk"
        deskripsi="Tinjau berkas persyaratan, lalu verifikasi (Diproses TU) atau tolak dengan alasan. Permohonan terverifikasi dapat langsung dijadikan konsep surat."
      />
      <VerifikasiTabel permohonan={permohonan} surat={surat} />
    </div>
  );
}
