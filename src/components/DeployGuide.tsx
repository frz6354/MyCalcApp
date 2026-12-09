"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function DeployGuide() {
  const defaultBasePath = process.env.NEXT_PUBLIC_BASE_PATH;
  const initialRepo =
    defaultBasePath && defaultBasePath.startsWith("/")
      ? defaultBasePath.slice(1)
      : "hello-world-nextjs";

  const [username, setUsername] = useState<string>("frz6354");
  const [repoName, setRepoName] = useState<string>(initialRepo);
  const [isUserSite, setIsUserSite] = useState<boolean>(defaultBasePath === "");
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

  const cleanUser =
    username.trim().replace(/[^a-zA-Z0-9-]/g, "") || "frz6354";
  const cleanRepo = isUserSite
    ? `${cleanUser}.github.io`
    : repoName.trim().replace(/[^a-zA-Z0-9._-]/g, "") || "hello-world-nextjs";

  const liveUrl = isUserSite
    ? `https://${cleanUser}.github.io/`
    : `https://${cleanUser}.github.io/${cleanRepo}/`;

  const gitPushCommands = `git init
git add .
git commit -m "Initial Next.js Hello World site"
git branch -M main
git remote add origin https://github.com/${cleanUser}/${cleanRepo}.git
git push -u origin main`;

  const localVerifyCommands = `npm install
npm run build
# Static site exported to ./out`;

  async function copyCommand(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(id);
      window.setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      setCopiedBlock(null);
    }
  }

  return (
    <section id="deploy" className="py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance mb-3">
                Publish to GitHub Pages
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                Enter your GitHub account and repository name to generate the
                exact publish commands for your deployment.
              </p>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="gh-username"
                  className="block text-xs font-medium text-zinc-700"
                >
                  GitHub Username
                </label>
                <input
                  id="gh-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="frz6354"
                  className="w-full px-3.5 py-2 text-sm bg-white text-zinc-950 border border-zinc-200 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors font-mono"
                />
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-medium text-zinc-700">
                  Pages Site Type
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-zinc-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setIsUserSite(false)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      !isUserSite
                        ? "bg-white text-zinc-950 shadow-xs"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    Project Site
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUserSite(true)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      isUserSite
                        ? "bg-white text-zinc-950 shadow-xs"
                        : "text-zinc-600 hover:text-zinc-950"
                    }`}
                  >
                    User Root Site
                  </button>
                </div>
              </div>

              {!isUserSite && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="gh-repo"
                    className="block text-xs font-medium text-zinc-700"
                  >
                    Repository Name
                  </label>
                  <input
                    id="gh-repo"
                    type="text"
                    value={repoName}
                    onChange={(event) => setRepoName(event.target.value)}
                    placeholder="hello-world-nextjs"
                    className="w-full px-3.5 py-2 text-sm bg-white text-zinc-950 border border-zinc-200 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors font-mono"
                  />
                </div>
              )}

              <div className="pt-4 border-t border-zinc-100 space-y-1">
                <p className="text-xs text-zinc-500">Website URL</p>
                <a
                  href={liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block font-mono text-sm font-medium text-blue-700 hover:underline break-all"
                >
                  {liveUrl}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-zinc-950">
                  01. Verify the static export locally
                </h3>
                <button
                  type="button"
                  onClick={() => copyCommand("local", localVerifyCommands)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-50 border border-zinc-200 rounded-md hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedBlock === "local" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="bg-zinc-950 text-zinc-100 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed">
                <code>{localVerifyCommands}</code>
              </pre>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-zinc-950">
                  02. Push to your GitHub repository
                </h3>
                <button
                  type="button"
                  onClick={() => copyCommand("git", gitPushCommands)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-50 border border-zinc-200 rounded-md hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedBlock === "git" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-zinc-500" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="bg-zinc-950 text-zinc-100 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed">
                <code>{gitPushCommands}</code>
              </pre>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-2.5">
              <h3 className="font-display text-lg font-semibold text-zinc-950">
                03. Enable GitHub Actions as the Pages source
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Open your repository on GitHub, navigate to{" "}
                <span className="font-medium text-zinc-950">
                  Settings → Pages
                </span>
                , and set{" "}
                <span className="font-medium text-zinc-950">
                  Build and deployment → Source
                </span>{" "}
                to{" "}
                <span className="font-medium text-zinc-950">
                  GitHub Actions
                </span>
                . The workflow at{" "}
                <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                  .github/workflows/deploy.yml
                </code>{" "}
                will automatically build and publish your site on every push to{" "}
                <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                  main
                </code>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
