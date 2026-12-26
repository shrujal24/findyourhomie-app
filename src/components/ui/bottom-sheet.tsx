"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; glass?: boolean };

/**
 * Bottom sheet on phones, centred dialog from 768px. Built on the native <dialog>,
 * which gives us focus trapping, the Escape key and an inert page behind for free.
 * `glass` makes it a floating frosted pane, for the install message, the filters and a room's details.
 */
export function BottomSheet({ open, onClose, title, children, footer, glass = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const startY = useRef<number | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.style.removeProperty("--drag");
      dialog.showModal();
      // Start on the title. Otherwise the close button gets focus, and Safari draws a ring around it.
      dialog.querySelector("h2")?.focus();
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
      className={cn("sheet shadow-card", glass && "sheet-glass")}
      onClose={(e) => { if (e.target === e.currentTarget && open) onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="shrink-0 cursor-grab touch-none px-6 pt-3 md:cursor-auto" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className={cn("mx-auto h-1.5 w-11 rounded-full md:invisible", glass ? "bg-ink/20" : "bg-line")} aria-hidden="true" />
        <div className="flex items-center justify-between gap-3 pt-2 pb-3">
          <h2 id={titleId} tabIndex={-1} className="text-heading font-semibold outline-none">{title}</h2>
          <IconButton label="Close" tone="soft" onClick={onClose}><X size={20} aria-hidden="true" /></IconButton>
        </div>
      </div>
      {/* Not flex-1: the sheet has no fixed height, so Safari would start this at zero and leave it there. */}
      <div className={cn("min-h-0 shrink overflow-y-auto overscroll-contain px-6 pb-6", glass && "sheet-fade pt-2")}>{children}</div>
      <div className={cn("shrink-0 px-6", glass ? "pt-1 pb-4" : "bg-surface pb-[max(16px,env(safe-area-inset-bottom))] md:rounded-b-card")}>
        {footer && <div className={cn(!glass && "border-t border-line pt-4")}>{footer}</div>}
      </div>
    </dialog>
  );
}
