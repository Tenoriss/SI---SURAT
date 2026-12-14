import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { Role, SessionUser } from "./types";

/**
 * Autentikasi sesi: JWT (HS256) disimpan di httpOnly cookie.
 * Password diverifikasi dengan bcrypt di API login.
 */

export const SESSION_COOKIE = "si-surat-session";
const SESSION_MAX_AGE = 60 * 60 * 8; // 8 jam

function secret(): Uint8Array {
  const s =
    process.env.JWT_SECRET ||
    "si-surat-dev-secret-ganti-di-produksi-minimal-32-karakter";
  return new TextEncoder().encode(s);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: user.id,
    username: user.username,
    namaLengkap: user.namaLengkap,
    email: user.email,
    role: user.role,
    nomorIdentitas: user.nomorIdentitas,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionUser | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !payload.role) return null;
    return {
      id: String(payload.sub),
      namaLengkap: String(payload.namaLengkap ?? ""),
      username: String(payload.username ?? ""),
      email: String(payload.email ?? ""),
      role: payload.role as Role,
      nomorIdentitas:
        (payload.nomorIdentitas as string | null | undefined) ?? null,
    };
  } catch {
    return null;
  }
}

/** Ambil user login dari cookie (untuk Server Component / API route) */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export function sessionCookieHeader(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE}${secure}`;
}

export function clearSessionCookieHeader(): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

/** Halaman utama per role */
export function roleHome(role: Role): string {
  switch (role) {
    case "PEMOHON":
      return "/pemohon";
    case "TU":
      return "/tu";
    case "KEPSEK":
      return "/kepsek";
  }
}

/** Cek apakah role boleh mengakses path tertentu */
export function roleBolehAkses(role: Role, pathname: string): boolean {
  if (pathname.startsWith("/pemohon")) return role === "PEMOHON";
  if (pathname.startsWith("/tu")) return role === "TU";
  if (pathname.startsWith("/kepsek")) return role === "KEPSEK";
  return true;
}
