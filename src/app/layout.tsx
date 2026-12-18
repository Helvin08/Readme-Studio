import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://readme-studio-psi.vercel.app"
  ),
  title: "README Studio — Create. Customize. Showcase.",
  description:
    "All-in-one GitHub README generator platform. Build stunning GitHub Profile, Repository, Project, and Organization READMEs with visual editing, Monaco Markdown, and live preview.",
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/brand/favicon.ico", sizes: "32x32" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "README Studio — Create. Customize. Showcase.",
    description:
      "All-in-one GitHub README generator combining visual section building, Monaco Markdown, and live GitHub preview.",
    images: [{ url: "/brand/og-image.png", width: 1200, height: 630, alt: "README Studio" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "README Studio — Create. Customize. Showcase.",
    description:
      "Build stunning GitHub Profile, Repository, Project, and Organization READMEs.",
    images: ["/brand/og-image.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-NWGGSH4N"
          strategy="afterInteractive"
        />
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
