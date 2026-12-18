import { useEffect } from "react";
import { initSmoothScroll } from "./lib/smooth-scroll";
import { ScrollProgress } from "./components/ScrollProgress";
import { PortfolioSections } from "./components/PortfolioSections";
import { ResultsScene } from "./components/ResultsScene";
import { ArrivalScene } from "./components/ArrivalScene";
import TubesCursor from "./components/ui/tubes-cursor";

export default function App() {
  useEffect(() => initSmoothScroll(), []);

  return (
    <div className="min-h-screen bg-ink">
      <TubesCursor />
      <ScrollProgress />
      <main id="top" className="relative z-[1]">
        <ArrivalScene />
        <ResultsScene />
        <PortfolioSections />
      </main>
    </div>
  );
}
