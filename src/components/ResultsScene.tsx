import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { RESULTS } from "../data/results";
import { useSectionEffects } from "../lib/use-section-effects";
import { SplitHeading } from "./SplitHeading";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Empty spots shown until there are this many graphics. Local preview only, so
 * an unfinished slot can never reach the published site.
 */
const SLOTS = 6;
const EMPTY = import.meta.env.DEV ? Math.max(0, SLOTS - RESULTS.length) : 0;

/**
 * The campaign results the arrival dissolves onto.
 *
 * Each graphic's entrance is tied to the wheel rather than fired once: it
 * rises and settles over a good part of a screen of scrolling, at the
 * viewer's own pace.
 */
export function ResultsScene() {
  const root = useRef<HTMLElement>(null);
  useSectionEffects(root);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.utils.toArray<HTMLElement>(".result-card").forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 110, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            ease: "power1.out",
            scrollTrigger: {
              // The grid cell does not move; the card inside it does.
              trigger: card.parentElement,
              start: "top 98%",
              end: "top 40%",
              scrub: 1,
              // Between the pinned arrival above (2) and corridor below (0).
              refreshPriority: 1,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="results" className="results-scene">
      <div className="portfolio-section">
        <SplitHeading eyebrow="What I do">Meta ads and results</SplitHeading>
        <div className="results-grid">
          {RESULTS.map((result) => (
            <div key={result.id}>
              {/* Opens full size: the figures are small on a phone. */}
              <a className="result-card" href={result.image} target="_blank" rel="noreferrer">
                <img src={result.image} width={result.width} height={result.height} alt={result.alt} />
              </a>
            </div>
          ))}
          {Array.from({ length: EMPTY }, (_, i) => (
            <div key={`empty-${i}`}>
              <div className="result-card result-card--empty">
                <span>Ad result {RESULTS.length + i + 1}</span>
                <small>Your image goes here</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
