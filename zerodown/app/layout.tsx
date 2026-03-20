import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/store";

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300;0,14..32,400;0,14..32,500;0,14..32,600;0,14..32,700;0,14..32,800;0,14..32,900;1,14..32,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gray-950 text-white antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}

