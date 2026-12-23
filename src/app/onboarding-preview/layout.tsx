import { DraftProvider } from "@/components/onboarding/drafts";

export default function OnboardingPreviewLayout({ children }: LayoutProps<"/onboarding-preview">) {
  return <DraftProvider>{children}</DraftProvider>;
}
