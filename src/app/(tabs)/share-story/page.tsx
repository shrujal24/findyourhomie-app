import type { Metadata } from "next";
import { PAGE } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { StoryForm } from "./story-form";

export const metadata: Metadata = { title: "Share a story" };

export default function ShareStoryPage() {
  return <><TopBar title="Share a story" back={{ href: "/stories", label: "Stories" }} /><div className={PAGE}><StoryForm /></div></>;
}
