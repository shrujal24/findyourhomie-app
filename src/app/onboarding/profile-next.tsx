import { UserRound } from "lucide-react";
import { ComingNext } from "@/components/welcome/coming-next";

/** Where onboarding stops until the next questions are built. */
export function ProfileNext() {
  return <ComingNext icon={UserRound} title="Next up: your profile" body="We're still building this part. You can look around the app with sample people and rooms." href="/homies" label="Look around" />;
}
