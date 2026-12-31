import type { Metadata } from "next";
import { PushNudge } from "@/components/pwa/push-row";
import { PAGE } from "@/components/shell/page-trouble";
import { NoticesBar, Notifications } from "./notifications";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <><NoticesBar /><div className={PAGE}><PushNudge /><Notifications /></div></>;
}
