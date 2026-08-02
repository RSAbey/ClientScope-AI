import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { PageProgressBar } from "@/components/common/PageProgressBar";
import { SkipLink } from "@/components/common/SkipLink";
import { UxProviders } from "@/components/providers/UxProviders";
import { siteConfig } from "@/constants/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "AI proposal generator",
    "software proposal",
    "freelancer tools",
    "agency tools",
    "LKR cost estimate",
    "Gemini AI",
    "Sri Lanka",
  ],
  authors: [{ name: "ClientScope AI" }],
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} h-full scroll-smooth`}>
      <body className="bg-mesh min-h-full antialiased">
        <UxProviders>
          <SkipLink />
          <PageProgressBar />
          {children}
        </UxProviders>
      </body>
    </html>
  );
}
