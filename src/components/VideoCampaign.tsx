import { useRef, useState } from "react";
import { PlayGlass } from "./PlayGlass";

type Result = { spend: number; purchases: number; value: number };

// Store monetary inputs in cents. Both zero-revenue rows count towards total spend.
const switchResults: Result[] = [
  { spend: 93617, purchases: 49, value: 423661 },
  { spend: 461009, purchases: 135, value: 1133253 },
  { spend: 247034, purchases: 43, value: 431892 },
  { spend: 308, purchases: 0, value: 0 },
  { spend: 21301, purchases: 0, value: 0 },
  { spend: 11033, purchases: 2, value: 21777 },
  { spend: 59896, purchases: 14, value: 91910 },
  { spend: 483725, purchases: 150, value: 1236829 },
];

const currency = new Intl.NumberFormat("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const money = (cents: number) => "$" + currency.format(cents / 100);
const roas = (row: Result) => row.value / row.spend;
const metrics = (row: Result) => [
  money(row.spend),
  row.purchases.toString(),
  row.purchases ? money(row.spend / row.purchases) : "—",
  money(row.value),
  roas(row).toFixed(2) + "×",
];

const columns = ["Spend", "Purchases", "CPA", "Purchase value", "ROAS"];

function CampaignResults({ rows }: { rows: Result[] }) {
  const best = rows.reduce((a, b) => roas(a) >= roas(b) ? a : b);
  const total = rows.reduce((a, b) => ({
    spend: a.spend + b.spend,
    purchases: a.purchases + b.purchases,
    value: a.value + b.value,
  }));
  return (
    <div className="min-w-0 self-center tabular-nums">
      <h3 className="text-center text-2xl font-black uppercase italic tracking-tight sm:text-4xl">
        Campaign <span className="text-orange-400">results</span>
      </h3>
      <dl className="my-5 grid grid-cols-3 border-t border-fuchsia-400/70 pt-4 text-center font-bold italic">
        {[
          ["Best ROAS", roas(best).toFixed(2) + "×"],
          ["Purchases", best.purchases],
          ["Purchase value", money(best.value)],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-xs text-orange-400 sm:text-base">{label}</dt>
            <dd className="text-xl max-[370px]:text-base leading-tight tracking-tight sm:text-3xl xl:text-4xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="overflow-x-auto rounded-xl border border-violet-300">
        <table className="w-full text-right text-[clamp(0.65rem,2.8vw,0.875rem)] leading-tight text-zinc-950 [&_td]:px-1 [&_td]:py-2 [&_th]:px-1 [&_th]:py-2 max-[370px]:[&_td]:px-0.5 max-[370px]:[&_th]:px-0.5 sm:[&_td]:px-2 sm:[&_th]:px-2 xl:[&_td]:px-3 xl:[&_th]:px-3">
          <caption className="sr-only">Switch Nutrition results. CPA is cost per purchase. ROAS is return on ad spend.</caption>
          <thead className="bg-zinc-200"><tr>
            {columns.map(label => <th key={label} scope="col">{label}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-zinc-200 bg-white">
            {rows.map((row, index) => (
              <tr key={index} className={row === best ? "bg-orange-200 font-bold" : "even:bg-zinc-50"}>
                {metrics(row).map((value, i) => <td key={columns[i]}>
                  {row === best && i === 0 && <span className="sr-only">Best ROAS. </span>}
                  {value}
                </td>)}
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-violet-950 font-bold text-white">
            <tr><th colSpan={5} scope="rowgroup" className="text-left text-xs text-violet-200">All {rows.length} rows combined</th></tr>
            <tr>{metrics(total).map((value, i) => <td key={columns[i]}>{value}</td>)}</tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export function SwitchCampaign() {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = "/videos/switch-keto.mp4";
  return (
    <article aria-label="Switch Nutrition Keto Switch" className="reveal motion-safe:[&:not(:hover,:focus-within):has(video:not([controls]))]:animate-[resultFloat_6s_ease-in-out_infinite_alternate] [--float:10px] grid items-center gap-6 rounded-3xl border border-fuchsia-400/80 bg-gradient-to-br from-violet-950/80 via-black to-purple-950/60 p-3 max-[370px]:p-1.5 max-[370px]:-mx-2 shadow-[0_0_30px_#a855f744,inset_0_0_12px_#d946ef44] sm:p-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8">
      <div className="relative mx-auto aspect-square w-full max-w-xl overflow-hidden rounded-2xl border border-fuchsia-200 bg-black shadow-[0_0_14px_#db36fb88]">
        <video tabIndex={started ? 0 : -1} ref={player} className="size-full object-contain" aria-label="Switch Nutrition – Keto Switch" playsInline
          controls={started} preload="none" poster="/thumbs/switch-keto.jpg" src={src}
          onError={() => setFailed(true)} onEnded={() => setStarted(false)} />
        {!started && !failed && (
          <button type="button" aria-label="Play Switch Nutrition ad, 3 minutes 3 seconds"
            className="group absolute inset-0 grid cursor-pointer place-items-center bg-black/10 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-cyan-300"
            onClick={() => {
              setStarted(true);
              const video = player.current;
              video?.focus();
              video?.play().catch(() => setStarted(false));
            }}>
            <PlayGlass className="bg-black/50" />
            <span className="absolute right-3 top-[24%] rounded-md bg-black/80 px-2 py-1 text-xs">3:03</span>
          </button>
        )}
        {failed && <a className="absolute inset-x-0 bottom-0 bg-black p-4 text-center underline" href={src}>Open the Switch Nutrition video</a>}
      </div>
      <CampaignResults rows={switchResults} />
    </article>
  );
}
