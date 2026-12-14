import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effaf3",
          100: "#d7f2e1",
          200: "#b2e4c7",
          300: "#7fd0a4",
          400: "#4bb67f",
          500: "#279a62",
          600: "#1b7c4e",
          700: "#176340",
          800: "#154f34",
          900: "#12422c",
          950: "#07251a",
        },
      },
      fontFamily: {
        sans: [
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
    },
  },
  plugins: [],
};

export default config;
