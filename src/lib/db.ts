/**
 * Lapisan akses data SI-SURAT (repository).
 *
 * Tiga mode backend, dipilih otomatis dari environment:
 *   1. "prisma"   — DATABASE_URL terisi valid → Prisma ORM (PostgreSQL/Supabase).
 *   2. "supabase" — kunci Supabase tersedia   → Supabase JS client (service_role).
 *   3. "demo"     — fallback in-memory       → dipakai saat database tidak
 *                   terjangkau (mis. pratinjau lokal), agar aplikasi tetap
 *                   bisa dicoba end-to-end.
 *
 * Mode "supabase" yang gagal di lingkungan non-produksi akan otomatis
 * jatuh ke mode "demo" (mis. sandbox tanpa akses jaringan ke Supabase).
 */
import { prisma } from "./prisma";
import { getSupabaseAdmin } from "./supabase";
import { formatNomorSurat, rentangTahun } from "./nomor-surat";
import {
  demoArsip,
  demoId,
  demoJenisSurat,
  demoPermohonan,
  demoRiwayatBackup,
  demoSurat,
  demoUsers,
} from "./demo-store";
import type {
  ArsipSurat,
  JenisSurat,
  Permohonan,
  RiwayatBackup,
  StatusPersetujuan,
  Surat,
  User,
} from "./types";

type Mode = "prisma" | "supabase" | "demo";

export function getMode(): Mode {
  const url = process.env.DATABASE_URL ?? "";
  const placeholder =
    !url ||
    url.includes("[DB_PASSWORD]") ||
    url.includes("[PROJECT_REF]") ||
    url.includes("placeholder");
  if (!placeholder) return "prisma";
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
    return "supabase";
  return "demo";
}

function bolehFallbackDemo(): boolean {
  return process.env.NODE_ENV !== "production";
}

/**
 * Ubah Date → string ISO agar bentuk data konsisten antar-backend.
 * T disimpulkan dari konteks (tipe kembalian fungsi pemanggil).
 */
function plain<T>(x: unknown): T {
  return JSON.parse(JSON.stringify(x)) as T;
}

function nowIso(): string {
  return new Date().toISOString();
}

function newId(): string {
  return globalThis.crypto.randomUUID();
}

// ─── Helper join untuk Supabase ─────────────────────────────────────────────

async function sbMap<T extends { id: string }>(
  table: string,
  ids: string[]
): Promise<Map<string, T>> {
  const uniq = [...new Set(ids.filter(Boolean))];
  if (uniq.length === 0) return new Map();
  const { data, error } = await getSupabaseAdmin()
    .from(table)
    .select("*")
    .in("id", uniq);
  if (error) throw error;
  return new Map(((data ?? []) as T[]).map((r) => [r.id, r]));
}

async function sbPermohonanWithRelations(
  rows: Permohonan[]
): Promise<Permohonan[]> {
  if (rows.length === 0) return rows;
  // Paralel: ketiga relasi tidak saling bergantung → 1 round-trip gelombang
  const [users, jenis, surats] = await Promise.all([
    sbMap<User>("User", rows.map((r) => r.userId)),
    sbMap<JenisSurat>("JenisSurat", rows.map((r) => r.jenisSuratId)),
    sbMap<Surat>("Surat", rows.map((r) => r.id)),
  ]);
  return rows.map((r) => ({
    ...r,
    user: users.get(r.userId),
    jenisSurat: jenis.get(r.jenisSuratId),
    surat: surats.get(r.id) ?? null,
  }));
}

