/** Headline split into letters that land one after another. Screen readers get the whole phrase once. */
export function Letters({ text }: { text: string }) {
  const words = text.split(" "); let n = 0;
  return (
    <><span className="sr-only">{text}</span><span aria-hidden>{words.map((w, i) => <span key={i} className="inline-block whitespace-nowrap">{[...w].map((c, j) => <span key={j} className="land" style={{ animationDelay: `${n++ * 22}ms` }}>{c}</span>)}{i < words.length - 1 && "\u00a0"}</span>)}</span></>
  );
}
