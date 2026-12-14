import { redirect } from "next/navigation";
import ArsipKepsek from "./ArsipKepsek";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listArsip } from "@/lib/db";

export const metadata = { title: "Pencarian Arsip (Kepsek)" };

export default async function HalamanArsipKepsek() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const arsip = await listArsip();

  return (
    <div>
      <Judul
        teks="Pencarian Arsip Surat"
        deskripsi="Telusuri arsip berdasarkan kata kunci, nomor surat, atau nama pemohon. Pratinjau dan unduh tersedia (read-only)."
      />
      <ArsipKepsek awal={arsip} />
    </div>
  );
}
