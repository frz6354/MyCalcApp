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
  title: "Hello World",
  description:
    "A clean Next.js and TypeScript Hello World website configured for static export and automated GitHub Pages deployment.",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Hello World",
    description:
      "A clean Next.js and TypeScript Hello World website configured for static export and automated GitHub Pages deployment.",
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#FAFAFA] text-zinc-950 font-sans selection:bg-blue-700 selection:text-white">
        {children}
      </body>
    </html>
  );
}
