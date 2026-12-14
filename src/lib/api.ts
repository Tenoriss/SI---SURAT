import { NextResponse } from "next/server";
import { getCurrentUser, SESSION_COOKIE, verifySessionToken } from "./auth";
import type { Role, SessionUser } from "./types";

/** Respons JSON sukses */
export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

/** Respons JSON error */
export function gagal(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

/**
 * Validasi sesi dari request API.
 * @returns user login, atau NextResponse error (401/403) yang harus
 *          segera di-return oleh handler.
 */
export async function requireAuth(
  req: Request,
  roles?: Role[]
): Promise<SessionUser | NextResponse> {
  const cookie = (req.headers.get("cookie") ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const token = cookie ? cookie.slice(SESSION_COOKIE.length + 1) : null;
  const user = await verifySessionToken(token);
  if (!user) {
    return gagal("Belum login. Silakan masuk terlebih dahulu.", 401);
  }
  if (roles && !roles.includes(user.role)) {
    return gagal("Anda tidak memiliki akses untuk aksi ini.", 403);
  }
  return user;
}

/** Ambil user login dari cookie request (tanpa cek role) */
export async function userDariRequest(req: Request): Promise<SessionUser | null> {
  const cookie = (req.headers.get("cookie") ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const token = cookie ? cookie.slice(SESSION_COOKIE.length + 1) : null;
  return verifySessionToken(token);
}

export { getCurrentUser };
