"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { leavePush } from "@/components/pwa/push";
import { Button } from "@/components/ui/button";
import { logOut } from "@/lib/auth/actions";
import { useAuthAction } from "@/lib/auth/use-auth-action";
import { FormError } from "./parts";

/** Signs out this device only. */
export function LogOutButton() {
  const auth = useAuthAction(logOut);
  const [leaving, setLeaving] = useState(false);
  // This phone stops getting my notifications, which only works while I'm still signed in.
  const go = async () => { setLeaving(true); await leavePush(); setLeaving(false); auth.run(); };
  return (
    <div className="text-center">
      <Button variant="ghost" className="text-danger! hover:text-danger!" loading={leaving || auth.loading} icon={<LogOut size={20} aria-hidden="true" />} onClick={() => void go()}>Log out</Button>
      <FormError message={auth.error} />
    </div>
  );
}
