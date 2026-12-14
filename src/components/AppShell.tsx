"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Role } from "@/lib/types";

/** Ikon stroke (gaya referensi) */
export function Ikon({ nama, size = 19 }: { nama: string; size?: number }) {
  const p: Record<string, ReactNode> = {
    beranda: (
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
    ),
    dokumen: (
      <>
        <path d="M6 3h8l4 4v14H6V3Z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </>
    ),
    tambah: <path d="M12 5v14M5 12h14" />,
    kotak: (
      <>
        <path d="M3 7h18v13H3V7Z" />
        <path d="M3 7l2-3h14l2 3M12 7v13" />
      </>
    ),
    arsip: (
      <>
        <path d="M3 5h18v4H3V5Z" />
        <path d="M5 9v11h14V9M10 13h4" />
      </>
    ),
    unduh: <path d="M12 4v11m0 0 4-4m-4 4-4-4M4 19h16" />,
    centang: <path d="m5 13 4 4L19 7" />,
    pensil: <path d="M4 20h4L20 8l-4-4L4 16v4ZM14 6l4 4" />,
    mata: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    cari: (
      <>
        <circle cx="11" cy="11" r="6" />
        <path d="m20 20-4.5-4.5" />
      </>
    ),
    keluar: <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    matahari: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </>
    ),
    bulan: <path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z" />,
    jam: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    folder: (
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    ),
    db: (
      <>
        <ellipse cx="12" cy="6" rx="8" ry="3" />
        <path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
      </>
    ),
  };
  return (
    <svg
      className="ic"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {p[nama] ?? p.dokumen}
    </svg>
  );
}

interface NavItem {
  href: string;
  label: string;
  ikon: string;
}

const NAV: Record<Role, NavItem[]> = {
  PEMOHON: [
    { href: "/pemohon", label: "Dashboard", ikon: "beranda" },
    { href: "/pemohon/ajukan", label: "Ajukan Surat", ikon: "tambah" },
    { href: "/pemohon/kelola", label: "Kelola Permohonan", ikon: "dokumen" },
    { href: "/pemohon/salinan", label: "Salinan Surat", ikon: "folder" },
  ],
  TU: [
    { href: "/tu", label: "Dashboard", ikon: "beranda" },
    { href: "/tu/permohonan", label: "Permohonan Masuk", ikon: "dokumen" },
    { href: "/tu/konsep", label: "Konsep Surat", ikon: "pensil" },
    { href: "/tu/arsip", label: "Arsip Surat", ikon: "arsip" },
    { href: "/tu/backup", label: "Backup Data", ikon: "db" },
  ],
  KEPSEK: [
    { href: "/kepsek", label: "Dashboard", ikon: "beranda" },
    { href: "/kepsek/persetujuan", label: "Pemeriksaan Surat", ikon: "centang" },
    { href: "/kepsek/arsip", label: "Arsip Surat", ikon: "cari" },
  ],
};

const NAMA_SEKOLAH =
  process.env.NEXT_PUBLIC_SCHOOL_NAME || "SD KARITAS PURWOKERTO";
const ALAMAT_SEKOLAH =
  process.env.NEXT_PUBLIC_SCHOOL_ADDRESS ||
  "H6HW+GRF, Jl. Kom. Suprapto, Mangunjaya, Purwokerto Lor, Kec. Purwokerto Tim., Kabupaten Banyumas, Jawa Tengah 53114";

const JUDUL: Record<string, string> = {
  "/pemohon": "Dashboard",
  "/pemohon/ajukan": "Ajukan Surat",
  "/pemohon/kelola": "Kelola Permohonan",
  "/pemohon/salinan": "Salinan Surat",
  "/tu": "Dashboard",
  "/tu/permohonan": "Permohonan Masuk",
  "/tu/konsep": "Konsep Surat",
  "/tu/arsip": "Arsip Surat",
  "/tu/backup": "Backup Data",
  "/kepsek": "Dashboard",
  "/kepsek/persetujuan": "Pemeriksaan Surat",
  "/kepsek/arsip": "Arsip Surat",
};

const LABEL_ROLE: Record<Role, { badge: string; peran: string; inisial: string }> = {
  PEMOHON: { badge: "Pemohon", peran: "Pemohon", inisial: "PM" },
  TU: { badge: "Pengelola", peran: "Tata Usaha", inisial: "TU" },
  KEPSEK: { badge: "Pemeriksa", peran: "Kepala Sekolah", inisial: "KS" },
};

