import type { Metadata, Viewport } from "next";
import { DM_Sans, Nunito, Outfit } from "next/font/google";
import { SplashScreen } from "@/components/launch/splash-screen";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { ToastProvider } from "@/components/ui/toast";
import { STARTUP_IMAGES } from "@/lib/startup-images";
import { COLOR } from "@/lib/tokens";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own domain.
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: "900" });

export const metadata: Metadata = {
  title: { default: "findyourhomie", template: "%s | findyourhomie" },
  description: "Find rooms and roommates who fit how you live.",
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
    <html lang="en-CA" suppressHydrationWarning className={`${outfit.variable} ${dmSans.variable} ${nunito.variable} antialiased`}>
      <body className="min-h-dvh">
        <SplashScreen><ToastProvider>{children}</ToastProvider></SplashScreen>
        <ServiceWorker />
      </body>
    </html>
  );
}
