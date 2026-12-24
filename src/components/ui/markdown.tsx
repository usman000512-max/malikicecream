import { Fragment } from "react";
/** Small, safe subset for editor content: ## headings, lists, **bold** and paragraphs. No raw HTML. */
const bold = (t: string) => t.split(/\*\*(.+?)\*\*/).map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>));
export function Markdown({ text }: { text: string }) {
  return <div className="prose text-lg">{text.replace(/\r/g, "").split(/\n{2,}/).map((block, i) => {
    const lines = block.trim().split("\n");
    if (/^#{2,3} /.test(block)) return <h2 key={i}>{block.replace(/^#+ /, "")}</h2>;
    if (lines.every((l) => /^[-*] /.test(l))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{bold(l.slice(2))}</li>)}</ul>;
    if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={i}>{lines.map((l, j) => <li key={j}>{bold(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
    return <p key={i}>{bold(lines.join(" "))}</p>;
  })}</div>;
}
