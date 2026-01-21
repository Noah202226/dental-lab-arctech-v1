import type { Metadata } from "next";

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthGuard } from "./AuthGuard";
import ToastContainer from "./ToastContainer";
import { ThemeProvider } from "./ThemeProvider"; // Import the provider

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JFM EDCL Precision Works",
  description: "Dental Lab Management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white dark:bg-[#021a15] text-slate-900 dark:text-white transition-colors duration-300`}
      >
        <ThemeProvider>
          <AuthGuard>{children}</AuthGuard>
          <ToastContainer />
        </ThemeProvider>
      </body>
    </html>
  );
}
