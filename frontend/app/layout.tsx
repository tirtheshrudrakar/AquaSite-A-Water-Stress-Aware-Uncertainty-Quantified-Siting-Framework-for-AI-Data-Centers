import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AquaSite — Water-Stress-Aware AI Data Center Siting Framework",
  description:
    "An open, reproducible framework that scores candidate locations for AI data center siting using seasonal water stress, direct and indirect water demand, carbon intensity, and uncertainty.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans selection:bg-teal-500/20 selection:text-teal-700 dark:selection:text-teal-200">
        {children}
      </body>
    </html>
  );
}
