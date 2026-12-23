"use client";

import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logOut } from "@/lib/auth/actions";
import { useAuthAction } from "@/lib/auth/use-auth-action";
import { FormError } from "./parts";

/** Signs out this device only. */
export function LogOutButton() {
  const auth = useAuthAction(logOut);
  return (
    <div className="text-center">
      <Button variant="ghost" loading={auth.loading} icon={<LogOut size={20} aria-hidden="true" />} onClick={() => auth.run()}>Log out</Button>
      <FormError message={auth.error} />
    </div>
  );
}
