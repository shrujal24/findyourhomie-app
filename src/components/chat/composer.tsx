"use client";

import { ImagePlus, SendHorizontal } from "lucide-react";
import { useLayoutEffect, useRef, type KeyboardEvent, type RefObject } from "react";
import { MESSAGE_MAX } from "@/lib/chat";
import { cn } from "@/lib/cn";

type Props = { name: string; text: string; onText: (text: string) => void; onSend: () => void; onPhoto: (file: File) => void; boxRef: RefObject<HTMLTextAreaElement | null> };
const TALLEST = 132;

/** The message boxRef. It grows with what you type, up to five lines. */
export function Composer({ name, text, onText, onSend, onPhoto, boxRef }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const ready = text.trim() !== "";

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(TALLEST, el.scrollHeight)}px`;
    el.style.overflowY = el.scrollHeight > TALLEST ? "auto" : "hidden";
  }, [text, boxRef]);

  function onKeyDown(e: KeyboardEvent) {
    // Enter sends with a real keyboard. On a phone it starts a new line, as people expect there.
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || !matchMedia("(pointer: fine)").matches) return;
    e.preventDefault();
    if (ready) onSend();
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ready) onSend(); }} className="flex shrink-0 items-end gap-2 border-t border-line bg-surface px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] in-data-keyboard:pb-2 lg:px-6 lg:pb-4">
      <button type="button" aria-label="Send a photo" onClick={() => file.current?.click()} className="grid size-11 shrink-0 place-items-center rounded-full text-primary transition hover:bg-surface-soft active:scale-90"><ImagePlus size={24} aria-hidden="true" /></button>
      <input ref={file} type="file" accept="image/*" aria-label="Photo to send" className="hidden" onChange={(e) => { const [picked] = e.target.files ?? []; e.target.value = ""; if (picked) onPhoto(picked); }} />
      <textarea
        ref={boxRef}
        rows={1}
        value={text}
        maxLength={MESSAGE_MAX}
        aria-label={`Message ${name}`}
        placeholder={`Message ${name}`}
        enterKeyHint="enter"
        onChange={(e) => onText(e.target.value)}
        onKeyDown={onKeyDown}
        className="block min-h-11 min-w-0 flex-1 resize-none rounded-panel border border-line-strong bg-surface px-4 py-2 text-body outline-none placeholder:text-ink-soft focus:border-primary focus:ring-1 focus:ring-primary"
      />
      {/* Keeps the keyboard up: a tap here must not take focus away from the message. */}
      <button type="submit" aria-label="Send" aria-disabled={!ready} onMouseDown={(e) => e.preventDefault()} className={cn("grid size-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition", ready ? "hover:bg-primary-press active:scale-90" : "opacity-45")}><SendHorizontal size={22} aria-hidden="true" /></button>
    </form>
  );
}
