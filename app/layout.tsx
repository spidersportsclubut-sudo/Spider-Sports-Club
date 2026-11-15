import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SpiderPrChat from "@/components/SpiderPrChat";
import WhatsAppButton from "@/components/WhatsAppButton";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Spider Sports Club | Youth Soccer in Salt Lake City, Utah",
  description:
    "Spider Sports Club is a youth soccer club in Salt Lake City, Utah — developing players of character across Girls and Boys U12, U14, and U16 divisions. Character first. The beautiful game stays pure.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <SpiderPrChat />
        <WhatsAppButton />
        <Analytics />
      </body>
    </html>
  );
}
