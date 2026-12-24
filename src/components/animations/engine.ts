import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Scroll effects. Loaded on demand by motion.tsx, never part of the first page load. */
gsap.registerPlugin(ScrollTrigger);
type Undo = () => void;
const reach = (el: Element, margin: string, fn: () => void): Undo => {
  const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
  return () => io.disconnect();
};
/** Off-screen sections are laid out late (content-visibility), so positions are only measured once a section is near. */
const entrance = (el: HTMLElement, items: HTMLElement[], from: gsap.TweenVars): Undo => {
  if (!items.length) return () => {};
  const c = gsap.context(() => { gsap.set(items, { opacity: 0 }); }, el);
  const stop = reach(items[0], "0px 0px -8% 0px", () => c.add(() => { gsap.fromTo(items, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.55, ease: "back.out(1.5)", stagger: 0.07, clearProps: "opacity,transform" }); }));
  return () => { stop(); c.revert(); };
};
const below = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.95; // what is on screen stays put
const scrub = (el: HTMLElement, fn: () => void): Undo => {
  const c = gsap.context(() => {}, el);
  const stop = reach(el, "300px 0px", () => c.add(fn));
  return () => { stop(); c.revert(); };
};
export const stagger = (el: HTMLElement) => entrance(el, gsap.utils.toArray<HTMLElement>("[data-card]", el).filter(below), { y: 46, scale: 0.95 });
export const pop = (el: HTMLElement) => entrance(el, [el].filter(below), { scale: 0.7 });
export const drift = (el: HTMLElement) => scrub(el, () => {
  gsap.utils.toArray<HTMLElement>("[data-parallax]", el).forEach((x) => gsap.to(x, { yPercent: Number(x.dataset.parallax), ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } }));
});
export const parallax = (el: HTMLElement, amount: number) => scrub(el, () => {
  gsap.fromTo(el.firstElementChild, { yPercent: -amount / 2 }, { yPercent: amount / 2, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
});
