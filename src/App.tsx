import { useCallback, useEffect, useState } from "react";
import { initSmoothScroll } from "./lib/smooth-scroll";
import { CursorHint } from "./components/CursorHint";
import { ScrollProgress } from "./components/ScrollProgress";
import { ReelLightbox } from "./components/ReelLightbox";
import { ScrollShowcase } from "./components/ScrollShowcase";
import { PortfolioSections } from "./components/PortfolioSections";
import { ResultsScene } from "./components/ResultsScene";
import { ArrivalScene } from "./components/ArrivalScene";
import { ScrollCue } from "./components/ScrollCue";
import TubesCursor from "./components/ui/tubes-cursor";
import { REELS, type Reel } from "./data/reels";

export default function App() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => initSmoothScroll(), []);

  const open = useCallback((reel: Reel) => {
    setActiveIndex(REELS.findIndex((r) => r.id === reel.id));
  }, []);

  const step = useCallback((delta: number) => {
    setActiveIndex((i) => (i === null ? i : (i + delta + REELS.length) % REELS.length));
  }, []);

  return (
    <div className="min-h-screen bg-ink">
      <TubesCursor />
      <ScrollProgress />

      {/* Above the cursor trail's layer, so no section can be painted over. */}
      <main id="top" className="relative z-[1]">
        <ArrivalScene />

        <ResultsScene />

        <ScrollShowcase reels={REELS} onSelect={open}>
          <div className="showcase__copy pointer-events-none relative z-10 flex h-full flex-col items-center justify-between py-24 text-center sm:py-28">
            <div className="px-6">
              <h1 className="text-balance text-4xl font-medium tracking-tight text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.95)] sm:text-6xl">
                Short-form video,
                <br />
                front and centre.
              </h1>
            </div>
            <div className="flex translate-y-16 flex-col items-center gap-3 px-6">
              <ScrollCue />
              <CursorHint />
            </div>
          </div>
        </ScrollShowcase>

        <PortfolioSections />
      </main>

      <ReelLightbox
        reel={activeIndex === null ? null : REELS[activeIndex]}
        onClose={() => setActiveIndex(null)}
        onStep={step}
      />
    </div>
  );
}
