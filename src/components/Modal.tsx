"use client";

import { useEffect, type ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  lebar?: "sm" | "md" | "lg" | "xl";
}

const LEBAR = {
  sm: "min(440px,100%)",
  md: "min(560px,100%)",
  lg: "min(720px,100%)",
  xl: "min(880px,100%)",
};

/**
 * Modal dialog mengikuti referensi: overlay gelap + panel putih
 * dengan aksen garis emas di atas.
 */
export default function Modal({
  open,
  onClose,
  title,
  children,
  lebar = "md",
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="mo no-print"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="mb"
        style={{ width: LEBAR[lebar] }}
      >
        <div className="mb-head">
          <h3>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="menu-btn !h-9 !w-9"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
