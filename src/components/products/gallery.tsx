"use client";
import { useState } from "react";
import Image from "next/image";

export function Gallery({ images, colour, name }: { images: { url: string; alt: string }[]; colour: string; name: string }) {
  const [at, setAt] = useState(0);
  const [moved, setMoved] = useState(false);
  const image = images[at];
  const cut = (url: string) => !/-scene\.|\.jpe?g$/.test(url);
  if (!image) return <div className="grid aspect-square place-items-center rounded-panel text-lg font-semibold" style={{ background: colour }}>Photo coming soon</div>;
  return (
    <div>
      <div className="relative isolate aspect-square overflow-hidden rounded-[48px]" style={{ background: colour }}>
        <span aria-hidden className="absolute -bottom-[20%] left-1/2 h-[70%] w-[130%] -translate-x-1/2 rounded-[50%] bg-white/25" />
          <div key={image.url} className={`${moved ? "swap" : ""} absolute ${cut(image.url) ? "cup-shadow inset-[8%] z-0" : "inset-0"}`}>
            <Image src={image.url} alt={image.alt || name} fill loading="eager" fetchPriority="high" quality={65} sizes="(min-width:1280px) 560px, (min-width:768px) 40vw, 78vw" className={cut(image.url) ? "object-contain" : "object-cover"} />
          </div>
      </div>
      {images.length > 1 && <ul className="mt-4 flex gap-3">{images.map((i, n) => <li key={i.url}><button type="button" onClick={() => { setAt(n); setMoved(true); }} aria-label={`Show photo ${n + 1} of ${images.length}`} aria-current={n === at} className={`relative h-20 w-20 overflow-hidden rounded-2xl border-3 transition-colors ${n === at ? "border-grape" : "border-transparent"}`} style={{ background: colour }}><Image src={i.url} alt="" fill sizes="80px" className={cut(i.url) ? "object-contain p-1.5" : "object-cover"} /></button></li>)}</ul>}
    </div>
  );
}
