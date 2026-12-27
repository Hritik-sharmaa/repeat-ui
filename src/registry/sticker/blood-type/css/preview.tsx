"use client";

import "./style.css";

// Every class name in one place; the styles live in style.css.
const C = {
  root: "rui-bloodtype",
  lift: "rui-bloodtype-lift",
  label: "rui-bloodtype-label",
  band: "rui-bloodtype-band",
  title: "rui-bloodtype-title",
  drop: "rui-bloodtype-drop",
  body: "rui-bloodtype-body",
  type: "rui-bloodtype-type",
  foot: "rui-bloodtype-foot",
  note: "rui-bloodtype-note",
  code: "rui-bloodtype-code",
  bars: "rui-bloodtype-bars",
  number: "rui-bloodtype-number",
  laser: "rui-bloodtype-laser",
  edge: "rui-bloodtype-edge",
  drips: "rui-bloodtype-drips",
  drip: "rui-bloodtype-drip",
  fillet: "rui-bloodtype-fillet",
  fall: "rui-bloodtype-fall",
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
    </div>
  );
};

export default BloodType;
