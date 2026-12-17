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
    image: "/images/results/physio-campaign-results.webp",
    width: 1671,
    height: 941,
    alt: "Meta ad for a free stretching masterclass for physios, with its results: 151 leads at $8.03 per lead from $1,212.84 spent, and 49 purchases at $22.70 per purchase from $1,112.11 spent.",
  },
  {
    id: "keto-bar",
    image: "/images/results/keto-bar-campaign-results.webp",
    width: 1536,
    height: 896,
    alt: "Meta ad for the ZoRaw chocolate keto protein bar, with its results: $18.80 ad spend, 5 purchases, $143.79 purchase value, 9 subscriptions and $3.76 per purchase.",
  },
  {
    id: "styling-mentorship",
    image: "/images/results/styling-mentorship-results.webp",
    width: 1536,
    height: 916,
    alt: "Meta ad for Ivanna's fashion styling mentorship, with its results: $57.66 ad spend, 17 leads and a $3.39 cost per lead.",
  },
  {
    id: "self-worth-masterclass",
    image: "/images/results/self-worth-masterclass-results.webp",
    width: 1713,
    height: 918,
    alt: "Meta ad for a free masterclass on self-worth and beauty, with the second of four rows highlighted: 2 purchases at $69.80 each, $994.00 value, 7.12 return on ad spend; 4 at $44.45, $1,941.49, 10.92; 2 at $105.53, $994.00, 4.71; and 1 at $151.04, $497.00, 3.29.",
  },
];
