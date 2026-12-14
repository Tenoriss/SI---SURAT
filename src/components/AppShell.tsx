"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Role } from "@/lib/types";

/** Ikon SVG mini */
export function Ikon({ nama, size = 18 }: { nama: string; size?: number }) {
  const p: Record<string, ReactNode> = {
    beranda: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />,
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
    folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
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
    { href: "/tu/backup", label: "Backup Data", ikon: "unduh" },
  ],
  KEPSEK: [
    { href: "/kepsek", label: "Dashboard", ikon: "beranda" },
    { href: "/kepsek/persetujuan", label: "Persetujuan Konsep", ikon: "centang" },
    { href: "/kepsek/arsip", label: "Pencarian Arsip", ikon: "cari" },
  ],
};

const LABEL_ROLE: Record<Role, string> = {
  PEMOHON: "Pemohon",
  TU: "Tata Usaha",
  KEPSEK: "Kepala Sekolah",
};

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
      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
 * Shell aplikasi: sidebar dinamis per role + topbar (menu mobile,
 * tema gelap/terang, info user, logout).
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
  const [buka, setBuka] = useState(false);
  const [keluar, setKeluar] = useState(false);
  const nav = NAV[role];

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
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
          S
        </div>
        <div className="min-w-0">
          <p className="truncate font-bold text-white">SI-SURAT</p>
          <p className="truncate text-xs text-slate-400">
            Pengelolaan &amp; Pengarsipan Surat
          </p>
        </div>
      </div>

      <p className="px-5 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        Menu {LABEL_ROLE[role]}
      </p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const aktif =
            item.href === "/pemohon" ||
            item.href === "/tu" ||
            item.href === "/kepsek"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setBuka(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                aktif
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Ikon nama={item.ikon} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white">
            {nama.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{nama}</p>
            <p className="truncate text-xs text-slate-400">@{username}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          disabled={keluar}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
        >
          <Ikon nama="keluar" size={16} />
          {keluar ? "Keluar…" : "Keluar"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Sidebar desktop */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 bg-slate-900 lg:block">
        {sidebar}
      </aside>

      {/* Drawer mobile */}
      {buka ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setBuka(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-slate-900 shadow-2xl">
            {sidebar}
          </aside>
        </div>
      ) : null}

      {/* Konten */}
      <div className="lg:pl-64">
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setBuka(true)}
                aria-label="Buka menu"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
              >
                <Ikon nama="menu" size={20} />
              </button>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {LABEL_ROLE[role]}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button
                type="button"
                onClick={logout}
                disabled={keluar}
                className="ml-1 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-red-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-red-400 disabled:opacity-50 lg:hidden"
              >
                Keluar
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
