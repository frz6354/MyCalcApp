"use client";

import { useState } from "react";
import { Check, Copy, RotateCcw } from "lucide-react";
import { GREETINGS, formatGreeting, type GreetingLocale } from "@/data/greetings";

export function HelloWorldHero() {
  const [selectedLocale, setSelectedLocale] = useState<GreetingLocale>(GREETINGS[0]);
  const [customName, setCustomName] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);

  const greetingText = formatGreeting(selectedLocale, customName);
  const effectiveTarget = customName.trim() || selectedLocale.defaultTarget;

  async function handleCopyGreeting() {
    try {
      await navigator.clipboard.writeText(greetingText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  const snippet = `import { formatGreeting } from "@/data/greetings";

export function buildMessage(): string {
  return formatGreeting(
    { code: "${selectedLocale.code}", language: "${selectedLocale.language}" },
    "${effectiveTarget.replace(/"/g, '\\"')}"
  );
}

// Output: "${greetingText}"`;

  return (
    <section
      id="greeting"
      className="pt-14 pb-20 lg:pt-20 lg:pb-24 border-b border-zinc-200"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-zinc-500 mb-6">
          <span>Next.js 15</span>
          <span aria-hidden="true">·</span>
          <span>TypeScript</span>
          <span aria-hidden="true">·</span>
          <span>Static Export</span>
          <span aria-hidden="true">·</span>
          <span>GitHub Pages Ready</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <h1
                dir={selectedLocale.direction}
                className="font-display font-bold tracking-tight text-zinc-950 leading-[1.06] text-balance"
                style={{ fontSize: "clamp(2.5rem, 5.2vw, 4.5rem)" }}
              >
                {greetingText}
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                A type-safe Next.js App Router website compiled to pure static
                HTML, CSS, and JavaScript for direct publishing on GitHub Pages.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#deploy"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Deploy to GitHub Pages
                </a>
                <button
                  type="button"
                  onClick={handleCopyGreeting}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-zinc-900 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:border-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-zinc-500" aria-hidden="true" />
                      <span>Copy Greeting</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-zinc-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label
                  htmlFor="recipient-input"
                  className="text-sm font-medium text-zinc-900"
                >
                  Personalize greeting
                </label>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    id="recipient-input"
                    type="text"
                    value={customName}
                    onChange={(event) => setCustomName(event.target.value)}
                    placeholder={`Default: ${selectedLocale.defaultTarget}`}
                    maxLength={32}
                    className="w-full sm:w-60 px-3.5 py-2 text-sm bg-white text-zinc-950 placeholder:text-zinc-400 border border-zinc-200 rounded-lg focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15 transition-colors"
                  />
                  {customName.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCustomName("")}
                      aria-label="Reset recipient name"
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-950 bg-white border border-zinc-200 rounded-lg hover:border-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Select greeting language"
                className="flex flex-wrap items-center gap-1.5 p-1 bg-zinc-100 rounded-lg"
              >
                {GREETINGS.map((locale) => {
                  const isActive = locale.code === selectedLocale.code;
                  return (
                    <button
                      key={locale.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedLocale(locale)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? "bg-white text-zinc-950 shadow-xs"
                          : "text-zinc-600 hover:text-zinc-950"
                      }`}
                    >
                      {locale.language}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="w-full bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-4 border-b border-zinc-100 pb-4">
                  <h2 className="font-display text-lg font-semibold text-zinc-950">
                    Active Locale
                  </h2>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    ISO 639-1 · {selectedLocale.code}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                  <div>
                    <dt className="text-xs text-zinc-500 mb-1">Language</dt>
                    <dd className="font-medium text-zinc-950">
                      {selectedLocale.language}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500 mb-1">Writing System</dt>
                    <dd className="font-medium text-zinc-950">
                      {selectedLocale.script}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-zinc-500 mb-1">Pronunciation</dt>
                    <dd className="font-mono text-xs text-zinc-700">
                      {selectedLocale.pronunciation}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-zinc-100">
                <p className="text-xs font-medium text-zinc-500 mb-2.5">
                  TypeScript Expression
                </p>
                <pre className="bg-zinc-950 text-zinc-100 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed">
                  <code>{snippet}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
