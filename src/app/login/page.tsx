"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useToast } from "@/components/Toast";
import { Ikon } from "@/components/AppShell";

const NAMA_SEKOLAH =
  process.env.NEXT_PUBLIC_SCHOOL_NAME || "SD KARITAS PURWOKERTO";

const AKUN: { nilai: string; label: string; username: string; peran: string }[] = [
  { nilai: "pemohon", label: "Pemohon", username: "pemohon", peran: "Budi Santoso" },
  { nilai: "tu", label: "Tata Usaha", username: "tu", peran: "Siti Rahayu" },
  { nilai: "kepsek", label: "Kepala Sekolah", username: "kepsek", peran: "Dr. H. Ahmad Fauzi" },
];

function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const { tambah } = useToast();
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [peran, setPeran] = useState("pemohon");
  const [proses, setProses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pilihPeran(nilai: string) {
    setPeran(nilai);
    const akun = AKUN.find((a) => a.nilai === nilai);
    if (akun) setLogin(akun.username);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (proses) return;
    setError(null);

    if (!login.trim() || !password) {
      setError("Nama pengguna dan kata sandi wajib diisi.");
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
    <div className="login-page">
      {/* Panel visual kiri */}
      <section className="login-visual">
        <div className="login-brand">
          <span className="login-logo">
            <img src="/logo-karitas.png" alt="Logo SD Karitas Purwokerto" />
          </span>
          <div>
            <b>{NAMA_SEKOLAH}</b>
            <span>Sistem Pengelolaan Surat</span>
          </div>
        </div>
        <div className="login-copy">
          <span className="eyebrow">LAYANAN ADMINISTRASI SEKOLAH</span>
          <h2>Pengelolaan surat yang lebih tertata dan mudah ditelusuri.</h2>
          <p>
            Satu sistem untuk mengajukan, memverifikasi, menyetujui,
            mengarsipkan, dan mengakses surat sesuai peran pengguna.
          </p>
          <div className="login-info">
            <span>Surat Terintegrasi</span>
            <span>Arsip Digital</span>
            <span>Berbasis Peran</span>
          </div>
        </div>
      </section>

      {/* Form kanan */}
      <section className="login-form">
        <div className="login-box">
          <div className="welcome">SELAMAT DATANG</div>
          <h1>Masuk ke sistem</h1>
          <p className="login-sub">
            Gunakan akun yang telah diberikan untuk mengakses layanan sesuai
            peran Anda.
          </p>

          <form onSubmit={submit} noValidate>
            <div className="login-field">
              <label htmlFor="login">Nama pengguna</label>
              <div className="login-input-wrap">
                <span className="login-icon">
                  <Ikon nama="user" size={18} />
                </span>
                <input
                  id="login"
                  className="login-input"
                  autoComplete="username"
                  placeholder="Masukkan nama pengguna"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  disabled={proses}
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="password">Kata sandi</label>
              <div className="login-input-wrap">
                <span className="login-icon">
                  <svg
                    className="ic"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="10" width="14" height="11" rx="2" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                <input
                  id="password"
                  type="password"
                  className="login-input"
                  autoComplete="current-password"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={proses}
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="peran">Masuk sebagai</label>
              <select
                id="peran"
                className="login-select"
                value={peran}
                onChange={(e) => pilihPeran(e.target.value)}
                disabled={proses}
              >
                {AKUN.map((a) => (
                  <option key={a.nilai} value={a.nilai}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            {error ? (
              <p className="login-err" role="alert">
                {error}
              </p>
            ) : null}

            <div className="login-actions">
              <button type="submit" disabled={proses}>
                {proses ? (
                  <>
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Memverifikasi…
                  </>
                ) : (
                  "Masuk"
                )}
              </button>
            </div>
          </form>

          <div className="login-note">
            <svg
              className="ic"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8h.01M11 12h1v4h1" />
            </svg>
            <div>
              <b>Akun demo</b> — kata sandi <code>password123</code>:
              <ul>
                <li>
                  <code>pemohon</code> → Budi Santoso (Pemohon)
                </li>
                <li>
                  <code>tu</code> → Siti Rahayu (Tata Usaha)
                </li>
                <li>
                  <code>kepsek</code> → Dr. H. Ahmad Fauzi (Kepala Sekolah)
                </li>
              </ul>
            </div>
          </div>

          <div className="login-address">
            {NAMA_SEKOLAH} · Sistem Pengelolaan &amp; Pengarsipan Surat
          </div>
        </div>
      </section>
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
