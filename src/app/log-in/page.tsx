import type { Metadata } from "next";
import { ComingNext } from "@/components/welcome/coming-next";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LogInPage() {
  return <ComingNext title="Log in is coming soon" />;
}
