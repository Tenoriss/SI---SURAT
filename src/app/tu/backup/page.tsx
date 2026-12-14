import { redirect } from "next/navigation";
import BackupPanel from "./BackupPanel";
import { Judul } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getMode, listRiwayatBackup } from "@/lib/db";

export const metadata = { title: "Backup Data" };

export default async function HalamanBackup() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [riwayat, mode] = await Promise.all([
    listRiwayatBackup(),
    Promise.resolve(getMode()),
  ]);

  return (
    <div>
      <Judul
        teks="Backup Data"
        deskripsi="Ekspor seluruh data tabel (JSON) siap unduh. Setiap ekspor tercatat otomatis di log Riwayat Backup."
      />
      <BackupPanel awalRiwayat={riwayat} mode={mode} />
    </div>
  );
}
