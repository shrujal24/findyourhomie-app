import type { Metadata } from "next";
import { ComingNext } from "@/components/welcome/coming-next";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default function SignUpPage() {
  return <ComingNext title="Sign up is coming soon" />;
}
