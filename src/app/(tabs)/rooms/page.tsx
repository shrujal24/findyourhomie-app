import type { Metadata } from "next";
import { RoomsScreen } from "./rooms-screen";

export const metadata: Metadata = { title: "Rooms" };

export default function RoomsPage() {
  return <RoomsScreen />;
}
