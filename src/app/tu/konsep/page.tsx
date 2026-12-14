import { redirect } from "next/navigation";
import KonsepManager from "./KonsepManager";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listAllPermohonan, listAllSurat } from "@/lib/db";

export const metadata = { title: "Konsep Surat" };

export default async function HalamanKonsep({
  searchParams,
}: {
  searchParams: Promise<{ buat?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { buat } = await searchParams;
  const [permohonan, surat] = await Promise.all([
    listAllPermohonan(),
    listAllSurat(),
  ]);

  return (
    <div>
      <Judul
        teks="Kelola Konsep Surat"
        deskripsi="Buat konsep dari permohonan terverifikasi (template otomatis), simpan sebagai draf, kirim ke Kepsek, atau perbaiki konsep yang dikembalikan (REVISI)."
      />
      <KonsepManager permohonan={permohonan} surat={surat} buatDari={buat} />
    </div>
  );
}
