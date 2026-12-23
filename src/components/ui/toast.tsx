"use client";

import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ToastTone = "info" | "success" | "error";
export type ToastMessage = { text: string; tone?: ToastTone; action?: { label: string; onClick: () => void } };

const icons = { info: Info, success: CircleCheck, error: CircleAlert };
const ToastContext = createContext<(toast: ToastMessage) => void>(() => {});

export const useToast = () => use(ToastContext);

/** Shows one toast at a time. A new one replaces the old one. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(ToastMessage & { id: number }) | null>(null);
  const show = useCallback((toast: ToastMessage) => setCurrent({ ...toast, id: Date.now() }), []);
  const hide = useCallback(() => setCurrent(null), []);

  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(hide, current.action ? 6000 : 4000);
    return () => clearTimeout(timer);
  }, [current, hide]);

  const view = useMemo(() => current && <Toast key={current.id} {...current} onDone={hide} />, [current, hide]);

  return (
    <ToastContext value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 top-[calc(env(safe-area-inset-top)+64px)] z-50 flex justify-center lg:left-(--sidebar-w)">
        {view}
      </div>
    </ToastContext>
  );
}

export function Toast({ text, tone = "info", action, onDone }: ToastMessage & { onDone?: () => void }) {
  const Icon = icons[tone];
  return (
    <div className="pointer-events-auto flex min-h-13 w-full max-w-105 animate-pop items-center gap-3 rounded-panel bg-ink py-1 pr-2 pl-4 text-surface shadow-float">
      <Icon size={20} className={cn("shrink-0", tone === "error" ? "text-accent" : "text-mint")} aria-hidden="true" />
      <p className="flex-1 py-2 text-small leading-snug">{text}</p>
      {action && (
        <button
          type="button"
          onClick={() => { action.onClick(); onDone?.(); }}
          className="min-h-11 rounded-full px-3 font-display font-semibold text-mint focus-visible:outline-mint"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
