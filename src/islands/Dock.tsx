import { useStore } from '@nanostores/react';
import { quote, rupees, type TattooStyle } from '@/lib/pricing';
import { $idea, fromServer } from '@/lib/store';
import Arrow from './Arrow';

const sizes = [
  { label: 'Small, 2 × 2 in', width: 2, height: 2 },
  { label: 'Palm, 4 × 4 in', width: 4, height: 4 },
  { label: 'Hand, 4 × 6 in', width: 4, height: 6 },
  { label: 'Forearm, 4 × 9 in', width: 4, height: 9 },
  { label: 'Half sleeve, 8 × 12 in', width: 8, height: 12 },
];
const field = 'hidden border-l border-ink/20 px-[18px] md:block md:max-lg:first-of-type:border-0';
const select = '-ml-1 min-h-[26px] w-full scheme-light text-ellipsis font-semibold';

/** The floating "Price your idea" bar. Shares its values with the calculator. */
export default function Dock({ styles, setupFee }: { styles: TattooStyle[]; setupFee: number }) {
  const idea = useStore($idea, fromServer);
  const current = `${idea.width},${idea.height}`;
  const custom = !sizes.some((s) => `${s.width},${s.height}` === current);
  return (
    <form
      aria-label="Quick estimate"
      onSubmit={(e) => { e.preventDefault(); document.dispatchEvent(new CustomEvent('goto', { detail: '#calc' })); }}
      className="grid grid-cols-[1fr_auto_auto] items-center bg-bone py-2 pr-2 pl-[18px] text-ink md:grid-cols-[1fr_1fr_auto] md:pl-1.5 lg:grid-cols-[auto_1fr_1fr_auto_auto] lg:pl-6"
    >
      <p className="font-display text-[1.35rem] font-light leading-none tracking-[-.02em] whitespace-nowrap font-stretch-[87.5%] md:hidden lg:block lg:pr-6 lg:text-[1.6rem]">Price your idea</p>
      <label className={field}>
        <span className="block text-[.86rem] leading-tight">Style</span>
        <select value={idea.style} onChange={(e) => $idea.setKey('style', e.target.value)} className={select}>
          {styles.map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
        </select>
      </label>
      <label className={field}>
        <span className="block text-[.86rem] leading-tight">Size</span>
        <select
          value={current} className={select}
          onChange={(e) => { const [width = 4, height = 6] = e.target.value.split(',').map(Number); $idea.set({ ...idea, width, height }); }}
        >
          {sizes.map((s) => <option key={s.label} value={`${s.width},${s.height}`}>{s.label}</option>)}
          {custom && <option value={current}>{idea.width} × {idea.height} in</option>}
        </select>
      </label>
      <output className="px-3 text-[.96rem] font-semibold whitespace-nowrap tabular-nums md:hidden lg:block lg:px-[22px] lg:text-base">From {rupees(quote(idea, styles, setupFee).low)}</output>
      <button type="submit" className="btn btn-blood max-md:px-4! max-md:[&_svg]:hidden"><span>Estimate</span><Arrow /></button>
    </form>
  );
}