async function sbSuratWithRelations(rows: Surat[]): Promise<Surat[]> {
  if (rows.length === 0) return rows;
  // Gelombang 1: perms, users, arsip independen → paralel
  const [perms, users, arsip] = await Promise.all([
    sbMap<Permohonan>("Permohonan", rows.map((r) => r.permohonanId)),
    sbMap<User>("User", [
      ...rows.map((r) => r.createdById),
      ...rows.map((r) => r.approvedById ?? ""),
    ]),
    sbMap<ArsipSurat>("ArsipSurat", rows.map((r) => r.id)),
  ]);
  // Gelombang 2: jenis butuh jenisSuratId dari perms
  const jenis = await sbMap<JenisSurat>(
    "JenisSurat",
    [...perms.values()].map((p) => p.jenisSuratId)
  );
  return rows.map((r) => {
    const p = perms.get(r.permohonanId);
    return {
      ...r,
      permohonan: p
        ? {
            ...p,
            user: users.get(p.userId),
            jenisSurat: jenis.get(p.jenisSuratId),
          }
        : undefined,
      createdBy: users.get(r.createdById),
      approvedBy: r.approvedById ? users.get(r.approvedById) ?? null : null,
      arsip: arsip.get(r.id) ?? null,
    };
  });
}

async function sbArsipWithRelations(rows: ArsipSurat[]): Promise<ArsipSurat[]> {
  if (rows.length === 0) return rows;
  // Gelombang 1: surat + pengarsip (independen)
  const [surats, pengarsip] = await Promise.all([
    sbMap<Surat>("Surat", rows.map((r) => r.suratId)),
    sbMap<User>("User", rows.map((r) => r.diarsipkanoleh)),
  ]);
  // Gelombang 2: permohonan (butuh surat)
  const perms = await sbMap<Permohonan>(
    "Permohonan",
    [...surats.values()].map((s) => s.permohonanId)
  );
  // Gelombang 3: jenis + pemohon (butuh permohonan)
  const [jenis, pemohon] = await Promise.all([
    sbMap<JenisSurat>(
      "JenisSurat",
      [...perms.values()].map((p) => p.jenisSuratId)
    ),
    sbMap<User>("User", [...perms.values()].map((p) => p.userId)),
  ]);
  const users = new Map<string, User>([...pengarsip, ...pemohon]);
  return rows.map((r) => {
    const s = surats.get(r.suratId);
    const p = s ? perms.get(s.permohonanId) : undefined;
    return {
      ...r,
      diarsipkanolehUser: users.get(r.diarsipkanoleh),
      surat: s
        ? {
            ...s,
            permohonan: p
              ? {
                  ...p,
                  user: users.get(p.userId),
                  jenisSurat: jenis.get(p.jenisSuratId),
                }
              : undefined,
          }
        : undefined,
    };
  });
}

// ─── Helper join untuk Demo ─────────────────────────────────────────────────

function demoUser(id: string): User | undefined {
  return demoUsers.find((u) => u.id === id);
}
function demoJenis(id: string): JenisSurat | undefined {
  return demoJenisSurat.find((j) => j.id === id);
}
function demoPermohonanWith(p: Permohonan): Permohonan {
  return {
    ...p,
    user: demoUser(p.userId),
    jenisSurat: demoJenis(p.jenisSuratId),
    surat: demoSurat.find((s) => s.permohonanId === p.id) ?? null,
  };
}
function demoSuratWith(s: Surat): Surat {
  const p = demoPermohonan.find((x) => x.id === s.permohonanId);
  return {
    ...s,
    permohonan: p ? demoPermohonanWith(p) : undefined,
    createdBy: demoUser(s.createdById),
    approvedBy: s.approvedById ? demoUser(s.approvedById) ?? null : null,
    arsip: demoArsip.find((a) => a.suratId === s.id) ?? null,
  };
}
function demoArsipWith(a: ArsipSurat): ArsipSurat {
  const s = demoSurat.find((x) => x.id === a.suratId);
  return {
    ...a,
    diarsipkanolehUser: demoUser(a.diarsipkanoleh),
    surat: s ? demoSuratWith(s) : undefined,
  };
}

// ─── USER ───────────────────────────────────────────────────────────────────

