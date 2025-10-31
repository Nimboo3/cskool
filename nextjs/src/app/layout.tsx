import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next';
import CookieConsent from "@/components/Cookies";
import { GoogleAnalytics } from '@next/third-parties/google'
import { Toaster } from 'sonner'
import { ThemeProvider } from "@/components/ThemeProvider";


export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_PRODUCTNAME,
  description: "Multi-tenant school management for admins, teachers, parents, and superadmins.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let theme = process.env.NEXT_PUBLIC_THEME
  if(!theme) {
    theme = "theme-sass3"
  }
  const gaID = process.env.NEXT_PUBLIC_GOOGLE_TAG;
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={theme}>
        <ThemeProvider>
          {children}
          <Analytics />
          <CookieConsent />
          <Toaster position="top-right" richColors />
          {gaID && <GoogleAnalytics gaId={gaID} />}
        </ThemeProvider>
      </body>
    </html>
  );
}
