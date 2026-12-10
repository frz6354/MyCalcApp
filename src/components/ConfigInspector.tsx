"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface ConfigFile {
  id: string;
  filename: string;
  summary: string;
  code: string;
}

const CONFIG_FILES: ConfigFile[] = [
  {
    id: "next-config",
    filename: "next.config.ts",
    summary:
      "Enables static HTML export to ./out, disables the Node image optimizer, and reads NEXT_PUBLIC_BASE_PATH for project repositories.",
    code: `import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;`,
  },
  {
    id: "workflow",
    filename: ".github/workflows/deploy.yml",
    summary:
      "Builds the static bundle on every push to main or master, uses configure-pages base_path automatically, and publishes ./out via GitHub Actions.",
    code: `name: Deploy Next.js site to GitHub Pages

on:
  push:
    branches: ["main", "master"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
      - id: pages
        uses: actions/configure-pages@v5
        with:
          enablement: true
      - run: |
          if [ -f package-lock.json ]; then
            npm ci
          else
            npm install
          fi
      - name: Build static export
        env:
          NEXT_PUBLIC_BASE_PATH: \${{ steps.pages.outputs.base_path }}
          NEXT_PUBLIC_SITE_URL: \${{ steps.pages.outputs.base_url }}
        run: npm run build
      - run: touch ./out/.nojekyll
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ./out

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4`,
  },
  {
    id: "package",
    filename: "package.json",
    summary:
      "Standard Next.js 15 + TypeScript scripts for local development on port 3000, static export builds, and strict type checking.",
    code: `{
  "name": "hello-world-nextjs-gh-pages",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000 -H 0.0.0.0",
    "build": "next build",
    "start": "next start -p 3000 -H 0.0.0.0",
    "lint": "tsc --noEmit"
  }
}`,
  },
];

export function ConfigInspector() {
  const [activeId, setActiveId] = useState<string>(CONFIG_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    CONFIG_FILES.find((item) => item.id === activeId) ?? CONFIG_FILES[0];

  async function handleCopy(file: ConfigFile) {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopiedId(file.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section
      id="configuration"
      className="py-20 border-b border-zinc-200 bg-white"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance mb-3">
            Included Static Export Configuration
          </h2>
          <p className="text-base text-zinc-600 leading-relaxed">
            Every file required for static builds and automated GitHub Pages
            publishing is already wired into this repository.
          </p>
        </div>

        <div className="border border-zinc-200 rounded-xl overflow-hidden bg-[#FAFAFA]">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-b border-zinc-200 bg-white">
            <div
              role="tablist"
              aria-label="Project configuration files"
              className="flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg"
            >
              {CONFIG_FILES.map((file) => {
                const isActive = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveId(file.id)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-white text-zinc-950 shadow-xs font-medium"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    {file.filename}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activeFile)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 bg-white border border-zinc-200 rounded-md hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === activeFile.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-sm text-zinc-600 leading-relaxed">
              {activeFile.summary}
            </p>
            <pre className="bg-zinc-950 text-zinc-100 rounded-lg p-5 overflow-x-auto text-xs font-mono leading-relaxed">
              <code>{activeFile.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
