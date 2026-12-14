import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createSessionToken, sessionCookieHeader } from "@/lib/auth";
import { findUserByLogin } from "@/lib/db";
import { gagal } from "@/lib/api";
import { stripPassword, toSessionUser } from "@/lib/types";

/**
 * POST /api/auth/login
 * Body: { login: string (username/email), password: string }
 * Berhasil → set cookie sesi httpOnly + return user (tanpa password).
 */
export async function POST(req: Request) {
  let body: { login?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return gagal("Format permintaan tidak valid.");
  }

  const login = (body.login ?? "").trim();
  const password = body.password ?? "";
  if (!login || !password) {
    return gagal("Username/email dan password wajib diisi.");
  }

  const user = await findUserByLogin(login);
  if (!user) {
    return gagal("Username/email tidak ditemukan.", 401);
  }

  const cocok = bcrypt.compareSync(password, user.password);
  if (!cocok) {
    return gagal("Password salah. Silakan coba lagi.", 401);
  }

  const token = await createSessionToken(toSessionUser(user));
  const res = NextResponse.json({
    user: stripPassword(user),
    redirect:
      user.role === "PEMOHON"
        ? "/pemohon"
        : user.role === "TU"
          ? "/tu"
          : "/kepsek",
  });
  res.headers.set("Set-Cookie", sessionCookieHeader(token));
  return res;
}
