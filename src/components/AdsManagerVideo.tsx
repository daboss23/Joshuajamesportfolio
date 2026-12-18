import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PlayGlass } from "./PlayGlass";

const SRC = "/videos/ads-manager-walkthrough.mp4";
const POSTER = "/thumbs/ads-manager-walkthrough.jpg";
const LABEL = "Screen recording of Meta Ads Manager, moving through ad sets and their results";

/**
 * The Ads Manager screen recording below the campaign examples.
 *
 * Nothing downloads until it is played. From there it has the browser's own
 * controls, apart from full screen: the table text is too small to read in the
 * frame, so that has to work everywhere, and some embedded browsers ignore the
 * built-in button. Ours fills the window itself, then asks for real full
 * screen on top of that.
 */
export function AdsManagerVideo() {
  const inline = useRef<HTMLVideoElement>(null);
  const large = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [started, setStarted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const play = () => {
    setStarted(true);
    // Focus follows the button, which is about to be removed.
    inline.current?.focus({ preventScroll: true });
    inline.current?.play().catch(() => setStarted(false));
  };

  const expand = () => {
    inline.current?.pause();
    dialog.current?.showModal();
    // Full screen is only granted during the click, so the stage has to exist now.
    flushSync(() => setExpanded(true));
    // Optional extra: the dialog already fills the window if this is refused.
    stage.current?.requestFullscreen?.().catch(() => {});
  };

  // Every way out (button, Escape, leaving full screen) closes the dialog, so
  // the tidying up lives in its close event.
  const onClosed = () => {
    const at = large.current?.currentTime;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setExpanded(false);
    if (inline.current && at !== undefined) inline.current.currentTime = at;
  };

  useEffect(() => {
    if (!expanded) return;

    const video = large.current;
    if (video) {
      video.currentTime = inline.current?.currentTime ?? 0;
      video.play().catch(() => {});
    }

    const onFullscreen = () => {
      if (!document.fullscreenElement) dialog.current?.close();
    };
    document.addEventListener("fullscreenchange", onFullscreen);

    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.body.style.overflow = overflow;
    };
  }, [expanded]);

  return (
    <div className={`about-frame ${started ? "is-playing" : ""}`}>
      <video
        ref={inline}
        src={SRC}
        poster={POSTER}
        preload="none"
        playsInline
        controls={started}
        controlsList="nofullscreen nodownload"
        tabIndex={started ? 0 : -1}
        aria-label={LABEL}
      />
      {!started && (
        <>
          <button type="button" className="play-orb" onClick={play} aria-label="Play the Ads Manager walkthrough">
            <PlayGlass />
          </button>
          <div className="visual-caption">
            <span>Campaign walkthrough</span><span>01:29</span>
          </div>
        </>
      )}
      {started && (
        <button type="button" className="video-expand" onClick={expand} aria-label="Open the video full screen">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      <dialog ref={dialog} className="video-dialog" aria-label="Ads Manager walkthrough" onClose={onClosed} data-lenis-prevent>
        {expanded && (
          <div
            ref={stage}
            className="video-stage"
            onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
          >
            <video ref={large} src={SRC} poster={POSTER} controls controlsList="nofullscreen nodownload" playsInline aria-label={LABEL} />
            <button type="button" className="video-close" onClick={() => dialog.current?.close()} aria-label="Close full screen">✕</button>
          </div>
        )}
      </dialog>
    </div>
  );
}
