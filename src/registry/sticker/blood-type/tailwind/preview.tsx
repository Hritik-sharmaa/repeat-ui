"use client";

// Every class name in one place; the CSS version of this file swaps this map for its own classes.
const C = {
  root: "group relative inline-block select-none align-middle animate-[rui-bloodtype-slap_520ms_cubic-bezier(.34,1.56,.64,1)_both] motion-reduce:animate-none",
  lift: "relative transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] [filter:drop-shadow(0_1px_1px_rgba(0,0,0,0.16))_drop-shadow(0_8px_10px_rgba(0,0,0,0.2))] group-hover:-translate-y-1",
  label:
    "relative overflow-hidden rounded-[0.8em] bg-[#fafaf9] font-sans text-zinc-900",
  band: "flex items-center justify-between px-[1em] py-[0.55em] text-white",
  title:
    "text-[0.95em] font-extrabold uppercase leading-none tracking-[0.14em]",
  drop: "h-[1.3em] w-auto",
  body: "flex h-[6.4em] items-center justify-center px-[1em]",
  type: "whitespace-nowrap font-black leading-none tracking-[-0.05em]",
  foot: "relative flex items-end justify-between gap-[1em] border-t border-dashed border-zinc-300 px-[1em] pt-[0.7em] pb-[0.9em]",
  note: "text-[0.72em] font-bold uppercase leading-tight tracking-[0.06em] text-zinc-500",
  code: "relative flex flex-col items-center gap-[0.25em]",
  bars: "h-[2.1em] w-[8.6em]",
  number: "font-mono text-[0.6em] leading-none tracking-[0.08em] text-zinc-600",
  laser:
    "absolute -inset-x-[0.4em] top-0 h-[2px] opacity-0 group-hover:animate-[rui-bloodtype-scan_1.1s_ease-in-out_infinite_alternate] motion-reduce:hidden",
  edge: "h-[0.55em]",
  drips: "pointer-events-none absolute inset-x-0 top-full h-0",
  drip: "absolute bottom-0 rounded-full transition-transform duration-700 ease-[cubic-bezier(.3,.1,.2,1)] [transform:translateY(var(--rest))] group-hover:[transform:translateY(var(--run))]",
  fillet: "absolute -top-px h-[0.55em]",
  fall: "absolute w-[0.8em] opacity-0 group-hover:animate-[rui-bloodtype-fall_1.5s_ease-in_600ms_infinite] motion-reduce:hidden",
};

export interface BloodTypeProps {
  type?: string;
  title?: string;
  note?: string;
  code?: string;
  color?: string;
  width?: number;
  rotate?: number;
  drip?: boolean;
  className?: string;
}

// Where blood runs off the bottom edge, in em: position, thickness, and length at rest and on hover.
const DRIPS = [
  { x: 2.2, w: 0.7, rest: 1.15, run: 2.2 },
  { x: 3.6, w: 0.5, rest: 0.85, run: 1.4 },
  { x: 11.6, w: 0.85, rest: 1.8, run: 3.2 },
  { x: 13.4, w: 0.5, rest: 0.95, run: 1.7 },
];

const DROP = "M10 0C13 7 20 12 20 19A10 10 0 0 1 0 19C0 12 7 7 10 0Z";

// Bars drawn from the code's characters, so every code gets its own barcode.
function barcode(code: string) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (const char of `*${code}*`) {
    const n = char.charCodeAt(0);
    for (let i = 0; i < 3; i++) {
      const w = 1 + ((n >> (i * 2)) & 1) * 1.5;
      bars.push({ x, w });
      x += w + 1 + ((n >> (i * 2 + 1)) & 1) * 1.2;
    }
  }
  return { bars, length: x };
}

