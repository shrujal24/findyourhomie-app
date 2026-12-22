import type { Metadata } from "next";
import { HomiesScreen } from "./homies-screen";

export const metadata: Metadata = { title: "Homies" };

export default function HomiesPage() {
  return <HomiesScreen />;
}
