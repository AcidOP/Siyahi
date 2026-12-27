// GSAP animations. Each section is prepared only as it comes near, so nothing freezes the page while it loads.
// Drifting photos, the hero and the footer name are CSS scroll timelines in src/styles/global.css.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { GalleryMove } from '@/islands/Gallery';
import { calm, lenis, mouse, onLenis, whenQuiet } from './page';

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'none' });

onLenis((instance) => {
  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => instance.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
});

const all = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [...root.querySelectorAll<T>(selector)];

/** Runs once per element when it gets within `margin` of the screen. */
const once = (elements: Element[], margin: string, run: (element: HTMLElement) => void) => {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    run(entry.target as HTMLElement);
  }), { rootMargin: margin });
  elements.forEach((element) => observer.observe(element));
};
const loaded = (img: HTMLImageElement | null) => new Promise<void>((done) => {
  if (!img || img.complete) return done();
  img.addEventListener('load', () => done(), { once: true });
  img.addEventListener('error', () => done(), { once: true });
  setTimeout(done, 4000);
});

// Photos near the screen are fetched first. Once the page is quiet the rest follow in order, so they are ready before
// anyone reaches them, even with a fast scroll or a menu jump. Skipped on data saver and very slow connections.
const fetchNow = (img: HTMLImageElement) => { img.loading = 'eager'; };
once(all('.frame, [data-stack]'), '150% 0px', (box) => all<HTMLImageElement>('img', box).forEach(fetchNow));
whenQuiet(() => {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (connection?.saveData || /2g/.test(connection?.effectiveType ?? '')) return;
  const queue = all<HTMLImageElement>('main img').filter((img) => !img.complete && img.getClientRects().length);
  const next = async (): Promise<void> => {
    const img = queue.shift();
    if (!img) return;
    fetchNow(img);
    await loaded(img);
    return next();
  };
  for (let i = 0; i < 3; i++) void next();
});

if (!calm) {
  const reveal = (frame: Element) => { loaded(frame.querySelector('img')).then(() => frame.classList.add('is-in')); };
  once(all('[data-frame]').filter((frame) => !frame.closest('[data-gallery]')), '0px 0px -4% 0px', reveal);
  // The whole gallery at once: photos further along must not wait until they slide into view
  once(all('[data-gallery]'), '0px', (gallery) => all('[data-frame]', gallery).forEach(reveal));
  once(all('[data-rise=""]'), '0px 0px -10% 0px', (title) => title.classList.add('is-in'));

  // Headings, split into the lines they really wrap to
  once(all('[data-lines]'), '0px 0px -8% 0px', (title) => document.fonts.ready.then(() => {
    SplitText.create(title, {
      type: 'lines', mask: 'lines', linesClass: 'split-line',
      onSplit: (split) => {
        title.classList.add('is-ready');
        gsap.from(split.lines, { yPercent: 120, duration: 1.4, ease: 'expo.out', stagger: 0.12, onComplete: () => split.revert() });
      },
    });
  }));

  // Statement brightens word by word
  once(all('[data-words]'), '30% 0px', (p) => {
    const { words } = SplitText.create(p, { type: 'words' });
    gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.2, scrollTrigger: { trigger: p, start: 'top 86%', end: 'bottom 60%', scrub: 0.4 } });
  });

  // Mandala draws itself once, from the centre out
  once(all('[data-mandala]'), '-15% 0px', (svg) => {
    gsap.fromTo(svg.querySelectorAll('path'), { strokeDasharray: '1 1', strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.09, clearProps: 'strokeDasharray,strokeDashoffset',
    });
    svg.classList.add('is-in');
  });
}

// Gallery: with a mouse, hold it in view while normal scrolling moves it sideways
const pinGallery = () => {
  const box = document.querySelector<HTMLElement>('[data-gallery]')!, rail = box.querySelector<HTMLElement>('[data-rail]')!;
  const span = () => Math.max(0, rail.scrollWidth - rail.clientWidth);
  if (!span()) return;
  rail.setAttribute('data-pinned', '');
  const follow = (self: ScrollTrigger) => { rail.scrollLeft = self.progress * span(); };
  const pin = ScrollTrigger.create({
    trigger: box, start: 'center center', end: () => `+=${span()}`, pin: true, anticipatePin: 1, refreshPriority: 1, onUpdate: follow, onRefresh: follow,
  });
  const move = (e: Event) => {
    const { left, smooth } = (e as CustomEvent<GalleryMove>).detail;
    e.preventDefault();
    const top = pin.start + (left / span()) * (pin.end - pin.start);
    if (lenis) lenis.scrollTo(top, smooth ? { duration: 1.1, force: true } : { immediate: true, force: true });
    else scrollTo({ top, behavior: smooth ? 'smooth' : 'auto' });
  };
  rail.addEventListener('gallery:move', move);
  return () => {
    rail.removeEventListener('gallery:move', move);
    rail.removeAttribute('data-pinned');
  };
};

// Process: each step wipes in the next photo
const wipeSteps = () => {
  const steps = all('[data-step]'), layers = all('[data-layer]');
  const activate = (index: number) => steps.forEach((s, i) => s.toggleAttribute('data-dim', i !== index));
  activate(0);
  steps.forEach((step, i) => {
    ScrollTrigger.create({ trigger: step, start: 'top center', end: 'bottom center', onToggle: (self) => self.isActive && activate(i) });
    if (!i) return;
    const scrollTrigger = { trigger: step, start: 'top 70%', end: 'top 15%', scrub: calm ? true : 0.3 };
    gsap.fromTo(layers[i]!, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', scrollTrigger });
    if (!calm) gsap.fromTo(layers[i]!.querySelector('img'), { scale: 1.14 }, { scale: 1, scrollTrigger });
  });
  return () => steps.forEach((s) => s.removeAttribute('data-dim'));
};

// The gallery goes first: holding it adds height, which moves everything below
whenQuiet(() => {
  const mm = gsap.matchMedia();
  if (!calm && mouse) mm.add('(min-width: 761px)', pinGallery);
  once(all('#process'), '100% 0px', () => { mm.add('(min-width: 761px)', wipeSteps); });
});
