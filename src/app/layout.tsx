import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SI-SURAT — Pengelolaan & Pengarsipan Surat Sekolah",
    template: "%s | SI-SURAT",
  },
  description:
    "Sistem Informasi Pengelolaan & Pengarsipan Surat Sekolah: pengajuan, verifikasi, penomoran otomatis, persetujuan Kepsek, dan arsip digital.",
  icons: { icon: "/logo-karitas.png" },
};

/** Terapkan tema gelap/terang tersimpan sebelum paint (hindari kedip) */
const themeScript = `(function(){try{var t=localStorage.getItem("si-surat-theme");var gelap=t==="dark"||(t===null&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(gelap){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
