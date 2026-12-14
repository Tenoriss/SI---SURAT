import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import { approveSurat, reviseSurat } from "@/lib/db";
import { prisma } from "@/lib/prisma";
import { getMode } from "@/lib/db";

/**
 * POST /api/surat/approve (KEPSEK)
 * Body:
 *   { suratId, action: "approve" }
 *     → transaksi: MAX(nomorUrut)+1 tahun berjalan → format nomor resmi
 *       {001}/{kodeSurat}/SD-KRP/{BULAN_ROMAWI}/{TAHUN} → Surat DISETUJUI
 *       → Permohonan SELESAI
 *   { suratId, action: "revise", catatanRevisi: string }
 *     → Surat REVISI + catatanRevisi wajib
 */

async function cariSurat(id: string) {
  if (getMode() === "prisma") {
    return prisma.surat.findUnique({ where: { id } });
  }
  const semua = await import("@/lib/db").then((m) => m.listAllSurat());
  return semua.find((s) => s.id === id) ?? null;
}

export async function POST(req: Request) {
  const user = await requireAuth(req, ["KEPSEK"]);
  if (user instanceof NextResponse) return user;

  let body: { suratId?: string; action?: string; catatanRevisi?: string };
  try {
    body = await req.json();
  } catch {
    return gagal("Format permintaan tidak valid.");
  }

  const suratId = (body.suratId ?? "").trim();
  const action = (body.action ?? "").trim();
  if (!suratId) return gagal("suratId wajib diisi.");

  const surat = await cariSurat(suratId);
  if (!surat) return gagal("Surat tidak ditemukan.", 404);

  if (action === "approve") {
    if (surat.statusPersetujuan !== "MENUNGGU_KEPSEK") {
      return gagal("Surat tidak sedang menunggu persetujuan Kepsek.", 409);
    }
    try {
      const hasil = await approveSurat(suratId, user.id);
      return ok({ surat: hasil });
    } catch (e) {
      return gagal((e as Error).message, 500);
    }
  }

  if (action === "revise") {
    if (surat.statusPersetujuan !== "MENUNGGU_KEPSEK") {
      return gagal("Surat tidak sedang menunggu persetujuan Kepsek.", 409);
    }
    const catatan = (body.catatanRevisi ?? "").trim();
    if (!catatan) {
      return gagal("Catatan revisi wajib diisi.", 400);
    }
    const hasil = await reviseSurat(suratId, catatan);
    return ok({ surat: hasil });
  }

  return gagal('Action harus "approve" atau "revise".');
}
