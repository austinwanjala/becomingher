import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { SessionManager } from "@/components/SessionManager";
import { getSettings } from "@/utils/settings";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getSettings();
  const brandName = brand?.name || "Becoming Her";
  const iconUrl = brand?.favicon_url || brand?.logo_url || "/brand-icon.svg";

  return {
    title: `${brandName} | Digital Personal Development & Coaching Sanctuary for Women`,
    description: "A digital personal development platform helping women access structured coaching programmes, personalized guided mentorship, and private 1-on-1 sessions. Founded by Zipporah Karanja.",
    keywords: ["women coaching", "personal development", "becoming her", "zipporah karanja", "life coaching kenya", "digital coaching programme"],
    icons: {
      icon: [{ url: iconUrl }],
      shortcut: [{ url: iconUrl }],
      apple: [{ url: iconUrl }],
    },
    openGraph: {
      title: `${brandName} | Digital Sanctuary for Women`,
      description: "Become the woman you are becoming through structured digital coaching and private mentorship.",
      url: "https://becomingher.co.ke",
      siteName: brandName,
      locale: "en_US",
      type: "website",
      ...(brand?.logo_url ? { images: [{ url: brand.logo_url }] } : {}),
    },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionManager />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
