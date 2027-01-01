import type { Metadata, Viewport } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { Suspense } from "react";
import { SplashScreen } from "@/components/launch/splash-screen";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { LoginWatch } from "@/components/pwa/push-offer";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { ToastProvider } from "@/components/ui/toast";
import { SITE } from "@/lib/site";
import { STARTUP_IMAGES } from "@/lib/startup-images";
import { COLOR } from "@/lib/tokens";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own domain.
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  openGraph: { type: "website", siteName: "findyourhomie", locale: "en_CA" },
  twitter: { card: "summary_large_image" },
  title: { default: "findyourhomie", template: "%s | findyourhomie" },
  description: "Find rooms, and people who live like you do.",
  applicationName: "findyourhomie",
  appleWebApp: { capable: true, title: "findyourhomie", statusBarStyle: "default", startupImage: STARTUP_IMAGES },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: COLOR.canvas,
  // Lets the page draw behind the notch; we add safe-area padding ourselves.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The launch script marks <html> before React starts, which React would otherwise report.
    <html lang="en-CA" suppressHydrationWarning className={`${outfit.variable} ${dmSans.variable} antialiased`}>
      <body className="min-h-dvh">
        <SplashScreen><ToastProvider>{children}</ToastProvider></SplashScreen>
        {/* It reads the address, which static pages only know once they are in the browser. */}
        <Suspense><InstallPrompt /><LoginWatch /></Suspense>
        <ServiceWorker />
      </body>
    </html>
  );
}
