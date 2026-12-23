import { DraftProvider } from "@/components/onboarding/drafts";

export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <DraftProvider>{children}</DraftProvider>;
}
