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
  sukses: "toast-sukses",
  error: "toast-error",
  info: "",
};

/**
 * Notifikasi mengikuti referensi: pill gelap di tengah bawah layar
 * (sukses hijau, gagal merah).
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const tambah = useCallback((pesan: string, tipe: TipeToast = "info") => {
    const id = nextId.current++;
    setItems((prev) => [...prev, { id, pesan, tipe }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 2500);
  }, []);

  return (
    <ToastContext.Provider value={{ tambah }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex flex-col items-center gap-2 pb-0"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className={`toast pointer-events-auto ${WARNA[t.tipe]}`}
            role="status"
          >
            {t.pesan}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
