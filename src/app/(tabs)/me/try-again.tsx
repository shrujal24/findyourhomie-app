"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export function TryAgain() {
  const router = useRouter();
  const [trying, start] = useTransition();
  return <Button variant="secondary" loading={trying} onClick={() => start(() => router.refresh())}>Try again</Button>;
}