export async function findUserByLogin(login: string): Promise<User | null> {
  const m = getMode();
  if (m === "prisma") {
    const u = await prisma.user.findFirst({
      where: { OR: [{ username: login }, { email: login }] },
    });
    return u ? plain(u) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("User")
        .select("*")
        .or(`username.eq.${login},email.eq.${login}`)
        .maybeSingle();
      if (error) throw error;
      return (data as User | null) ?? null;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return (
    demoUsers.find((u) => u.username === login || u.email === login) ?? null
  );
}

export async function findUserById(id: string): Promise<User | null> {
  const m = getMode();
  if (m === "prisma") {
    const u = await prisma.user.findUnique({ where: { id } });
    return u ? plain(u) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("User")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as User | null) ?? null;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return demoUsers.find((u) => u.id === id) ?? null;
}

// ─── JENIS SURAT ────────────────────────────────────────────────────────────

export async function listJenisSurat(): Promise<JenisSurat[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(await prisma.jenisSurat.findMany({ orderBy: { kodeSurat: "asc" } }));
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("JenisSurat")
        .select("*")
        .order("kodeSurat", { ascending: true });
      if (error) throw error;
      return (data ?? []) as JenisSurat[];
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return [...demoJenisSurat].sort((a, b) =>
    a.kodeSurat.localeCompare(b.kodeSurat)
  );
}

export async function findJenisSurat(id: string): Promise<JenisSurat | null> {
  const m = getMode();
  if (m === "prisma") {
    const j = await prisma.jenisSurat.findUnique({ where: { id } });
    return j ? plain(j) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("JenisSurat")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as JenisSurat | null) ?? null;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return demoJenisSurat.find((j) => j.id === id) ?? null;
}

// ─── PERMOHONAN ─────────────────────────────────────────────────────────────

const PERMOHONAN_INCLUDE = {
  user: true,
  jenisSurat: true,
  surat: true,
} as const;

export async function listPermohonanByUser(
  userId: string
): Promise<Permohonan[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(
      await prisma.permohonan.findMany({
        where: { userId },
        include: PERMOHONAN_INCLUDE,
        orderBy: { createdAt: "desc" },
      })
    );
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Permohonan")
        .select("*")
        .eq("userId", userId)
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return await sbPermohonanWithRelations((data ?? []) as Permohonan[]);
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return demoPermohonan
    .filter((p) => p.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(demoPermohonanWith);
}

export async function listAllPermohonan(): Promise<Permohonan[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(
      await prisma.permohonan.findMany({
        include: PERMOHONAN_INCLUDE,
        orderBy: { createdAt: "desc" },
      })
    );
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Permohonan")
        .select("*")
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return await sbPermohonanWithRelations((data ?? []) as Permohonan[]);
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return [...demoPermohonan]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(demoPermohonanWith);
}

export async function findPermohonan(id: string): Promise<Permohonan | null> {
  const m = getMode();
  if (m === "prisma") {
    const p = await prisma.permohonan.findUnique({
      where: { id },
      include: PERMOHONAN_INCLUDE,
    });
    return p ? plain(p) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Permohonan")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const [withRel] = await sbPermohonanWithRelations([data as Permohonan]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const p = demoPermohonan.find((x) => x.id === id);
  return p ? demoPermohonanWith(p) : null;
}

export async function createPermohonan(data: {
  userId: string;
  jenisSuratId: string;
  perihal: string;
  keteranganKeperluan: string;
  filePersyaratan: string | null;
}): Promise<Permohonan> {
  const m = getMode();
  if (m === "prisma") {
    const p = await prisma.permohonan.create({
      data: { ...data, status: "MENUNGGU_VERIFIKASI" },
      include: PERMOHONAN_INCLUDE,
    });
    return plain(p);
  }
  if (m === "supabase") {
    try {
      const row = {
        id: newId(),
        ...data,
        status: "MENUNGGU_VERIFIKASI",
        catatanPenolakan: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      const { data: inserted, error } = await getSupabaseAdmin()
        .from("Permohonan")
        .insert(row)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbPermohonanWithRelations([inserted as Permohonan]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const row: Permohonan = {
    id: demoId("p"),
    ...data,
    status: "MENUNGGU_VERIFIKASI",
    catatanPenolakan: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  demoPermohonan.unshift(row);
  return demoPermohonanWith(row);
}

export async function updatePermohonan(
  id: string,
  data: Partial<{
    jenisSuratId: string;
    perihal: string;
    keteranganKeperluan: string;
    filePersyaratan: string | null;
    status: Permohonan["status"];
    catatanPenolakan: string | null;
  }>
): Promise<Permohonan> {
  const m = getMode();
  if (m === "prisma") {
    const p = await prisma.permohonan.update({
      where: { id },
      data,
      include: PERMOHONAN_INCLUDE,
    });
    return plain(p);
  }
  if (m === "supabase") {
    try {
      const { data: updated, error } = await getSupabaseAdmin()
        .from("Permohonan")
        .update({ ...data, updatedAt: nowIso() })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbPermohonanWithRelations([updated as Permohonan]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const p = demoPermohonan.find((x) => x.id === id);
  if (!p) throw new Error("Permohonan tidak ditemukan.");
  Object.assign(p, data, { updatedAt: nowIso() });
  return demoPermohonanWith(p);
}

export async function deletePermohonan(id: string): Promise<void> {
  const m = getMode();
  if (m === "prisma") {
    await prisma.permohonan.delete({ where: { id } });
    return;
  }
  if (m === "supabase") {
    try {
      const { error } = await getSupabaseAdmin()
        .from("Permohonan")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const i = demoPermohonan.findIndex((x) => x.id === id);
  if (i >= 0) demoPermohonan.splice(i, 1);
}

// ─── SURAT ──────────────────────────────────────────────────────────────────

const SURAT_INCLUDE = {
  permohonan: { include: { user: true, jenisSurat: true } },
  createdBy: true,
  approvedBy: true,
  arsip: true,
} as const;

export async function findSuratByPermohonan(
  permohonanId: string
): Promise<Surat | null> {
  const m = getMode();
  if (m === "prisma") {
    const s = await prisma.surat.findUnique({
      where: { permohonanId },
      include: SURAT_INCLUDE,
    });
    return s ? plain(s) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Surat")
        .select("*")
        .eq("permohonanId", permohonanId)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const [withRel] = await sbSuratWithRelations([data as Surat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const s = demoSurat.find((x) => x.permohonanId === permohonanId);
  return s ? demoSuratWith(s) : null;
}

export async function listSuratByStatus(
  status: StatusPersetujuan
): Promise<Surat[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(
      await prisma.surat.findMany({
        where: { statusPersetujuan: status },
        include: SURAT_INCLUDE,
        orderBy: { createdAt: "desc" },
      })
    );
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Surat")
        .select("*")
        .eq("statusPersetujuan", status)
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return await sbSuratWithRelations((data ?? []) as Surat[]);
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return demoSurat
    .filter((s) => s.statusPersetujuan === status)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(demoSuratWith);
}

export async function listAllSurat(): Promise<Surat[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(
      await prisma.surat.findMany({
        include: SURAT_INCLUDE,
        orderBy: { createdAt: "desc" },
      })
    );
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("Surat")
        .select("*")
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return await sbSuratWithRelations((data ?? []) as Surat[]);
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return [...demoSurat]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(demoSuratWith);
}

export async function createSurat(data: {
  permohonanId: string;
  isiSurat: string;
  createdById: string;
}): Promise<Surat> {
  const m = getMode();
  if (m === "prisma") {
    const s = await prisma.surat.create({
      data: { ...data, statusPersetujuan: "DRAFT" },
      include: SURAT_INCLUDE,
    });
    return plain(s);
  }
  if (m === "supabase") {
    try {
      const row = {
        id: newId(),
        ...data,
        nomorUrut: null,
        nomorSurat: null,
        statusPersetujuan: "DRAFT",
        catatanRevisi: null,
        fileSalinanDigital: null,
        tanggalDisetujui: null,
        approvedById: null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      const { data: inserted, error } = await getSupabaseAdmin()
        .from("Surat")
        .insert(row)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbSuratWithRelations([inserted as Surat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const row: Surat = {
    id: demoId("s"),
    ...data,
    nomorUrut: null,
    nomorSurat: null,
    statusPersetujuan: "DRAFT",
    catatanRevisi: null,
    fileSalinanDigital: null,
    tanggalDisetujui: null,
    approvedById: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  demoSurat.unshift(row);
  return demoSuratWith(row);
}

export async function updateSurat(
  id: string,
  data: Partial<{
    isiSurat: string;
    statusPersetujuan: StatusPersetujuan;
    catatanRevisi: string | null;
    fileSalinanDigital: string | null;
  }>
): Promise<Surat> {
  const m = getMode();
  if (m === "prisma") {
    const s = await prisma.surat.update({
      where: { id },
      data,
      include: SURAT_INCLUDE,
    });
    return plain(s);
  }
  if (m === "supabase") {
    try {
      const { data: updated, error } = await getSupabaseAdmin()
        .from("Surat")
        .update({ ...data, updatedAt: nowIso() })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbSuratWithRelations([updated as Surat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const s = demoSurat.find((x) => x.id === id);
  if (!s) throw new Error("Surat tidak ditemukan.");
  Object.assign(s, data, { updatedAt: nowIso() });
  return demoSuratWith(s);
}

export async function deleteSurat(id: string): Promise<void> {
  const m = getMode();
  if (m === "prisma") {
    await prisma.surat.delete({ where: { id } });
    return;
  }
  if (m === "supabase") {
    try {
      const { error } = await getSupabaseAdmin()
        .from("Surat")
        .delete()
        .eq("id", id);
      if (error) throw error;
      return;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const i = demoSurat.findIndex((x) => x.id === id);
  if (i >= 0) demoSurat.splice(i, 1);
}

/**
 * Persetujuan Kepsek (transaksional):
 *  1. Hitung nomor urut terakhir tahun berjalan → +1
 *  2. Format nomor surat resmi {001}/{kodeSurat}/SD-KRP/{ROMawi}/{TAHUN}
 *  3. Surat → DISETUJUI (+ tanggalDisetujui, approvedById)
 *  4. Permohonan → SELESAI
 */
export async function approveSurat(
  suratId: string,
  kepsekId: string
): Promise<Surat> {
  const m = getMode();
  const tanggal = new Date();
  const { awal, akhir } = rentangTahun(tanggal);

  if (m === "prisma") {
    return plain(
      await prisma.$transaction(async (tx) => {
        const surat = await tx.surat.findUnique({
          where: { id: suratId },
          include: { permohonan: { include: { jenisSurat: true } } },
        });
        if (!surat) throw new Error("Surat tidak ditemukan.");
        if (surat.statusPersetujuan !== "MENUNGGU_KEPSEK") {
          throw new Error("Surat tidak sedang menunggu persetujuan Kepsek.");
        }
        const terakhir = await tx.surat.findFirst({
          where: {
            tanggalDisetujui: { gte: awal, lte: akhir },
            nomorUrut: { not: null },
          },
          orderBy: { nomorUrut: "desc" },
        });
        const nomorUrut = (terakhir?.nomorUrut ?? 0) + 1;
        const nomorSurat = formatNomorSurat(
          nomorUrut,
          surat.permohonan.jenisSurat.kodeSurat,
          tanggal
        );
        const updated = await tx.surat.update({
          where: { id: suratId },
          data: {
            nomorUrut,
            nomorSurat,
            statusPersetujuan: "DISETUJUI",
            catatanRevisi: null,
            tanggalDisetujui: tanggal,
            approvedById: kepsekId,
          },
          include: SURAT_INCLUDE,
        });
        await tx.permohonan.update({
          where: { id: surat.permohonanId },
          data: { status: "SELESAI" },
        });
        return updated;
      })
    );
  }

  if (m === "supabase") {
    try {
      const sb = getSupabaseAdmin();
      const { data: suratRow, error: e1 } = await sb
        .from("Surat")
        .select("*")
        .eq("id", suratId)
        .single();
      if (e1) throw e1;
      const surat = suratRow as Surat;
      if (surat.statusPersetujuan !== "MENUNGGU_KEPSEK") {
        throw new Error("Surat tidak sedang menunggu persetujuan Kepsek.");
      }
      const { data: permRow, error: e2 } = await sb
        .from("Permohonan")
        .select("*")
        .eq("id", surat.permohonanId)
        .single();
      if (e2) throw e2;
      const { data: jenisRow, error: e3 } = await sb
        .from("JenisSurat")
        .select("*")
        .eq("id", (permRow as Permohonan).jenisSuratId)
        .single();
      if (e3) throw e3;
      const { data: semua, error: e4 } = await sb
        .from("Surat")
        .select("*")
        .not("tanggalDisetujui", "is", null)
        .gte("tanggalDisetujui", awal.toISOString())
        .lte("tanggalDisetujui", akhir.toISOString());
      if (e4) throw e4;
      const maxUrut = Math.max(
        0,
        ...((semua ?? []) as Surat[]).map((s) => s.nomorUrut ?? 0)
      );
      const nomorUrut = maxUrut + 1;
      const nomorSurat = formatNomorSurat(
        nomorUrut,
        (jenisRow as JenisSurat).kodeSurat,
        tanggal
      );
      const { data: updated, error: e5 } = await sb
        .from("Surat")
        .update({
          nomorUrut,
          nomorSurat,
          statusPersetujuan: "DISETUJUI",
          catatanRevisi: null,
          tanggalDisetujui: tanggal.toISOString(),
          approvedById: kepsekId,
          updatedAt: nowIso(),
        })
        .eq("id", suratId)
        .select("*")
        .single();
      if (e5) throw e5;
      const { error: e6 } = await sb
        .from("Permohonan")
        .update({ status: "SELESAI", updatedAt: nowIso() })
        .eq("id", surat.permohonanId);
      if (e6) throw e6;
      const [withRel] = await sbSuratWithRelations([updated as Surat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }

  const s = demoSurat.find((x) => x.id === suratId);
  if (!s) throw new Error("Surat tidak ditemukan.");
  if (s.statusPersetujuan !== "MENUNGGU_KEPSEK") {
    throw new Error("Surat tidak sedang menunggu persetujuan Kepsek.");
  }
  const p = demoPermohonan.find((x) => x.id === s.permohonanId);
  const jenis = p ? demoJenis(p.jenisSuratId) : undefined;
  const maxUrut = Math.max(
    0,
    ...demoSurat
      .filter(
        (x) =>
          x.tanggalDisetujui &&
          new Date(x.tanggalDisetujui) >= awal &&
          new Date(x.tanggalDisetujui) <= akhir
      )
      .map((x) => x.nomorUrut ?? 0)
  );
  const nomorUrut = maxUrut + 1;
  s.nomorUrut = nomorUrut;
  s.nomorSurat = formatNomorSurat(nomorUrut, jenis?.kodeSurat ?? "—", tanggal);
  s.statusPersetujuan = "DISETUJUI";
  s.catatanRevisi = null;
  s.tanggalDisetujui = tanggal.toISOString();
  s.approvedById = kepsekId;
  s.updatedAt = nowIso();
  if (p) {
    p.status = "SELESAI";
    p.updatedAt = nowIso();
  }
  return demoSuratWith(s);
}

export async function reviseSurat(
  suratId: string,
  catatanRevisi: string
): Promise<Surat> {
  return updateSurat(suratId, {
    statusPersetujuan: "REVISI",
    catatanRevisi,
  });
}

// ─── ARSIP ──────────────────────────────────────────────────────────────────

export async function listArsip(search?: string): Promise<ArsipSurat[]> {
  const m = getMode();
  let rows: ArsipSurat[];
  if (m === "prisma") {
    rows = plain(
      await prisma.arsipSurat.findMany({
        include: {
          surat: {
            include: {
              permohonan: { include: { user: true, jenisSurat: true } },
            },
          },
          diarsipkanolehUser: true,
        },
        orderBy: { tanggalArsip: "desc" },
      })
    );
  } else if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("ArsipSurat")
        .select("*")
        .order("tanggalArsip", { ascending: false });
      if (error) throw error;
      rows = await sbArsipWithRelations((data ?? []) as ArsipSurat[]);
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
      rows = demoArsip.map(demoArsipWith);
    }
  } else {
    rows = demoArsip.map(demoArsipWith);
  }
  const q = (search ?? "").trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((a) => {
    const hay = [
      a.kataKunci,
      a.surat?.nomorSurat ?? "",
      a.surat?.permohonan?.user?.namaLengkap ?? "",
      a.surat?.permohonan?.jenisSurat?.namaJenis ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

export async function findArsip(id: string): Promise<ArsipSurat | null> {
  const m = getMode();
  if (m === "prisma") {
    const a = await prisma.arsipSurat.findUnique({
      where: { id },
      include: {
        surat: {
          include: {
            permohonan: { include: { user: true, jenisSurat: true } },
          },
        },
        diarsipkanolehUser: true,
      },
    });
    return a ? plain(a) : null;
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("ArsipSurat")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      const [withRel] = await sbArsipWithRelations([data as ArsipSurat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const a = demoArsip.find((x) => x.id === id);
  return a ? demoArsipWith(a) : null;
}

export async function createArsip(data: {
  suratId: string;
  kataKunci: string;
  fileScanArsip: string;
  diarsipkanoleh: string;
}): Promise<ArsipSurat> {
  const m = getMode();
  if (m === "prisma") {
    const a = await prisma.arsipSurat.create({
      data,
      include: {
        surat: {
          include: {
            permohonan: { include: { user: true, jenisSurat: true } },
          },
        },
        diarsipkanolehUser: true,
      },
    });
    return plain(a);
  }
  if (m === "supabase") {
    try {
      const row = { id: newId(), ...data, tanggalArsip: nowIso() };
      const { data: inserted, error } = await getSupabaseAdmin()
        .from("ArsipSurat")
        .insert(row)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbArsipWithRelations([inserted as ArsipSurat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const row: ArsipSurat = {
    id: demoId("a"),
    ...data,
    tanggalArsip: nowIso(),
  };
  demoArsip.unshift(row);
  return demoArsipWith(row);
}

export async function updateArsipKataKunci(
  id: string,
  kataKunci: string
): Promise<ArsipSurat> {
  const m = getMode();
  if (m === "prisma") {
    const a = await prisma.arsipSurat.update({
      where: { id },
      data: { kataKunci },
      include: {
        surat: {
          include: {
            permohonan: { include: { user: true, jenisSurat: true } },
          },
        },
        diarsipkanolehUser: true,
      },
    });
    return plain(a);
  }
  if (m === "supabase") {
    try {
      const { data: updated, error } = await getSupabaseAdmin()
        .from("ArsipSurat")
        .update({ kataKunci })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      const [withRel] = await sbArsipWithRelations([updated as ArsipSurat]);
      return withRel;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const a = demoArsip.find((x) => x.id === id);
  if (!a) throw new Error("Arsip tidak ditemukan.");
  a.kataKunci = kataKunci;
  return demoArsipWith(a);
}

/** Surat DISETUJUI yang belum diarsipkan (untuk halaman arsip TU) */
export async function listSuratDisetujuiTanpaArsip(): Promise<Surat[]> {
  const all = await listSuratByStatus("DISETUJUI");
  return all.filter((s) => !s.arsip);
}

// ─── BACKUP ─────────────────────────────────────────────────────────────────

export async function createRiwayatBackup(data: {
  namaFileBackup: string;
  ukuranFile: number;
  status: "BERHASIL" | "GAGAL";
  dibuatoleh: string;
}): Promise<RiwayatBackup> {
  const m = getMode();
  if (m === "prisma") {
    const r = await prisma.riwayatBackup.create({
      data,
      include: { dibuatolehUser: true },
    });
    return plain(r);
  }
  if (m === "supabase") {
    try {
      const row = { id: newId(), ...data, createdAt: nowIso() };
      const { data: inserted, error } = await getSupabaseAdmin()
        .from("RiwayatBackup")
        .insert(row)
        .select("*")
        .single();
      if (error) throw error;
      const users = await sbMap<User>("User", [(inserted as RiwayatBackup).dibuatoleh]);
      return {
        ...(inserted as RiwayatBackup),
        dibuatolehUser: users.get((inserted as RiwayatBackup).dibuatoleh),
      };
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  const row: RiwayatBackup = {
    id: demoId("b"),
    ...data,
    createdAt: nowIso(),
  };
  demoRiwayatBackup.unshift(row);
  return { ...row, dibuatolehUser: demoUser(row.dibuatoleh) };
}

export async function listRiwayatBackup(): Promise<RiwayatBackup[]> {
  const m = getMode();
  if (m === "prisma") {
    return plain(
      await prisma.riwayatBackup.findMany({
        include: { dibuatolehUser: true },
        orderBy: { createdAt: "desc" },
      })
    );
  }
  if (m === "supabase") {
    try {
      const { data, error } = await getSupabaseAdmin()
        .from("RiwayatBackup")
        .select("*")
        .order("createdAt", { ascending: false });
      if (error) throw error;
      const rows = (data ?? []) as RiwayatBackup[];
      const users = await sbMap<User>("User", rows.map((r) => r.dibuatoleh));
      return rows.map((r) => ({ ...r, dibuatolehUser: users.get(r.dibuatoleh) }));
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return demoRiwayatBackup.map((r) => ({
    ...r,
    dibuatolehUser: demoUser(r.dibuatoleh),
  }));
}

/** Ekspor seluruh data tabel untuk backup .json */
export async function exportAllData(): Promise<Record<string, unknown>> {
  const m = getMode();
  if (m === "prisma") {
    const [users, jenisSurat, permohonan, surat, arsipSurat, riwayatBackup] =
      await Promise.all([
        prisma.user.findMany(),
        prisma.jenisSurat.findMany(),
        prisma.permohonan.findMany(),
        prisma.surat.findMany(),
        prisma.arsipSurat.findMany(),
        prisma.riwayatBackup.findMany(),
      ]);
    return plain({
      dieksporPada: nowIso(),
      users: users.map((u) => ({ ...u, password: "[disembunyikan]" })),
      jenisSurat,
      permohonan,
      surat,
      arsipSurat,
      riwayatBackup,
    });
  }
  if (m === "supabase") {
    try {
      const sb = getSupabaseAdmin();
      const tables = ["User", "JenisSurat", "Permohonan", "Surat", "ArsipSurat", "RiwayatBackup"];
      const out: Record<string, unknown> = { dieksporPada: nowIso() };
      for (const t of tables) {
        const { data, error } = await sb.from(t).select("*");
        if (error) throw error;
        out[t] =
          t === "User"
            ? (data ?? []).map((u: Record<string, unknown>) => ({
                ...u,
                password: "[disembunyikan]",
              }))
            : data ?? [];
      }
      return out;
    } catch (e) {
      if (!bolehFallbackDemo()) throw e;
    }
  }
  return {
    dieksporPada: nowIso(),
    users: demoUsers.map((u) => ({ ...u, password: "[disembunyikan]" })),
    jenisSurat: demoJenisSurat,
    permohonan: demoPermohonan,
    surat: demoSurat,
    arsipSurat: demoArsip,
    riwayatBackup: demoRiwayatBackup,
  };
}
