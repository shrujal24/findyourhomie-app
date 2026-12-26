import { BedDouble, BookOpen, ChevronRight, ClipboardPaste, UserRound } from "lucide-react";
import Link from "next/link";
import { BottomSheet } from "@/components/ui/bottom-sheet";

const OPTIONS = [
  { icon: BedDouble, title: "Post a room", body: "Fill a room with someone who fits", href: "/post-room" },
  { icon: ClipboardPaste, title: "Paste a post", body: "From WhatsApp or Facebook. We fill it in", href: "/post-room?paste=1" },
  { icon: BookOpen, title: "Share a story", body: "Tell us about a great homie", href: "/share-story" },
  { icon: UserRound, title: "Edit your profile", body: "Keep your matches fresh", href: "/me/profile" },
];

export function PostSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="What's new?">
      <ul className="space-y-3">
        {OPTIONS.map(({ icon: Icon, title, body, href }) => (
          <li key={title}>
            <Link href={href} onClick={onClose} className="flex items-center gap-4 rounded-panel bg-surface-soft p-4 transition active:scale-[0.99]">
              <span className="grid size-12 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker"><Icon size={23} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lead font-semibold">{title}</span>
                <span className="block text-small">{body}</span>
              </span>
              <ChevronRight size={20} className="shrink-0 text-ink-soft" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
