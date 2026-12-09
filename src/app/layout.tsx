import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hello World",
  description:
    "A clean Next.js and TypeScript Hello World website configured for static export and automated GitHub Pages deployment.",
  openGraph: {
    title: "Hello World",
    description:
      "A clean Next.js and TypeScript Hello World website configured for static export and automated GitHub Pages deployment.",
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
