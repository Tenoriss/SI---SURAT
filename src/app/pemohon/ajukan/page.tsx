import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listJenisSurat } from "@/lib/db";
import { InfoBar, Judul } from "@/components/ui";
import AjukanForm from "./AjukanForm";

export const metadata = { title: "Ajukan Surat" };

export default async function AjukanSuratPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const jenis = await listJenisSurat();

  return (
    <div>
      <Judul
        teks="Ajukan permohonan surat"
        deskripsi="Pastikan jenis surat dan keterangan keperluan sudah benar, lalu unggah berkas persyaratan."
      />
      <InfoBar>
        Dokumen persyaratan hanya boleh berformat PDF, JPG, atau PNG dengan
        ukuran maksimal 10 MB. Setelah diajukan, permohonan akan menunggu
        verifikasi dari Tata Usaha.
      </InfoBar>
      <AjukanForm jenis={jenis} />
    </div>
  );
}
