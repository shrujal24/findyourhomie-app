"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from "react";
import { IconButton } from "./button";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode };

/**
 * Bottom sheet on phones, centred dialog from 768px. Built on the native <dialog>,
 * which gives us focus trapping, the Escape key and an inert page behind for free.
 */
export function BottomSheet({ open, onClose, title, children, footer }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.style.removeProperty("--drag");
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Closes it if the page is hidden or removed while the sheet is up.
  useEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  function onDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button") || window.matchMedia("(min-width: 768px)").matches) return;
    startY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current?.setAttribute("data-dragging", "");
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (startY.current === null) return;
    ref.current?.style.setProperty("--drag", `${Math.max(0, e.clientY - startY.current)}px`);
  }
  function onUp(e: PointerEvent<HTMLDivElement>) {
    if (startY.current === null) return;
    const distance = e.clientY - startY.current;
    startY.current = null;
    ref.current?.removeAttribute("data-dragging");
    if (e.type === "pointerup" && distance > 90) onClose();
    else ref.current?.style.setProperty("--drag", "0px");
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="sheet shadow-card"
      onClose={(e) => { if (e.target === e.currentTarget && open) onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="shrink-0 cursor-grab touch-none px-6 pt-3 md:cursor-auto" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="mx-auto h-1.5 w-11 rounded-full bg-line md:invisible" aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 pt-2 pb-3">
          <h2 id={titleId} className="text-heading font-semibold">{title}</h2>
          <IconButton label="Close" tone="soft" onClick={onClose}><X size={20} aria-hidden="true" /></IconButton>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-6">{children}</div>
      <div className="shrink-0 bg-surface px-6 pb-[max(16px,env(safe-area-inset-bottom))] md:rounded-b-card">
        {footer && <div className="border-t border-line pt-4">{footer}</div>}
      </div>
    </dialog>
  );
}
