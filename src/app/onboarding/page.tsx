import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import { ComingNext } from "@/components/welcome/coming-next";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default function OnboardingPage() {
  return <ComingNext icon={UserRound} title="Next up: your profile" body="We're still building this part. You can look around the app with sample people and rooms." href="/homies" label="Look around" />;
}
