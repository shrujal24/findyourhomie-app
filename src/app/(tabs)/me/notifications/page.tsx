import type { Metadata } from "next";
import { PAGE } from "@/components/shell/page-trouble";
import { TopBar } from "@/components/shell/top-bar";
import { Notifications } from "./notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <><TopBar title="Notifications" back={{ href: "/me", label: "Me" }} /><div className={PAGE}><Notifications /></div></>;
}
