import { AccountShell } from "@/components/account/shell";

export default function AccountLayout({ children }: LayoutProps<"/">) {
  return <AccountShell>{children}</AccountShell>;
}
