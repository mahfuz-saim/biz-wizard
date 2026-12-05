import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { PhoneFrame } from "@/components/PhoneFrame";
import "./globals.css";

// next/font downloads these at build time and serves them from this site: no runtime font requests.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["bengali", "latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "BizWizard: shop app for mudi dokans",
  description: "Record buying, selling and baki in a few taps. Smart guidance on restocking, baki and a 14-day cash flow guard. Interactive prototype with sample data.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d6b5c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${hind.variable} h-full antialiased`}>
      <body className="h-full">
        <PhoneFrame>{children}</PhoneFrame>
      </body>
    </html>
  );
}