// The label off a donor bag, printed with any type you like: B+, SAFE, or your favourite language.
// Blood creeps over its bottom edge. Hover and it runs, drips, and a scanner reads the barcode.
const BloodType = ({
  type = "B+",
  title = "Blood type",
  note = "Handle with care",
  code = "RUI-2026",
  color = "#c8102e",
  width = 270,
  rotate = -4,
  drip = true,
  className = "",
}: BloodTypeProps) => {
  const { bars, length } = barcode(code);
  return (
    <div
      className={`${C.root} ${className}`}
      style={{ width, fontSize: width / 16, rotate: `${rotate}deg` }}
    >
      <div className={C.lift}>
        {drip && (
          <div aria-hidden className={C.drips}>
            {DRIPS.map((d) => (
              <span key={d.x}>
                {/* The drip slides out from behind the label. */}
                <span
                  className={C.drip}
                  style={{
                    left: `${d.x}em`,
                    width: `${d.w}em`,
                    height: "4.5em",
                    ["--rest" as string]: `${d.rest}em`,
                    ["--run" as string]: `${d.run}em`,
                    background: `linear-gradient(90deg, rgba(255,255,255,0.28), transparent 45%, rgba(0,0,0,0.18)), ${color}`,
                  }}
                />
                {/* Curves the edge into the drip, the way liquid clings. */}
                <svg
                  className={C.fillet}
                  style={{ left: `${d.x - 0.55}em`, width: `${d.w + 1.1}em` }}
                  viewBox="0 0 100 40"
                  preserveAspectRatio="none"
                >
                  <path d="M0 0H100Q68 2 66 40H34Q32 2 0 0Z" fill={color} />
                </svg>
              </span>
            ))}
            <svg
              className={C.fall}
              style={{
                left: `${DRIPS[2].x}em`,
                top: `${DRIPS[2].run - 0.5}em`,
              }}
              viewBox="0 0 20 29"
            >
              <path d={DROP} fill={color} />
            </svg>
          </div>
        )}
        <div className={C.label}>
          <div className={C.band} style={{ background: color }}>
            <span className={C.title}>{title}</span>
            <svg aria-hidden className={C.drop} viewBox="0 0 20 29">
              <path d={DROP} fill="#fff" />
            </svg>
          </div>
          <div className={C.body}>
            {/* Long types shrink to stay on one line. */}
            <span
              className={C.type}
              style={{
                fontSize: `${Math.min(5.6, 19 / Math.max(1, type.length))}em`,
              }}
            >
              {type}
            </span>
          </div>
          <div className={C.foot}>
            <span className={C.note}>{note}</span>
            <span aria-hidden className={C.code}>
              <svg
                className={C.bars}
                viewBox={`0 0 ${length} 10`}
                preserveAspectRatio="none"
              >
                {bars.map((b) => (
                  <rect
                    key={b.x}
                    x={b.x}
                    width={b.w}
                    height="10"
                    fill="#18181b"
                  />
                ))}
              </svg>
              <span className={C.number}>{code}</span>
              <span
                className={C.laser}
                style={{ background: color, boxShadow: `0 0 8px 1px ${color}` }}
              />
            </span>
          </div>
          <div className={C.edge} style={{ background: color }} />
        </div>
      </div>
      <style>{`
        @keyframes rui-bloodtype-slap {
          0% { opacity: 0; transform: translateY(-14px) scale(1.25) rotate(4deg); }
          55% { opacity: 1; transform: scale(0.96, 0.92); }
          80% { transform: scale(1.02); }
          100% { opacity: 1; transform: none; }
        }
        @keyframes rui-bloodtype-scan {
          from { opacity: 0.9; transform: translateY(0); }
          to { opacity: 0.9; transform: translateY(2.1em); }
        }
        @keyframes rui-bloodtype-fall {
          0% { opacity: 0; transform: translateY(0) scale(0.4); }
          25% { opacity: 1; transform: translateY(0.2em) scale(1); }
          80% { opacity: 1; }
          100% { opacity: 0; transform: translateY(6em) scale(0.9); }
        }
      `}</style>
    </div>
  );
};

export default BloodType;
