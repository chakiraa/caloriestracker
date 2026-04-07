import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Food Journal — Simple Calorie Tracking",
  description: "Track your calories and macros with AI-powered food logging",
  manifest: "/manifest.json",
  themeColor: "#22c55e",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Food Journal" />
      </head>
      <body className="bg-slate-50 min-h-screen">
        <main className="max-w-lg mx-auto pb-20">
          {children}
        </main>
        <Navigation />
      </body>
    </html>
  );
}
