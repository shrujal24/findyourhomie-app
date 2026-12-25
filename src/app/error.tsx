"use client";

import { CloudOff } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

/** Shows when a page breaks. The rest of the app keeps working. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const [trying, start] = useTransition();
  return <div className="grid min-h-[60dvh] place-items-center px-(--gutter)"><EmptyState icon={CloudOff} title="Something went wrong" body="It's us, not you. Try again, or come back in a minute." action={<Button loading={trying} onClick={() => start(reset)}>Try again</Button>} /></div>;
}
