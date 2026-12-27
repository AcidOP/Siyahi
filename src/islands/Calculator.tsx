import { useStore } from '@nanostores/react';
import type { SubmitEvent } from 'react';
import { bud, small, type Ring } from '@/lib/mandala';
import { describe, quote, rupees, type TattooStyle } from '@/lib/pricing';
import { $estimate, $idea, fromServer } from '@/lib/store';
import Arrow from './Arrow';

interface Props { styles: TattooStyle[]; setupFee: number; placements: string[] }

const Ornament = ({ rings }: { rings: Ring[] }) => rings.map((ring, i) => <path key={i} d={ring.d} vectorEffect="non-scaling-stroke" />);

/** One full round in the middle, smaller ones filling the longer side. */
function rounds(w: number, h: number) {
  const tall = h >= w, side = Math.min(w, h) * 0.96, end = (Math.max(w, h) * 0.98) / 2;
  const out = [{ x: 0, y: 0, r: side / 2 }];
  let at = side / 2, r = Math.min(side * 0.3, (end - at) / 2);
  while (r > 5 && out.length < 9) {
    for (const k of [1, -1]) out.push(tall ? { x: 0, y: k * (at + r), r } : { x: k * (at + r), y: 0, r });
    at += r * 2;
    r = Math.min(r * 0.62, (end - at) / 2);
  }
  return out;
}

/** The tattoo beside a bank card (3.37 x 2.13 in), both to the same scale. */
function Scale({ width, height }: { width: number; height: number }) {
  const card = { w: 3.37, h: 2.13 }, gap = 0.8, tallest = Math.max(height, card.h);
  const u = Math.min(540 / (card.w + gap + width), 460 / tallest, 62);
  const left = (620 - (card.w + gap + width) * u) / 2, base = 280 + (tallest * u) / 2;
  const w = width * u, h = height * u, x = left + (card.w + gap) * u;
  return (
    <svg viewBox="0 0 620 560" role="img" aria-label={`A ${width} by ${height} inch tattoo next to a bank card`} className="size-full max-h-[640px] fill-none stroke-bone">
      <rect x={left} y={base - card.h * u} width={card.w * u} height={card.h * u} rx={0.125 * u} strokeWidth="1.2" />
      <path d={`M${left} ${base - card.h * u * 0.74}h${card.w * u}`} strokeWidth={card.h * u * 0.16} strokeOpacity=".28" />
      <rect x={x} y={base - h} width={w} height={h} strokeDasharray="5 6" />
      {rounds(w, h).map((o, i) => (
        <g key={i} transform={`translate(${x + w / 2 + o.x} ${base - h / 2 + o.y}) scale(${o.r / 100})`} strokeWidth="1.2"><Ornament rings={o.r > 26 ? small : bud} /></g>
      ))}
    </svg>
  );
}

export default function Calculator({ styles, setupFee, placements }: Props) {
  const idea = useStore($idea, fromServer);
  const q = quote(idea, styles, setupFee);
  const book = (e: SubmitEvent) => {
    e.preventDefault();
    $estimate.set(describe(idea, styles, setupFee));
    document.dispatchEvent(new CustomEvent('goto', { detail: '#visit' }));
  };
  const slider = (id: 'width' | 'height', label: string, max: number) => (
    <div className="grid grid-cols-[1fr_auto]">
      <label htmlFor={id} className="font-semibold">{label}</label>
      <output htmlFor={id} className="font-semibold">{idea[id]} in</output>
      <input id={id} type="range" min={1} max={max} step={0.5} value={idea[id]} onChange={(e) => $idea.setKey(id, Number(e.target.value))} className="range col-span-2" />
    </div>
  );
  return (
    <form id="calc" onSubmit={book} className="grid items-stretch gap-[clamp(28px,5vw,90px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)]">
      <div className="grid aspect-[1/.92] place-items-center bg-blood md:aspect-auto md:min-h-[440px]"><Scale width={idea.width} height={idea.height} /></div>
      <div className="grid content-center gap-[26px]">
        <fieldset>
          <legend className="mb-3 font-semibold">Style</legend>
          <div className="flex flex-wrap gap-2">
            {styles.map((s) => (
              <label key={s.key} className="relative">
                <input type="radio" name="style" value={s.key} checked={idea.style === s.key} onChange={() => $idea.setKey('style', s.key)} className="peer absolute inset-0 size-full opacity-0" />
                <span className="grid min-h-11 place-items-center border border-ink px-4 font-medium transition-colors duration-300 peer-checked:bg-ink peer-checked:text-bone peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-ink">{s.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {slider('width', 'Width', 12)}
        {slider('height', 'Height', 14)}
        <div className="flex items-center justify-between gap-5 border-y border-ink/25">
          <label htmlFor="placement" className="font-semibold">Placement</label>
          <select id="placement" value={idea.placement} onChange={(e) => $idea.setKey('placement', e.target.value)} className="min-h-[54px] scheme-light text-right font-medium">
            {placements.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div aria-live="polite">
          <p id="price" className="display mb-2 text-[clamp(2.7rem,5vw,4.6rem)] lining-nums">{rupees(q.low)} to {rupees(q.high)}</p>
          <p>About {q.hours} hour{q.hours === 1 ? '' : 's'} of work, {q.sessions > 1 ? `over ${q.sessions} sessions` : 'in one session'}.</p>
        </div>
        <button type="submit" className="btn btn-ink justify-self-stretch md:justify-self-start"><span>Book with this estimate</span><Arrow /></button>
        <p className="max-w-[34em] text-[.94rem]">{rupees(setupFee)} covers drawing and setup. The rest is by the square inch. Your artist confirms the final price before you book.</p>
      </div>
    </form>
  );
}
