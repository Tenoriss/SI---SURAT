import { redirect } from "next/navigation";
import AjukanForm from "./AjukanForm";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listJenisSurat } from "@/lib/db";

export const metadata = { title: "Ajukan Surat" };

export default async function HalamanAjukan() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const jenis = await listJenisSurat();

  return (
    <div className="max-w-2xl">
      <Judul
        teks="Ajukan Permohonan Surat"
        deskripsi="Isi formulir berikut dan unggah berkas persyaratan (PDF/JPG/PNG, maks 10 MB)."
      />
      <AjukanForm jenis={jenis} />
    </div>
  );
}
