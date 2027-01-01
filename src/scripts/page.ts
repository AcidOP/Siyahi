// Header, menu, in-page links and the floating estimate bar.
import type Lenis from "lenis";
import { $artist, $idea, $topic } from "@/lib/store";

const root = document.documentElement;
const find = <T extends HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Runs once the page has loaded and the browser has a quiet moment. */
export const whenQuiet = (run: () => void) => {
  const idle = () =>
    "requestIdleCallback" in window
      ? requestIdleCallback(run, { timeout: 1500 })
      : setTimeout(run, 200);
  if (document.readyState === "complete") idle();
  else addEventListener("load", idle, { once: true });
};

// Smooth scrolling starts after loading. Until then the browser's own scrolling, which never waits for scripts, is used.
export let lenis: Lenis | null = null;
const waiting: ((instance: Lenis) => void)[] = [];
export const onLenis = (run: (instance: Lenis) => void) => {
  if (lenis) run(lenis);
  else waiting.push(run);
};
if (!calm && mouse)
  whenQuiet(async () => {
    const { default: Smooth } = await import("lenis");
    lenis = new Smooth({ lerp: 0.09 });
    waiting.forEach((run) => run(lenis!));
  });

const goTo = (selector: string) => {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return;
  const top =
    selector === "#top"
      ? 0
      : target.getBoundingClientRect().top +
        scrollY -
        (target.matches("section") ? 0 : 40);
  if (lenis) lenis.scrollTo(top, { duration: 1.6, force: true });
  else scrollTo({ top, behavior: calm ? "auto" : "smooth" });
};
document.addEventListener("goto", (e) =>
  goTo((e as CustomEvent<string>).detail),
);

const burger = find<HTMLButtonElement>("#burger");
const setMenu = (open: boolean) => {
  root.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.textContent = open ? "Close" : "Menu";
  document.body.style.overflow = open ? "hidden" : "";
  if (open) lenis?.stop();
  else lenis?.start();
};
burger.addEventListener("click", () =>
  setMenu(!root.classList.contains("open")),
);
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !root.classList.contains("open")) return;
  setMenu(false);
  burger.focus();
});

document.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link || link.hash === "#main") return;
  e.preventDefault();
  if (root.classList.contains("open")) setMenu(false);
  const { style, artist, topic } = link.dataset;
  if (style) $idea.setKey("style", style);
  if (artist) $artist.set(artist);
  if (topic) $topic.set(topic);
  goTo(link.hash);
  history.replaceState(null, "", link.hash);
});

const bar = find("#bar");
const dock = document.querySelector<HTMLElement>("#dock");
const estimate = document.querySelector<HTMLElement>("#estimate");
const visit = document.querySelector<HTMLElement>("#visit");

let last = scrollY,
  down = false,
  queued = false;

const update = () => {
  queued = false;
  const y = scrollY,
    h = innerHeight;

  if (Math.abs(y - last) > 5) {
    down = y > last;
    last = y;
    bar.toggleAttribute("data-up", down && y > h * 0.6);
  }

  bar.toggleAttribute("data-solid", y > h * 0.7);

  const e = estimate?.getBoundingClientRect();
  const nearEstimate = e ? e.top < h * 0.75 && e.bottom > h * 0.4 : false;
  const nearVisit = visit ? visit.getBoundingClientRect().top < h * 0.8 : false;

  dock?.toggleAttribute(
    "data-away",
    (down && y > h * 0.5) || nearEstimate || nearVisit,
  );
};

addEventListener(
  "scroll",
  () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  },
  { passive: true },
);
update();
