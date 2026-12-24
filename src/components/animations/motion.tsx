"use client";
import { useEffect, useRef } from "react";

type Engine = typeof import("./engine");
let engine: Promise<Engine> | null = null;
/** GSAP downloads when someone starts to use the page, or once it has been idle for a while. */
const ready = () => (engine ??= new Promise<void>((go) => {
  const events = ["scroll", "pointermove", "pointerdown", "keydown", "touchstart"] as const;
  const start = () => { events.forEach((e) => removeEventListener(e, start)); clearTimeout(timer); go(); };
  const timer = setTimeout(start, 6000);
  events.forEach((e) => addEventListener(e, start, { passive: true, once: true }));
}).then(() => import("./engine")));

function useEngine(run: (engine: Engine, el: HTMLElement) => () => void, key?: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let undo: (() => void) | undefined, live = true;
    ready().then((e) => { if (live && ref.current) undo = run(e, ref.current); });
    return () => { live = false; undo?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ref;
}
/** Staggers [data-card] children in as the group scrolls into view. */
export function Stagger({ children, className, id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <div ref={useEngine((e, el) => e.stagger(el), id)} className={className}>{children}</div>;
}
/** Moves [data-parallax] children at their own speed while the section scrolls away. */
export function HeroStage({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div ref={useEngine((e, el) => e.drift(el))} className={className}>{children}</div>;
}
/** Moves an image a little slower than the page. */
export function Parallax({ children, className = "", amount = 12 }: { children: React.ReactNode; className?: string; amount?: number }) {
  return <div ref={useEngine((e, el) => e.parallax(el, amount))} className={`overflow-hidden ${className}`}>{children}</div>;
}
/** One springy entrance for a single element. */
export function Pop({ children, className, rotate = 0 }: { children: React.ReactNode; className?: string; rotate?: number }) {
  return <div ref={useEngine((e, el) => e.pop(el))} className={className} style={rotate ? { rotate: `${rotate}deg` } : undefined}>{children}</div>;
}
