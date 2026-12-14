import { redirect } from "next/navigation";
import KelolaTabel from "./KelolaTabel";
import { InfoBar, Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listJenisSurat, listPermohonanByUser } from "@/lib/db";

export const metadata = { title: "Kelola Permohonan" };

export default async function HalamanKelola() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [permohonan, jenis] = await Promise.all([
    listPermohonanByUser(user.id),
    listJenisSurat(),
  ]);

  return (
    <div>
      <Judul
        teks="Kelola Permohonan"
        deskripsi="Ubah pengajuan selama masih berstatus Menunggu Verifikasi, lihat alasan penolakan, atau buka salinan surat yang sudah terbit."
      />
      <InfoBar>
        Permohonan hanya bisa diubah atau dihapus selama masih berstatus
        Menunggu Verifikasi. Alasan penolakan dari TU ditampilkan langsung
        pada baris permohonan.
      </InfoBar>
      <KelolaTabel permohonan={permohonan} jenis={jenis} />
    </div>
  );
}
