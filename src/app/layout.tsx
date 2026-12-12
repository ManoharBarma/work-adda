import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site";
import BottomNav from "@/components/BottomNav";
import CallFollowupPrompt from "@/components/CallFollowupPrompt";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#0F172A",
};

const defaultTitle = "Work Adda — Trusted Local Workers in Sircilla";
const defaultDescription =
  "Find electricians, plumbers, powerloom mechanics, drivers, and skilled craftspeople in Sircilla. Call or WhatsApp directly with zero commission.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: defaultTitle,
  description: defaultDescription,
  openGraph: {
    title: defaultTitle,
    description: defaultDescription,
    url: SITE_URL,
    siteName: "Work Adda",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/logo.jpg",
        width: 512,
        height: 512,
        alt: "Work Adda — Sircilla Local Services",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: defaultTitle,
    description: defaultDescription,
    images: ["/logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <CallFollowupPrompt />
        <BottomNav />
      </body>
    </html>
  );
}
