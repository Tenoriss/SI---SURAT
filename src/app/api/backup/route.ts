import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import {
  createRiwayatBackup,
  exportAllData,
  listRiwayatBackup,
} from "@/lib/db";
import { formatTanggalWaktu } from "@/lib/format";

/**
 * GET /api/backup (TU)
 *   ?aksi=log       → daftar RiwayatBackup
 *   ?aksi=ekspor    → file .json seluruh data (attachment) + catat log
 */
export async function GET(req: Request) {
  const user = await requireAuth(req, ["TU"]);
  if (user instanceof NextResponse) return user;

  const url = new URL(req.url);
  const aksi = url.searchParams.get("aksi") ?? "ekspor";

  if (aksi === "log") {
    return ok({ riwayat: await listRiwayatBackup() });
  }

  if (aksi !== "ekspor") {
    return gagal('Aksi tidak dikenal (ekspor | log).');
  }

  const stamp = new Date()
    .toISOString()
    .slice(0, 19)
    .replace(/[:T]/g, "-");
  const namaFile = `backup-si-surat-${stamp}.json`;

  try {
    const data = await exportAllData();
    const json = JSON.stringify(data, null, 2);
    const ukuran = Buffer.byteLength(json, "utf8");

    await createRiwayatBackup({
      namaFileBackup: namaFile,
      ukuranFile: ukuran,
      status: "BERHASIL",
      dibuatoleh: user.id,
    });

    return new NextResponse(json, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${namaFile}"`,
        "X-Backup-Created": formatTanggalWaktu(new Date()),
      },
    });
  } catch (e) {
    await createRiwayatBackup({
      namaFileBackup: namaFile,
      ukuranFile: 0,
      status: "GAGAL",
      dibuatoleh: user.id,
    }).catch(() => undefined);
    return gagal(`Backup gagal: ${(e as Error).message}`, 500);
  }
}
