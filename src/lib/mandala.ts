// Fine-line ornament. Each ring of petals or dots is one path with many equal parts, so a whole
// mandala is about 16 elements instead of 270. `parts` lets every part be drawn at the same time.
export interface Ring { d: string; parts: number }
const n = (v: number) => Math.round(v * 10) / 10;
const circle = (cx: number, cy: number, r: number) => `M${n(cx + r)} ${n(cy)}a${r} ${r} 0 1 1 ${-2 * r} 0a${r} ${r} 0 1 1 ${2 * r} 0`;
const around = (parts: number, draw: (angle: number) => string): Ring =>
  ({ parts, d: Array.from({ length: parts }, (_, i) => draw((i / parts) * Math.PI * 2)).join('') });

const petals = (parts: number, inner: number, outer: number, spread: number) => around(parts, (a) => {
  const s = (spread * Math.PI) / parts, mid = inner + (outer - inner) * 0.55, tip = mid + (outer - inner) * 0.2;
  const p = (r: number, t: number) => `${n(Math.cos(t) * r)} ${n(Math.sin(t) * r)}`;
  return `M${p(inner, a)}C${p(mid, a - s)} ${p(tip, a - s)} ${p(outer, a)}C${p(tip, a + s)} ${p(mid, a + s)} ${p(inner, a)}`;
});
const rings = (...radii: number[]): Ring[] => radii.map((r) => ({ parts: 1, d: circle(0, 0, r) }));
const dots = (parts: number, radius: number, r: number) => around(parts, (a) => circle(Math.cos(a + Math.PI / parts) * radius, Math.sin(a + Math.PI / parts) * radius, r));

export const large: Ring[] = [
  petals(12, 40, 130, 1.4), ...rings(40, 138), petals(24, 138, 225, 1.3), petals(24, 138, 200, 0.7), ...rings(232, 242), dots(48, 254, 4),
  petals(24, 266, 365, 1.1), petals(24, 266, 330, 0.55), ...rings(372), petals(48, 372, 440, 1.2), dots(48, 452, 3), ...rings(470, 480),
];
export const small: Ring[] = [petals(8, 10, 34, 1.5), ...rings(10, 37), petals(16, 37, 66, 1.3), ...rings(69), petals(16, 69, 97, 1), dots(16, 90, 2.2), ...rings(99)];
export const bud: Ring[] = [petals(8, 14, 96, 1.2), ...rings(14, 99)];
