import type { Metadata } from "next";
import { SignUp } from "@/components/account/screens";

export const metadata: Metadata = { title: "Sign up", robots: { index: false } };

export default function SignUpPage() {
  return <SignUp />;
}
