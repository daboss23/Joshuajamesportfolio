export type Result = {
  /** Stable id, used as the React key. */
  id: string;
  /** Ad and results graphic, served from /public. */
  image: string;
  width: number;
  height: number;
  /** Spells out the figures in the graphic for anyone who cannot see it. */
  alt: string;
};

/** Meta ads results, in display order. Add an entry per campaign graphic. */
export const RESULTS: Result[] = [
  {
    id: "physio-masterclass",
    image: "/images/results/physio-masterclass.webp",
    width: 1536,
    height: 1024,
    alt: "Meta ad for a free stretching masterclass for physios, with its results: 151 leads at $8.03 per lead from $1,212.84 spent, and 49 purchases at $22.70 per purchase from $1,112.11 spent.",
  },
];
