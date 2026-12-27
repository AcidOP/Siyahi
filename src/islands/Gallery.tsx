import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';

export interface GalleryMove { left: number; smooth: boolean }

/**
 * Sideways gallery. Swipe on phones; arrows, dragging and the progress line everywhere.
 * With a mouse, src/scripts/motion.ts also pins it so normal scrolling moves it. It then answers
 * "gallery:move" events by scrolling the page, which keeps both positions in step.
 */
export default function Gallery({ label, children }: { label: string; children?: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLElement>(null);
  const drag = useRef({ on: false, x: 0, from: 0, left: 0, speed: 0, frame: 0 });
  const [edge, setEdge] = useState<'start' | 'end' | 'middle'>('start');

  const span = () => rail.current!.scrollWidth - rail.current!.clientWidth;
  const moveTo = (to: number, smooth = false) => {
    const left = Math.min(span(), Math.max(0, to));
    const event = new CustomEvent<GalleryMove>('gallery:move', { detail: { left, smooth }, bubbles: true, cancelable: true });
    if (rail.current!.dispatchEvent(event)) rail.current!.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
    return left;
  };
  const step = (direction: 1 | -1) => {
    cancelAnimationFrame(drag.current.frame);
    moveTo(rail.current!.scrollLeft + direction * rail.current!.clientWidth * 0.6, true);
  };
  const progress = () => {
    const total = span(), { scrollLeft } = rail.current!;
    if (total <= 0) return;
    knob.current!.style.transform = `translateX(${(scrollLeft / total) * (100 / 0.28 - 100)}%)`;
    setEdge(scrollLeft < 2 ? 'start' : scrollLeft > total - 2 ? 'end' : 'middle');
  };

  // Dragging the photos, with a short glide on release
  const glide = () => {
    const d = drag.current;
    d.left = moveTo(d.left - d.speed);
    d.speed *= 0.94;
    if (Math.abs(d.speed) > 0.3) d.frame = requestAnimationFrame(glide);
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button) return;
    cancelAnimationFrame(drag.current.frame);
    const left = rail.current!.scrollLeft;
    drag.current = { on: true, x: e.clientX, from: left, left, speed: 0, frame: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.on) return;
    const next = moveTo(d.from - (e.clientX - d.x));
    d.speed = d.left - next;
    d.left = next;
  };
  const up = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    glide();
  };

  // Clicking or dragging the progress line
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    if (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    if (e.type === 'pointerdown') e.currentTarget.setPointerCapture(e.pointerId);
    cancelAnimationFrame(drag.current.frame);
    const box = line.current!.getBoundingClientRect();
    moveTo(((e.clientX - box.left - box.width * 0.14) / (box.width * 0.72)) * span());
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  };
  useEffect(() => {
    progress();
    return () => cancelAnimationFrame(drag.current.frame);
  }, []);

  const arrow = (direction: 1 | -1, name: string, off: boolean) => (
    <button type="button" aria-label={name} aria-disabled={off} onClick={() => step(direction)} className="btn min-h-12! w-14 justify-center! px-0! aria-disabled:opacity-35">
      <svg viewBox="0 0 28 10" aria-hidden="true" className={direction < 0 ? 'rotate-180' : undefined}><path d="M0 5h26M21.5 1l4.5 4-4.5 4" /></svg>
    </button>
  );

  return (
    <>
      <div className="wrap mb-[clamp(16px,2vw,28px)] flex items-center gap-6 md:gap-10">
        <div ref={line} aria-hidden="true" onPointerDown={seek} onPointerMove={seek} className="flex h-12 flex-1 cursor-pointer touch-none items-center">
          <div className="h-px w-full bg-bone/30"><i ref={knob} className="relative -top-px block h-[3px] w-[28%] bg-bone" /></div>
        </div>
        <div className="flex gap-2">
          {arrow(-1, 'Previous photos', edge === 'start')}
          {arrow(1, 'Next photos', edge === 'end')}
        </div>
      </div>
      <div
        ref={rail} data-rail suppressHydrationWarning /* motion.ts may add data-pinned before React starts */ role="region" aria-label={label} tabIndex={0}
        onScroll={progress} onKeyDown={keys} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onWheel={(e) => { if (rail.current!.hasAttribute('data-pinned') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) moveTo(rail.current!.scrollLeft + e.deltaX); }}
        className="flex cursor-grab items-start gap-[clamp(12px,1.3vw,20px)] overflow-x-auto overscroll-x-contain px-[max(var(--spacing-gut),calc((100vw-1560px)/2+var(--spacing-gut)))] select-none [scrollbar-width:none] active:cursor-grabbing data-[pinned]:overflow-x-hidden"
      >
        {children}
      </div>
    </>
  );
}
