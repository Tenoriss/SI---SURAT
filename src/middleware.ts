import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { roleBolehAkses, roleHome, SESSION_COOKIE } from "./lib/auth";
import type { Role } from "./lib/types";

/**
 * Middleware proteksi rute & role (Edge runtime).
 * - Belum login  → redirect ke /login
 * - Role salah   → redirect ke dashboard role-nya sendiri
 * - API tanpa sesi → 401 JSON
 */

function secret(): Uint8Array {
  const s =
    process.env.JWT_SECRET ||
    "si-surat-dev-secret-ganti-di-produksi-minimal-32-karakter";
  return new TextEncoder().encode(s);
}

async function sesiDariRequest(req: NextRequest): Promise<Role | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return (payload.role as Role) ?? null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = await sesiDariRequest(req);

  const isApi = pathname.startsWith("/api/");
  const isProtected =
    pathname.startsWith("/pemohon") ||
    pathname.startsWith("/tu") ||
    pathname.startsWith("/kepsek");

  // Route publik: halaman login & API autentikasi (login/logout)
  const isPublik =
    pathname === "/login" ||
    pathname === "/api/auth/login" ||
    pathname === "/api/auth/logout";
  if (isPublik) {
    return NextResponse.next();
  }

  if (!isProtected && !isApi) {
    return NextResponse.next();
  }

  if (!role) {
    if (isApi) {
      return NextResponse.json(
        { error: "Belum login. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }
    const login = new URL("/login", req.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  // Proteksi role untuk halaman dashboard
  if (isProtected && !roleBolehAkses(role, pathname)) {
    return NextResponse.redirect(new URL(roleHome(role), req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/pemohon/:path*", "/tu/:path*", "/kepsek/:path*", "/api/:path*"],
};
