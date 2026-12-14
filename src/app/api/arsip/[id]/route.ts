import { NextResponse } from "next/server";
import { gagal, ok, requireAuth } from "@/lib/api";
import { findArsip, updateArsipKataKunci } from "@/lib/db";

type Params = { params: Promise<{ id: string }> };

/** GET /api/arsip/[id] → detail arsip (TU/KEPSEK) */
export async function GET(req: Request, { params }: Params) {
  const { id } = await params;
  const user = await requireAuth(req, ["TU", "KEPSEK"]);
  if (user instanceof NextResponse) return user;
  const arsip = await findArsip(id);
  if (!arsip) return gagal("Arsip tidak ditemukan.", 404);
  return ok({ arsip });
}

/** PUT /api/arsip/[id] → ubah kata kunci (TU saja) */
export async function PUT(req: Request, { params }: Params) {
  const { id } = await params;
  const user = await requireAuth(req, ["TU"]);
  if (user instanceof NextResponse) return user;

  let body: { kataKunci?: string };
  try {
    body = await req.json();
  } catch {
    return gagal("Format permintaan tidak valid.");
  }
  const kataKunci = (body.kataKunci ?? "").trim();
  if (!kataKunci) return gagal("Kata kunci wajib diisi.");

  const arsip = await findArsip(id);
  if (!arsip) return gagal("Arsip tidak ditemukan.", 404);

  const updated = await updateArsipKataKunci(id, kataKunci);
  return ok({ arsip: updated });
}
