import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZeroDown — Income Insurance for Gig Workers",
  description:
    "AI-powered parametric income insurance for Q-Commerce delivery partners. Zero forms, instant UPI payouts when disruptions hit.",
  openGraph: {
    title: "ZeroDown — Income Insurance for Gig Workers",
    description:
      "AI-powered parametric income insurance. Zero forms, instant UPI payouts.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-gray-950 text-white antialiased`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
