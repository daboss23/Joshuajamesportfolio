import { useEffect, useRef } from "react";
import type { Reel } from "../data/reels";

type Props = {
  reel: Reel | null;
  onClose: () => void;
  onStep: (delta: number) => void;
};

export function ReelLightbox({ reel, onClose, onStep }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  const open = reel !== null;
  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    modal.showModal();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") onStep(1);
      if (e.key === "ArrowLeft") onStep(-1);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      modal.close();
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onStep]);

  if (!reel) return null;

  // Reserve space above and below the film for the title and navigation.
  const square = reel.aspectRatio === "1:1";
  const playerWidth = square
    ? "w-[min(100%,760px,calc(100dvh-9rem))]"
    : "w-[min(100%,420px,calc((100dvh-9rem)*9/16))]";

  return (
    <dialog
      ref={dialog}
      aria-label={reel.title}
      className="fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-3 text-chalk backdrop:bg-black/85 backdrop:backdrop-blur-md open:grid open:place-items-center"
      onCancel={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      data-lenis-prevent
    >
      <div className={`flex flex-col gap-3 ${playerWidth}`}>
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-base font-medium">{reel.client ?? reel.title}</p>
          <NavButton label="Close" onClick={onClose}>✕</NavButton>
        </div>
        <div className={`relative w-full overflow-hidden rounded-2xl bg-black shadow-2xl ${square ? "aspect-square" : "aspect-[9/16]"}`}>
          {reel.videoSrc ? (
            <video
              key={reel.id}
              aria-label={reel.title}
              src={reel.videoSrc}
              poster={reel.poster}
              controls
              autoPlay
              playsInline
              loop
              className="h-full w-full object-contain"
            />
          ) : reel.driveId ? (
            <iframe
              key={reel.id}
              src={`https://drive.google.com/file/d/${reel.driveId}/preview?autoplay=1`}
              title={reel.title}
              allow="autoplay; encrypted-media; fullscreen"
              allowFullScreen
              className="size-full border-0"
            />
          ) : (
            <div className="grid h-full place-items-center p-6 text-center text-sm text-mute">
              No video set for “{reel.title}”. Add a <code>videoSrc</code> or{" "}
              <code>driveId</code> in <code>src/data/reels.ts</code>.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <NavButton label="Previous reel" onClick={() => onStep(-1)}>←</NavButton>
          {reel.driveId && (
            <a href={`https://drive.google.com/file/d/${reel.driveId}/view`} target="_blank" rel="noreferrer" className="text-xs text-cyan-200 hover:underline">
              Open in Drive ↗
            </a>
          )}
          <NavButton label="Next reel" onClick={() => onStep(1)}>→</NavButton>
        </div>
      </div>
    </dialog>
  );
}

function NavButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border border-white/15 text-chalk transition-colors hover:bg-white/10"
    >
      {children}
    </button>
  );
}
