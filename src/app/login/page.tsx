"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useToast } from "@/components/Toast";
import { Ikon } from "@/components/AppShell";

function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const { tambah } = useToast();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [proses, setProses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (proses) return;
    setError(null);

    if (!login.trim() || !password) {
      setError("Username/email dan password wajib diisi.");
      return;
    }

    setProses(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: login.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login gagal. Silakan coba lagi.");
        return;
      }
      tambah(`Selamat datang, ${data.user.namaLengkap}!`, "sukses");
      const next = params.get("next");
      router.push(next && next.startsWith("/") ? next : data.redirect);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setProses(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white shadow-lg shadow-brand-600/30">
            S
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-slate-100">
            SI-SURAT
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Sistem Informasi Pengelolaan &amp; Pengarsipan Surat Sekolah
          </p>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Masuk ke akun Anda
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Gunakan username atau email sekolah.
          </p>

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="login" className="label">
                Username / Email
              </label>
              <input
                id="login"
                className="input"
                autoComplete="username"
                placeholder="mis. pemohon"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                disabled={proses}
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="input"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={proses}
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
              >
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={proses}
              className="btn-primary w-full disabled:opacity-70"
            >
              {proses ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Memverifikasi…
                </>
              ) : (
                <>
                  <Ikon nama="keluar" size={16} />
                  Masuk
                </>
              )}
            </button>
          </form>
        </div>

        {/* Akun demo */}
        <div className="card mt-4 p-4 text-xs text-slate-600 dark:text-slate-400">
          <p className="mb-2 font-semibold text-slate-700 dark:text-slate-300">
            Akun demo (password: <span className="font-mono">password123</span>)
          </p>
          <ul className="space-y-1 font-mono">
            <li>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">
                pemohon
              </span>{" "}
              → Budi Santoso (PEMOHON)
            </li>
            <li>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">
                tu
              </span>{" "}
              → Siti Rahayu (Tata Usaha)
            </li>
            <li>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 dark:bg-slate-800">
                kepsek
              </span>{" "}
              → Dr. H. Ahmad Fauzi (Kepala Sekolah)
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function HalamanLogin() {
  return (
    <Suspense>
      <FormLogin />
    </Suspense>
  );
}
