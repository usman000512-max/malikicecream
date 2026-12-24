/** The brand's liquid edge: `from` melts down over whatever comes next (`to`). */
const EDGE: [number, number][] = [[0, 40], [84, 62], [168, 30], [232, 108], [300, 36], [410, 54], [516, 24], [590, 80], [660, 32], [800, 58], [926, 26], [1004, 124], [1080, 36], [1190, 52], [1270, 28], [1340, 92], [1404, 36], [1440, 40]];
const edge = EDGE.slice(1).reduce((d, [x, y], i) => { const [px, py] = EDGE[i]; const m = (px + x) / 2; return `${d} C${m} ${py} ${m} ${y} ${x} ${y}`; }, "");
const path = `M0 0 V${EDGE[0][1]}${edge} V0 Z`;
const under = `M0 131 V${EDGE[0][1]}${edge} V131 Z`;

export function Drip({ from, to = "transparent", flip = false }: { from: string; to?: string; flip?: boolean }) {
  return (
    <div aria-hidden className="relative -my-px h-[76px] w-full overflow-hidden md:h-[130px]" style={{ background: to }}>
      <svg viewBox="0 0 1440 130" preserveAspectRatio="xMidYMin slice" className="absolute inset-0 h-full w-full" style={{ transform: flip ? "scaleX(-1)" : undefined }}>
        <path d={path} fill={from} />
      </svg>
    </div>
  );
}

/** Same edge laid over a busy background, so every colour in it drips. Parent needs `relative`. */
export function DripOver({ to }: { to: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1440 130" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 -bottom-px z-10 h-[76px] w-full md:h-[130px]">
      <path d={under} fill={to} />
    </svg>
  );
}
