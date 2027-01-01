import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Styleguide } from "./styleguide";

export const metadata: Metadata = { title: "Style guide", robots: { index: false } };

/** For us, so not on the live site. */
export default function StyleguidePage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <Styleguide />;
}