function tanggalPanjang(): string {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ThemeToggle() {
  function toggle() {
    const el = document.documentElement;
    const gelap = el.classList.toggle("dark");
    try {
      localStorage.setItem("si-surat-theme", gelap ? "dark" : "light");
    } catch {
      /* abaikan */
    }
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Ganti tema gelap/terang"
      title="Ganti tema"
      className="menu-btn"
    >
      <span className="hidden dark:block">
        <Ikon nama="matahari" />
      </span>
      <span className="block dark:hidden">
        <Ikon nama="bulan" />
      </span>
    </button>
  );
}

/**
 * Shell aplikasi mengikuti design referensi:
 * sidebar merah-gradasi (item aktif emas), topbar putih bergaris emas,
 * judul halaman merah + tanggal, dan footer merah.
 */
export default function AppShell({
  role,
  nama,
  username,
  children,
}: {
  role: Role;
  nama: string;
  username: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [tutup, setTutup] = useState(false); // desktop collapse
  const [buka, setBuka] = useState(false); // mobile drawer
  const [keluar, setKeluar] = useState(false);
  const nav = NAV[role];
  const info = LABEL_ROLE[role];
  const judul = JUDUL[pathname] ?? "SI-SURAT";

  async function logout() {
    setKeluar(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  const sidebar = (
    <>
      <div className="brand-box">
        <span className="brand-logo">
          <img src="/logo-karitas.png" alt="Logo SD Karitas Purwokerto" />
        </span>
        <div className="min-w-0">
          <b>SI-SURAT</b>
          <span>Sistem Pengelolaan Surat</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto">
        {nav.map((item) => {
          const aktif =
            item.href === "/pemohon" || item.href === "/tu" || item.href === "/kepsek"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={null}
              unstable_dynamicOnHover
              onClick={() => setBuka(false)}
              className={`nav-item ${aktif ? "nav-on" : ""}`}
            >
              <Ikon nama={item.ikon} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={logout}
        disabled={keluar}
        className="nav-item keluar-btn mt-auto w-full"
      >
        <Ikon nama="keluar" />
        {keluar ? "Keluar…" : "Keluar"}
      </button>
    </>
  );

  const footer = (
    <footer className="foot">
      <div className="foot-brand">
        <span className="foot-logo">
            <img src="/logo-karitas.png" alt="Logo SD Karitas Purwokerto" />
          </span>
        <div>
          <b>{NAMA_SEKOLAH}</b>
          <span>Sistem Pengelolaan &amp; Pengarsipan Surat · Bagian Tata Usaha</span>
        </div>
      </div>
      <div className="foot-info">
        <span>{ALAMAT_SEKOLAH}</span>
        <span>Penomoran otomatis · Arsip digital · Backup data</span>
      </div>
      <div className="foot-copy">
        © {new Date().getFullYear()} {NAMA_SEKOLAH}. Seluruh hak dilindungi.
      </div>
    </footer>
  );

  return (
    <div className={`app-shell ${tutup ? "tutup" : ""}`}>
      {/* Sidebar desktop */}
      <aside className="side">{sidebar}</aside>

      {/* Drawer mobile + tirai */}
      {buka ? (
        <>
          <div className="tirai" onClick={() => setBuka(false)} />
          <aside className="side side-mobile">{sidebar}</aside>
        </>
      ) : null}

      <div className="kolom">
        <header className="top">
          <div className="flex min-w-0 items-center gap-3.5">
            <button
              type="button"
              className="menu-btn lg:hidden"
              aria-label="Buka menu"
              onClick={() => setBuka(true)}
            >
              <Ikon nama="menu" size={20} />
            </button>
            <button
              type="button"
              className="menu-btn hidden lg:grid"
              aria-label="Ciutkan menu"
              title="Ciutkan menu"
              onClick={() => setTutup((v) => !v)}
            >
              <Ikon nama="menu" size={20} />
            </button>
            <div className="min-w-0">
              <h1>{judul}</h1>
              <small>{tanggalPanjang()}</small>
            </div>
          </div>

          <div className="user-box">
            <span className="badge-role">{info.badge}</span>
            <ThemeToggle />
            <div className="pr">
              <b>{nama}</b>
              <small>{info.peran}</small>
            </div>
            <div className="av" title={username}>
              {info.inisial}
            </div>
          </div>
        </header>

        <main className="view-muncul" key={pathname}>
          {children}
        </main>

        {footer}
      </div>
    </div>
  );
}
