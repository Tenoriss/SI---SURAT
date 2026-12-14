import { redirect } from "next/navigation";
import PersetujuanPanel from "./PersetujuanPanel";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listSuratByStatus } from "@/lib/db";

export const metadata = { title: "Persetujuan Konsep Surat" };

export default async function HalamanPersetujuan() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const daftar = await listSuratByStatus("MENUNGGU_KEPSEK");

  return (
    <div>
      <Judul
        teks="Persetujuan Konsep Surat"
        deskripsi="Buka pratinjau dokumen lengkap, lalu Setuju (penomoran otomatis & surat terbit) atau Minta Revisi dengan catatan wajib."
      />
      <PersetujuanPanel daftar={daftar} />
    </div>
  );
}
