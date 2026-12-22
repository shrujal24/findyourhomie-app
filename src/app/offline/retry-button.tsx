"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RetryButton() {
  // The address bar still holds the page they wanted, so a reload retries that page.
  return <Button icon={<RotateCw size={19} aria-hidden="true" />} onClick={() => window.location.reload()}>Try again</Button>;
}
