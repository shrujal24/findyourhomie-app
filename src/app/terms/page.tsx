import { FileText } from "lucide-react";
import type { Metadata } from "next";
import { ComingNext } from "@/components/welcome/coming-next";

export const metadata: Metadata = { title: "Terms", robots: { index: false } };

export default function TermsPage() {
  return <ComingNext icon={FileText} title="Our terms are on the way" body="We're still writing them. Accounts won't open until they're ready to read." href="/sign-up" label="Back to sign up" />;
}
