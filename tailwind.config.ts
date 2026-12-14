import type { Config } from "tailwindcss";

/**
 * Design system mengikuti referensi "Sistem Pengelolaan Surat":
 * merah sekolah + emas + krem, font Plus Jakarta Sans.
 * Token warna live di CSS variable (:root / .dark) agar dark mode ikut.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        merah: {
          DEFAULT: "var(--merah)",
          tua: "var(--merah-tua)",
          terang: "var(--merah-terang)",
          50: "#FDE6E9",
          100: "#F9C9CF",
          200: "#F3A3AD",
          300: "#EB7283",
          400: "#E04559",
          500: "#D91E2A",
          600: "#9D1224",
          700: "#850E1F",
          800: "#650716",
          900: "#4E0511",
          950: "#2B0208",
        },
        emas: {
          DEFAULT: "var(--emas)",
          muda: "var(--emas-muda)",
          100: "#FFF3C4",
          200: "#FDE99A",
          300: "#FADD5C",
          400: "#F5C400",
          500: "#E0B100",
          600: "#C29A00",
          700: "#9A7A00",
          800: "#7A6100",
          900: "#6B4E00",
        },
        krem: "var(--krem)",
        ink: "var(--ink)",
        abu: "var(--abu)",
        garis: "var(--garis)",
        kartu: "var(--putih)",
        hijau: { DEFAULT: "#166534", muda: "#DCFCE7" },
        bahaya: { DEFAULT: "#DC2626", muda: "#FEE2E2" },
      },
      fontFamily: {
        sans: [
          "'Plus Jakarta Sans'",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
        kecil: "var(--radius-kecil)",
      },
      boxShadow: {
        kartu: "var(--bayangan)",
      },
    },
  },
  plugins: [],
};

export default config;
