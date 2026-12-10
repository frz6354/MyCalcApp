import { LandPriceCalculator } from "@/components/LandPriceCalculator";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0">
            Land Price Calculator
          </h1>
        </div>
      </header>

      <main className="flex-1">
        <LandPriceCalculator />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>Land Price Calculator</span>
          <span>Base rate saved automatically on this device</span>
        </div>
      </footer>
    </div>
  );
}
