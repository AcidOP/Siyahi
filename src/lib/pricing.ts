export interface TattooStyle { key: string; name: string; rate: number }
export interface Idea { style: string; width: number; height: number; placement: string }

const toHundred = (n: number) => Math.round(n / 100) * 100;
export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN');

/** Setup fee plus a price per square inch, shown as a range because every design differs. */
export function quote(idea: Idea, styles: TattooStyle[], setupFee: number) {
  const style = styles.find((s) => s.key === idea.style) ?? styles[0]!;
  const area = idea.width * idea.height;
  const base = setupFee + area * style.rate;
  const hours = Math.max(1, Math.round((area / 7) * 2) / 2);
  return { style, low: toHundred(base * 0.92), high: toHundred(base * 1.12), hours, sessions: Math.ceil(hours / 5) };
}

export function describe(idea: Idea, styles: TattooStyle[], setupFee: number) {
  const q = quote(idea, styles, setupFee);
  return `${q.style.name}, ${idea.width} × ${idea.height} in, ${idea.placement.toLowerCase()}, about ${rupees(q.low)} to ${rupees(q.high)}`;
}
