"use client";

import { CircleCheck, Compass, Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { promptInstall, quietInstall, useInstallMode, type InstallMode } from "./install";

type Props = { open: boolean; onClose: () => void; ask?: boolean; preview?: InstallMode };

/**
 * A floating glass dialog. `ask` is for when we bring it up ourselves: a short offer first, with the steps one tap
 * away. `preview` forces one version, so the style guide can show them all.
 */
export function InstallSheet({ open, onClose, ask = false, preview }: Props) {
  const detected = useInstallMode();
  const [showSteps, setShowSteps] = useState(false);
  const mode = preview ?? detected;
  const offering = ask && !showSteps && mode !== "installed";
  // An iPhone never tells us that the app was added, so someone who has read the steps is left alone for longer.
  const finish = () => { if (!preview) quietInstall(90); onClose(); };
  const title = mode === "installed" ? "You're all set" : "Keep your homies close";

  const footer =
    mode === "native" ? (
      <Button full size="lg" icon={<Download size={20} aria-hidden="true" />} onClick={() => { finish(); if (!preview) void promptInstall(); }}>
        Install app
      </Button>
    ) : offering ? (
      <Button full size="lg" onClick={() => setShowSteps(true)}>Show me how</Button>
    ) : (
      // The second half of a double tap on "Show me how" must not close the steps.
      <Button full size="lg" onClick={(e) => { if (e.detail < 2) finish(); }}>Got it</Button>
    );

  return (
    <BottomSheet open={open} onClose={onClose} title={title} glass footer={<>{footer}{offering && <Button variant="ghost" full className="mt-2" onClick={onClose}>Not now</Button>}</>}>
      <div className="flex items-center gap-4">
        <Image src="/icons/maskable-192.png" alt="" width={64} height={64} className="rounded-control shadow-sticker" />
        <p>
          {mode === "installed" ? "findyourhomie is on your home screen." : "Add findyourhomie to your home screen. It opens full screen, like any other app."}
        </p>
      </div>
      {!offering && <InstallSteps mode={mode} />}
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
  return <ol className="mt-6 animate-rise space-y-4">{children}</ol>;
}

function Step({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-control bg-surface text-primary shadow-sticker" aria-hidden="true">{icon}</span>
      <span className="leading-snug">{children}</span>
    </li>
  );
}
