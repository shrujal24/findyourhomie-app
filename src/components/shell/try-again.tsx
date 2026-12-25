"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Asks the server for this page again. */
export function TryAgain({ children = "Try again" }: { children?: ReactNode }) {
  const router = useRouter();
  const [trying, start] = useTransition();
  return <Button variant="secondary" loading={trying} onClick={() => start(() => router.refresh())}>{children}</Button>;
}
