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

  return {
    metadataBase: new URL("https://www.becomingherafrica.com"),
    title: `${brandName} | Digital Personal Development & Coaching Sanctuary for Women`,
    description: "A digital personal development platform helping women access structured coaching programmes, personalized guided mentorship, and private 1-on-1 sessions. Founded by Zipporah Karanja.",
    keywords: ["women coaching", "personal development", "becoming her", "zipporah karanja", "life coaching kenya", "digital coaching programme"],
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon", sizes: "48x48" },
        { url: "/icon-48x48.png", type: "image/png", sizes: "48x48" },
        { url: "/icon-96x96.png", type: "image/png", sizes: "96x96" },
        { url: "/icon-192x192.png", type: "image/png", sizes: "192x192" },
      ],
      shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
      apple: [{ url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" }],
    },
    openGraph: {
      title: `${brandName} | Digital Sanctuary for Women`,
      description: "Become the woman you are becoming through structured digital coaching and private mentorship.",
      url: "https://www.becomingherafrica.com",
      siteName: brandName,
      locale: "en_US",
      type: "website",
      images: [{ url: "/icon-512x512.png", width: 512, height: 512, alt: brandName }],
    },
  };
}

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Becoming Her",
  url: "https://www.becomingherafrica.com",
  logo: "https://www.becomingherafrica.com/icon-512x512.png",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <SessionManager />
        {children}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
