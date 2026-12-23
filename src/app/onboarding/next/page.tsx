import type { Metadata } from "next";
import { ProfileNext } from "../profile-next";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default function NextPage() {
  return <ProfileNext />;
}
