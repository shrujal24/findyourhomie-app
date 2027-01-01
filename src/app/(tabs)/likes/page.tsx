import type { Metadata } from "next";
import { TopBar } from "@/components/shell/top-bar";
import { LikesScreen } from "./likes-screen";

export const metadata: Metadata = { title: "Likes" };

/** The page itself holds nobody: the phone loads them, as the person signed in. */
export default function LikesPage() {
  return <><TopBar title="Likes" /><LikesScreen /></>;
}
