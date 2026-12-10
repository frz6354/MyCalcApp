import type { Metadata } from "next";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (basePath === undefined
    ? "https://frz6354.github.io/hello-world-nextjs/"
    : basePath === ""
      ? "https://frz6354.github.io/"
      : `https://frz6354.github.io${basePath}/`);
const siteUrl = rawSiteUrl.endsWith("/") ? rawSiteUrl : `${rawSiteUrl}/`;

export const metadata: Metadata = {
  metadataBase: new URL("https://frz6354.github.io"),
  title: "Land Price Calculator",
  description:
    "Simple, mobile-first land price calculator to set a base plot rate and instantly calculate custom land area prices.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Land Price Calculator",
    description:
      "Simple, mobile-first land price calculator to set a base plot rate and instantly calculate custom land area prices.",
    url: siteUrl,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F4F5F7] text-slate-950 font-sans selection:bg-emerald-700 selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
