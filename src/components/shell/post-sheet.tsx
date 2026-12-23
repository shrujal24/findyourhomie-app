import { BedDouble, BookOpen, UserRound } from "lucide-react";
import { BottomSheet } from "@/components/ui/bottom-sheet";

const OPTIONS = [
  { icon: BedDouble, title: "Post a room", body: "Fill a room with someone who fits" },
  { icon: BookOpen, title: "Share a story", body: "Tell us about a great homie" },
  { icon: UserRound, title: "Edit your profile", body: "Keep your matches fresh" },
];

export function PostSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="What's new?">
      <ul className="space-y-3">
        {OPTIONS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-center gap-4 rounded-panel bg-surface-soft p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker"><Icon size={23} aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-lead font-semibold">{title}</span>
              <span className="block text-small">{body}</span>
            </span>
            <span className="rounded-full bg-surface px-2 py-1 text-caption font-semibold">Soon</span>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
}
