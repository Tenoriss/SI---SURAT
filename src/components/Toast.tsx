"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";

type TipeToast = "sukses" | "error" | "info";

interface ToastItem {
  id: number;
  pesan: string;
  tipe: TipeToast;
}

interface ToastApi {
  tambah: (pesan: string, tipe?: TipeToast) => void;
}

const ToastContext = createContext<ToastApi>({ tambah: () => undefined });

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

const WARNA: Record<TipeToast, string> = {
  sukses:
    "border-emerald-500/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  error:
    "border-red-500/40 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200",
  info: "border-sky-500/40 bg-sky-50 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
};

const IKON: Record<TipeToast, string> = {
  sukses: "✓",
  error: "!",
  info: "i",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const tambah = useCallback((pesan: string, tipe: TipeToast = "info") => {
    const id = nextId.current++;
    setItems((prev) => [...prev, { id, pesan, tipe }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ tambah }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg backdrop-blur ${WARNA[t.tipe]}`}
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-current/10 text-xs font-bold">
              {IKON[t.tipe]}
            </span>
            <span className="flex-1">{t.pesan}</span>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              className="opacity-60 hover:opacity-100"
              onClick={() =>
                setItems((prev) => prev.filter((x) => x.id !== t.id))
              }
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
