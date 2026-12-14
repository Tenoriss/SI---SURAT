import { redirect } from "next/navigation";
import ArsipManager from "./ArsipManager";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listArsip, listSuratDisetujuiTanpaArsip } from "@/lib/db";

export const metadata = { title: "Arsip Surat (TU)" };

export default async function HalamanArsipTU() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [arsip, perluArsip] = await Promise.all([
    listArsip(),
    listSuratDisetujuiTanpaArsip(),
  ]);

  return (
    <div>
      <Judul
        teks="Pengarsipan Surat"
        deskripsi="Unggah hasil scan surat bertanda tangan/stempel ke bucket arsip-surat, kelola kata kunci, dan cari arsip berdasarkan kata kunci, nomor surat, atau nama pemohon."
      />
      <ArsipManager awalArsip={arsip} awalPerluArsip={perluArsip} />
    </div>
  );
}
