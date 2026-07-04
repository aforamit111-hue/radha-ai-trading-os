import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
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
  metadataBase: new URL("https://199.in"),

  title: {
    default: "Money Magnet",
    template: "%s | Money Magnet",
  },

  description:
    "Professional Trading Operating System for the Indian Stock Market. Smart Scanner, Basket Generator, Backtesting, Portfolio Management, AI Insights and Automation.",

  keywords: [
    "Money Magnet",
    "Indian Stock Market",
    "Swing Trading",
    "Stock Scanner",
    "Basket Generator",
    "Backtesting",
    "Trading OS",
    "NSE",
    "F&O",
    "Portfolio",
    "AI Trading",
  ],

  authors: [
    {
      name: "Radha Technology",
    },
  ],

  creator: "Radha Technology",
  publisher: "Radha Technology",
  applicationName: "Money Magnet",

  openGraph: {
    title: "Money Magnet",
    description:
      "Professional Trading Operating System for the Indian Stock Market.",
    url: "https://199.in",
    siteName: "Money Magnet",
    locale: "en_IN",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0f172a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-background font-sans antialiased">
        {children}
      </body>
    </html>
  );
}