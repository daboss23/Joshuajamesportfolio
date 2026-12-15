import { useEffect, type RefObject } from "react";

/** Entrance reveals and pointer-tracked panel sheen for everything in `rootRef`. */
export function useSectionEffects(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-visible");
      }),
      { threshold: 0.14, rootMargin: "0px 0px -5%" },
    );

    root.querySelectorAll(".reveal").forEach((node) => observer.observe(node));

    /**
     * Moves each glass panel's sheen to sit under the pointer. One delegated
     * listener rather than a handler per card, and the write is deferred to the
     * next frame so a fast sweep across a grid of cards costs one style flush
     * instead of one per pointer event.
     */
    let queued: HTMLElement | null = null;
    let point = { x: 50, y: 0 };
    let frame = 0;

    const paint = () => {
      frame = 0;
      if (!queued) return;
      queued.style.setProperty("--mx", `${point.x}%`);
      queued.style.setProperty("--my", `${point.y}%`);
    };

    const onPointerMove = (event: PointerEvent) => {
      const panel = (event.target as HTMLElement | null)?.closest<HTMLElement>(".glass-panel");
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      queued = panel;
      point = {
        x: ((event.clientX - rect.left) / rect.width) * 100,
        y: ((event.clientY - rect.top) / rect.height) * 100,
      };
      if (!frame) frame = requestAnimationFrame(paint);
    };

    root.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      observer.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, [rootRef]);
}
