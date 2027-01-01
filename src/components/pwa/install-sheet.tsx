"use client";

import { CircleCheck, Compass, Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { installAdded, promptInstall, useInstallMode, type InstallMode } from "./install";

type Props = { open: boolean; onClose: () => void; preview?: InstallMode };

/**
 * A floating glass dialog: a real install button where the browser has one, short steps where it doesn't.
 * `preview` forces one version, so the style guide can show them all.
 */
export function InstallSheet({ open, onClose, preview }: Props) {
  const detected = useInstallMode();
  const mode = preview ?? detected;
  const title = mode === "installed" ? "You're all set" : "Keep your homies close";

  const footer =
    mode === "native" ? (
      <>
        <Button full size="lg" icon={<Download size={20} aria-hidden="true" />} onClick={() => { onClose(); if (!preview) void promptInstall(); }}>
          Install app
        </Button>
        <Button variant="ghost" full className="mt-2" onClick={onClose}>Not now</Button>
      </>
    ) : (
      <>
        <Button full size="lg" onClick={onClose}>Got it</Button>
        {/* These browsers can't tell us, so without this we would ask on every visit. */}
        {mode !== "installed" && mode !== "in-app" && <Button variant="ghost" full className="mt-2" onClick={() => { if (!preview) installAdded(); onClose(); }}>I&apos;ve already added it</Button>}
      </>
    );

  return (
    <BottomSheet open={open} onClose={onClose} title={title} glass footer={footer}>
      <div className="flex items-center gap-4">
        <Image src="/icons/homie-maskable-192.png" alt="" width={64} height={64} className="rounded-control shadow-sticker" />
        <p>
          {mode === "installed" ? "findyourhomie is on your home screen." : "Add findyourhomie to your home screen. It opens full screen, like any other app."}
        </p>
      </div>
      <InstallSteps mode={mode} />
    </BottomSheet>
  );
}

function InstallSteps({ mode }: { mode: InstallMode }) {
  switch (mode) {
    case "ios":
    case "ios-chrome":
      return (
        <Steps>
          <Step icon={<Share size={22} />}>
            {mode === "ios-chrome" ? <>Tap <b>Share</b>, at the end of the address bar.</> : <>Tap <b>Share</b>. Can&apos;t see it? Tap <b>•••</b> first.</>}
          </Step>
          <Step icon={<SquarePlus size={22} />}>Scroll down to <b>Add to Home Screen</b>.</Step>
          <Step icon={<CircleCheck size={22} />}>Tap <b>Add</b>.</Step>
        </Steps>
      );
    case "in-app":
      return (
        <Steps>
          <Step icon={<EllipsisVertical size={22} />}>Tap the menu in the top corner.</Step>
          <Step icon={<Compass size={22} />}>Choose <b>Open in browser</b>, then add the app from there.</Step>
        </Steps>
      );
    case "manual":
      return (
        <Steps>
          <Step icon={<EllipsisVertical size={22} />}>Open your browser&apos;s menu.</Step>
          <Step icon={<Download size={22} />}>Tap <b>Install app</b> or <b>Add to Home screen</b>.</Step>
        </Steps>
      );
    default:
      return null;
  }
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="mt-6 space-y-4">{children}</ol>;
}

function Step({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker" aria-hidden="true">{icon}</span>
      <span className="leading-snug">{children}</span>
    </li>
  );
}
