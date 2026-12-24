"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Native dialog: focus trap, Escape and background inertness come from the browser. */
export function Dialog({ open, onClose, title, kind = "modal", className = "", children, hideTitle }: {
  open: boolean; onClose: () => void; title: string; kind?: "modal" | "drawer" | "drawer drawer-left"; className?: string; children: React.ReactNode; hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);
  return (
    <dialog ref={ref} className={`${kind} bg-cream p-0 ${className}`} aria-label={title}
      onClose={() => { document.documentElement.style.overflow = ""; onClose(); }}
      onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className={`flex items-center justify-between gap-4 px-6 pt-5 ${hideTitle ? "absolute right-0 top-0 z-10" : "pb-3"}`}>
            {!hideTitle && <h2 className="text-2xl">{title}</h2>}
            <button type="button" className="icon-btn bg-white text-grape" onClick={() => ref.current?.close()} aria-label={`Close ${title.toLowerCase()}`}><X size={20} aria-hidden /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
