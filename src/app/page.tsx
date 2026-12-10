import { ConfigInspector } from "@/components/ConfigInspector";
import { DeployGuide } from "@/components/DeployGuide";
import { HelloWorldHero } from "@/components/HelloWorldHero";

export default function HomePage() {
  return (
    <div id="top" className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-[#FAFAFA]/95 backdrop-blur-xs border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-semibold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            Hello World
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
          >
            <a
              href="#greeting"
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Greeting
            </a>
            <a
              href="#architecture"
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Architecture
            </a>
            <a
              href="#configuration"
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Configuration
            </a>
            <a
              href="#deploy"
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Deploy
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="#deploy"
              className="px-4 py-2 text-xs font-medium text-white bg-zinc-950 rounded-lg hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Publish Guide
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <HelloWorldHero />

        <section id="architecture" className="py-20 border-b border-zinc-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 text-balance mb-3">
                Built for Clean Static Delivery
              </h2>
              <p className="text-base text-zinc-600 leading-relaxed">
                Structured with Next.js App Router and strict TypeScript so the
                entire site compiles into fast static assets with zero runtime
                server requirements.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <article className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-zinc-950">
                    01. Zero-Server Static Export
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                    Configured with{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      output: &quot;export&quot;
                    </code>{" "}
                    and{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      public/.nojekyll
                    </code>
                    . Running{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      npm run build
                    </code>{" "}
                    emits pre-rendered HTML and optimized bundles directly to{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      ./out
                    </code>
                    .
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 font-mono tabular-nums">
                  <span>Output: ./out</span>
                  <span aria-hidden="true">·</span>
                  <span>Trailing Slash: true</span>
                  <span aria-hidden="true">·</span>
                  <span>Jekyll Bypass: .nojekyll</span>
                </div>
              </article>

              <article className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-semibold text-zinc-950">
                    02. Strict TypeScript
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                    All components, locale records, and Next.js configuration
                    are authored in TypeScript with strict mode enabled for
                    predictable refactoring and compile-time safety.
                  </p>
                </div>
                <div className="pt-4 border-t border-zinc-100 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 font-mono">
                  <span>tsconfig strict: true</span>
                  <span aria-hidden="true">·</span>
                  <span>App Router</span>
                </div>
              </article>

              <article className="lg:col-span-12 bg-white border border-zinc-200 rounded-xl p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <h3 className="font-display text-xl font-semibold text-zinc-950">
                    03. Automatic Base Path Detection on GitHub Actions
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                    The bundled workflow inspects your repository name at build
                    time—setting{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      NEXT_PUBLIC_BASE_PATH
                    </code>{" "}
                    automatically for project repositories while serving from{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      /
                    </code>{" "}
                    for root{" "}
                    <code className="font-mono text-xs text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded">
                      username.github.io
                    </code>{" "}
                    sites and local development.
                  </p>
                </div>
                <a
                  href="#configuration"
                  className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-zinc-900 bg-zinc-50 border border-zinc-200 rounded-lg hover:bg-zinc-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Inspect Workflow
                </a>
              </article>
            </div>
          </div>
        </section>

        <ConfigInspector />
        <DeployGuide />
      </main>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
            <span className="font-display font-semibold text-zinc-950">
              Hello World
            </span>
            <span aria-hidden="true">·</span>
            <a
              href={
                process.env.NEXT_PUBLIC_SITE_URL ||
                (process.env.NEXT_PUBLIC_BASE_PATH === undefined
                  ? "https://frz6354.github.io/hello-world-nextjs/"
                  : process.env.NEXT_PUBLIC_BASE_PATH === ""
                    ? "https://frz6354.github.io/"
                    : `https://frz6354.github.io${process.env.NEXT_PUBLIC_BASE_PATH}/`)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-blue-700 hover:underline"
            >
              {(
                process.env.NEXT_PUBLIC_SITE_URL ||
                (process.env.NEXT_PUBLIC_BASE_PATH === undefined
                  ? "https://frz6354.github.io/hello-world-nextjs"
                  : process.env.NEXT_PUBLIC_BASE_PATH === ""
                    ? "https://frz6354.github.io"
                    : `https://frz6354.github.io${process.env.NEXT_PUBLIC_BASE_PATH}`)
              ).replace(/^https?:\/\//, "")}
            </a>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-zinc-500">
            <a href="#greeting" className="hover:text-zinc-950 transition-colors">
              Greeting
            </a>
            <a href="#architecture" className="hover:text-zinc-950 transition-colors">
              Architecture
            </a>
            <a href="#configuration" className="hover:text-zinc-950 transition-colors">
              Configuration
            </a>
            <a href="#deploy" className="hover:text-zinc-950 transition-colors">
              Deploy
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
