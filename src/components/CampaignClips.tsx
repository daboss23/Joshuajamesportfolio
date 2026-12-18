import { useCallback, useState } from "react";
import { REELS } from "../data/reels";
import { PlayGlass } from "./PlayGlass";
import { ReelLightbox } from "./ReelLightbox";
import { ReelPoster } from "./ReelPoster";

const formats: Record<string, string> = {
  "cosmic-clean-9000": "AI video ad",
  "project-369": "Social campaign",
  "iwon-organics": "TikTok",
};
const clips = REELS.filter((reel) => formats[reel.id]);

export function CampaignClips({ onOpen }: { onOpen: () => void }) {
  const [active, setActive] = useState<number | null>(null);
  const close = useCallback(() => setActive(null), []);
  const step = useCallback((delta: number) => {
    setActive((index) => index === null ? null : (index + delta + clips.length) % clips.length);
  }, []);

  return (
    <>
      <h3 id="campaign-clips-title" className="reveal mt-16 mb-8 text-center font-serif text-3xl tracking-tight sm:mt-20 sm:mb-10 sm:text-4xl lg:text-5xl">
        AI ADS &amp; Content
      </h3>
      <div
        className="reveal grid grid-cols-2 gap-3 sm:gap-4 md:-mx-[min(3vw,3rem)] md:flex"
        role="group"
        aria-labelledby="campaign-clips-title"
      >
        {clips.map((clip, index) => {
          const title = clip.client ?? clip.title;
          const square = clip.aspectRatio === "1:1";
          // Divide the available width in proportion to the videos for a common frame height.
          const layout = square ? "col-span-2 md:flex-[16_1_0%]" : "md:flex-[9_1_0%]";
          return (
            <button
              key={clip.id}
              type="button"
              className={`glass-panel group flex min-w-0 cursor-pointer flex-col items-center gap-3 rounded-[1.25rem] p-2 pt-4 text-center focus-visible:outline-2 focus-visible:outline-cyan-300 sm:gap-4 sm:p-3 sm:pt-5 lg:p-4 lg:pt-6 ${layout}`}
              onClick={() => {
                onOpen();
                setActive(index);
              }}
              aria-label={`Play ${title} ${formats[clip.id]}`}
              aria-haspopup="dialog"
            >
              <span>
                <span className="block text-[0.56rem] font-semibold uppercase tracking-[0.16em] text-cyan-200 sm:text-[0.65rem]">
                  {formats[clip.id]}
                </span>
                <span className="mt-1 block font-serif text-[clamp(1rem,4.6vw,1.375rem)] leading-tight tracking-tight md:text-[clamp(1.25rem,2.4vw,1.875rem)]">
                  {title}
                </span>
              </span>
              <span className={`relative mt-auto grid w-full place-items-center overflow-hidden rounded-xl bg-black ${square ? "aspect-square" : "aspect-[9/16]"}`}>
                <ReelPoster reel={clip} className="absolute inset-0 size-full object-contain" />
                <PlayGlass className="size-12! bg-black/35 sm:size-14! lg:size-16!" />
              </span>
            </button>
          );
        })}
      </div>
      <ReelLightbox reel={active === null ? null : clips[active]} onClose={close} onStep={step} />
    </>
  );
}
