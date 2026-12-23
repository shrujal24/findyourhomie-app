import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { ComingNext } from "@/components/welcome/coming-next";

export const metadata: Metadata = { title: "Privacy Policy", robots: { index: false } };

export default function PrivacyPage() {
  return <ComingNext icon={ShieldCheck} title="Our privacy policy is on the way" body="We're still writing it. Accounts won't open until it's ready to read." href="/sign-up" label="Back to sign up" />;
}
