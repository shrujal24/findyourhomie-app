import type { Metadata } from "next";
import { LogIn } from "@/components/account/screens";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LogInPage() {
  return <LogIn />;
}
