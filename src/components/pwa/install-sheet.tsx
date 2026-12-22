"use client";

import { CircleCheck, Compass, Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { promptInstall, useInstallMode, type InstallMode } from "./install";

/** `preview` forces one version, so the style guide can show them all. */
export function InstallSheet({ open, onClose, preview }: { open: boolean; onClose: () => void; preview?: InstallMode }) {
  const detected = useInstallMode();
  const mode = preview ?? detected;
  const title = mode === "installed" ? "You're all set" : "Keep your homies close";

  const footer =
    mode === "native" ? (
      <Button full size="lg" icon={<Download size={20} aria-hidden="true" />} onClick={() => { onClose(); if (!preview) void promptInstall(); }}>
        Install app
      </Button>
    ) : (
      <Button full size="lg" onClick={onClose}>Got it</Button>
    );

  return (
    <BottomSheet open={open} onClose={onClose} title={title} footer={footer}>
      <div className="mb-5 flex items-center gap-4">
        <Image src="/icons/maskable-192.png" alt="" width={64} height={64} className="rounded-[15px] shadow-sticker" />
        <p className="text-ink-soft">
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
      return (
        <Steps>
          <Step icon={<Share size={22} />}>Tap <b>Share</b> in your browser&apos;s toolbar. If you don&apos;t see it, tap <b>•••</b> first.</Step>
          <Step icon={<SquarePlus size={22} />}>Scroll down and tap <b>Add to Home Screen</b>.</Step>
          <Step icon={<CircleCheck size={22} />}>Tap <b>Add</b>, then open the app from its new icon.</Step>
        </Steps>
      );
    case "in-app":
      return (
        <Steps>
          <Step icon={<EllipsisVertical size={22} />}>Tap the menu in the top corner.</Step>
          <Step icon={<Compass size={22} />}>Choose <b>Open in browser</b>, then come back to this sheet from the Me tab.</Step>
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
  return <ol className="space-y-3">{children}</ol>;
}

function Step({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3.5 rounded-panel bg-surface-soft p-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker" aria-hidden="true">{icon}</span>
      <span className="leading-snug">{children}</span>
    </li>
  );
}
