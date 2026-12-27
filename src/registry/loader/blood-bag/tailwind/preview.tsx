"use client";

import { useEffect, useId, useRef } from "react";

// Every class name in one place; the CSS version of this file swaps this map for its own classes.
const C = {
  root: "relative inline-block select-none align-middle",
  svg: "block h-full w-full overflow-visible",
  bag: "cursor-grab touch-pan-y active:cursor-grabbing",
};

export interface BloodBagProps {
  value?: number;
  label?: string;
  bloodType?: string;
  color?: string;
  size?: number;
  duration?: number;
  onComplete?: () => void;
  className?: string;
}

// The drawing's own units. The bag hangs from PIVOT and swings around it.
const VIEW = { w: 220, h: 410 };
const PIVOT = { x: 110, y: 8 };
const FULL = 62;
const EMPTY = 224;
const CHAMBER_END = 284;
const HEART = { top: 350, bottom: 398, y: 374 };

const BAG =
  "M61 34H159Q175 34 175 50V180Q175 205 150 210L126 214Q118 216 118 224H102Q102 216 94 214L70 210Q45 205 45 180V50Q45 34 61 34Z";
const HEART_PATH =
  "M110 398C96 388 82 378 82 364C82 355 89 350 96 350C102 350 107 353 110 358C113 353 118 350 124 350C131 350 138 355 138 364C138 378 124 388 110 398Z";

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

// A blood bag that empties as the work gets done. It drips through a tube into a heart, which fills up and
// beats once it is full. Give it a push: the bag swings on its hook and the blood sloshes to stay level.
// Leave out `value` when the progress is unknown, and it drains and refills on a loop.
const BloodBag = ({
  value,
  label = "Loading",
  bloodType = "O+",
  color = "#c8102e",
  size = 340,
  duration = 9,
  onComplete,
  className = "",
}: BloodBagProps) => {
  const id = `rui-bag-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bagRef = useRef<SVGGElement>(null);
  const frontRef = useRef<SVGPathElement>(null);
  const backRef = useRef<SVGPathElement>(null);
  const dropRef = useRef<SVGPathElement>(null);
  const rippleRef = useRef<SVGEllipseElement>(null);
  const tubeRef = useRef<SVGPathElement>(null);
  const tubeBloodRef = useRef<SVGPathElement>(null);
  const heartRef = useRef<SVGGElement>(null);
  const heartFillRef = useRef<SVGRectElement>(null);
  const percentRef = useRef<SVGTextElement>(null);
  // The latest props, read by the animation loop so that a new value never restarts it.
  const live = useRef({ value, duration, onComplete });

  useEffect(() => {
    live.current = { value, duration, onComplete };
  }, [value, duration, onComplete]);

  useEffect(() => {
    const root = rootRef.current!;
    const svg = svgRef.current!;
    const bag = bagRef.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = live.current.value;
    let progress = start === undefined ? 0 : clamp(start, 0, 100) / 100;
    let finished = progress >= 1;
    let loop = 0; // seconds into the unknown-progress cycle
    let angle = still ? 0 : 0.07; // the bag's swing, in radians
    let spin = 0;
    let slosh = 0; // extra tilt of the surface, on top of staying level
    let sloshSpeed = 0;
    let drip = 0; // 0 to 1: a drop swells, falls and lands
    let beat = 0;
    let time = 0;
    let grabbed: number | null = null; // the swing the pointer is asking for
    let lastX = 0;
    let frame = 0;
    let last = 0;

    // The liquid in the bag: a wavy surface, then straight down. The bag's outline clips the rest.
    const liquid = (
      level: number,
      slope: number,
      wave: number,
      phase: number,
    ) => {
      let d = "";
      for (let x = 35; x <= 185; x += 10) {
        const y =
          level + slope * (x - PIVOT.x) + Math.sin(x * 0.07 + phase) * wave;
        d += `${d ? "L" : "M"}${x} ${y.toFixed(2)}`;
      }
      return `${d}V260H35Z`;
    };

    const step = (dt: number) => {
      const {
        value: target,
        duration: seconds,
        onComplete: done,
      } = live.current;
      if (target === undefined) {
        // Drain, let the full heart beat for a moment, then refill.
        const drain = Math.max(1, seconds);
        loop = (loop + dt) % (drain + 2.6);
        progress =
          loop < drain
            ? loop / drain
            : loop < drain + 1.6
              ? 1
              : 1 - (loop - drain - 1.6);
      } else {
        const goal = clamp(target, 0, 100) / 100;
        progress += (goal - progress) * (1 - Math.exp(-dt * 5));
        if (Math.abs(goal - progress) < 0.002) progress = goal;
        if (progress >= 1 && !finished) done?.();
        finished = progress >= 1;
      }
      if (still) return;

      time += dt;
      const before = spin;
      if (grabbed !== null) spin += ((grabbed - angle) * 160 - spin * 18) * dt;
      else spin += (-angle * 26 - spin * 1.1) * dt;
      angle = clamp(angle + spin * dt, -0.6, 0.6);
      // The liquid lags behind whatever the bag does, then rocks back.
      sloshSpeed +=
        (-slosh * 70 - sloshSpeed * 2.4) * dt - (spin - before) * 0.55;
      slosh = clamp(slosh + sloshSpeed * dt, -0.7, 0.7);

      if (progress > 0 && progress < 1) {
        drip += dt / 0.85;
        if (drip >= 1) {
          drip %= 1;
          beat = Math.max(beat, 0.45);
        }
      } else drip = 0;
      if (progress >= 1 && time % 0.9 < dt) beat = 1;
      beat *= Math.exp(-dt * 6);
    };

    const paint = () => {
      const level = FULL + (EMPTY - FULL) * progress;
      const slope = Math.tan(-angle) + slosh;
      const wave = still ? 0 : 1.2 + Math.min(5, Math.abs(sloshSpeed) * 2.2);
      frontRef.current!.setAttribute("d", liquid(level, slope, wave, time * 3));
      backRef.current!.setAttribute(
        "d",
        liquid(level - 3, slope * 0.8, wave * 1.3, 2 - time * 2.2),
      );
      bag.setAttribute(
        "transform",
        `rotate(${(angle * 180) / Math.PI} ${PIVOT.x} ${PIVOT.y})`,
      );

      // The drop: it swells at the nozzle for the first 60%, then falls to the pool.
      const swell = Math.min(1, drip / 0.6);
      const fall = Math.max(0, (drip - 0.6) / 0.4);
      const drop = dropRef.current!;
      drop.setAttribute(
        "transform",
        `translate(110 ${241 + swell * 3 + fall * fall * 23}) scale(${0.2 + swell * 0.8})`,
      );
      drop.style.opacity = progress > 0 && progress < 1 ? "1" : "0";
      const ring = progress > 0 && progress < 1 ? Math.min(1, drip / 0.5) : 1;
      rippleRef.current!.setAttribute("rx", String(2 + ring * 8));
      rippleRef.current!.style.opacity = String((1 - ring) * 0.7);

      // The tube runs from wherever the chamber has swung to, down to the heart.
      const reach = CHAMBER_END - PIVOT.y;
      const x = PIVOT.x - Math.sin(angle) * reach;
      const y = PIVOT.y + Math.cos(angle) * reach;
      const tx = x - Math.sin(angle) * 34;
      const d = `M${x.toFixed(1)} ${y.toFixed(1)}C${tx.toFixed(1)} ${(y + 38).toFixed(1)} 72 318 92 334S110 344 110 359`;
      tubeRef.current!.setAttribute("d", d);
      const blood = tubeBloodRef.current!;
      blood.setAttribute("d", d);
      blood.style.opacity = progress > 0 ? "1" : "0";

      const top = HEART.bottom - (HEART.bottom - HEART.top) * progress;
      heartFillRef.current!.setAttribute("y", String(top));
      const s = 1 + beat * 0.16;
      heartRef.current!.setAttribute(
        "transform",
        `translate(110 ${HEART.y}) scale(${s}) translate(-110 ${-HEART.y})`,
      );
      percentRef.current!.textContent = `${Math.round(progress * 100)}%`;
    };

    const tick = (now: number) => {
      // The refs empty just before the cleanup below runs.
      if (!rootRef.current) return;
      const dt = Math.min(0.033, (now - (last || now)) / 1000);
      last = now;
      step(dt);
      paint();
      frame = requestAnimationFrame(tick);
    };

    // Pointer positions in the drawing's units.
    const local = (e: PointerEvent) => {
      const box = svg.getBoundingClientRect();
      return {
        x: ((e.clientX - box.left) / box.width) * VIEW.w,
        y: ((e.clientY - box.top) / box.height) * VIEW.h,
      };
    };
    const aim = (e: PointerEvent) => {
      const p = local(e);
      grabbed = clamp(
        -Math.atan2(p.x - PIVOT.x, Math.max(40, p.y - PIVOT.y)),
        -0.55,
        0.55,
      );
    };
    const onDown = (e: PointerEvent) => {
      if (still) return;
      bag.setPointerCapture(e.pointerId);
      aim(e);
    };
    const onMove = (e: PointerEvent) => {
      if (still) return;
      const { x } = local(e);
      // Brushing past gives it a nudge; holding it swings it.
      if (grabbed !== null) aim(e);
      else if (e.pointerType === "mouse")
        spin -= clamp(x - lastX, -12, 12) * 0.03;
      lastX = x;
    };
    const onEnter = (e: PointerEvent) => {
      lastX = local(e).x;
    };
    const onUp = () => {
      grabbed = null;
    };
    bag.addEventListener("pointerdown", onDown);
    bag.addEventListener("pointermove", onMove);
    bag.addEventListener("pointerenter", onEnter);
    bag.addEventListener("pointerup", onUp);
    bag.addEventListener("pointercancel", onUp);

    paint();
    // Only animate while it is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      bag.removeEventListener("pointerdown", onDown);
      bag.removeEventListener("pointermove", onMove);
      bag.removeEventListener("pointerenter", onEnter);
      bag.removeEventListener("pointerup", onUp);
      bag.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={
        value === undefined ? undefined : Math.round(clamp(value, 0, 100))
      }
      className={`${C.root} ${className}`}
      style={{ height: size, width: (size * VIEW.w) / VIEW.h }}
    >
      <svg
        ref={svgRef}
        aria-hidden
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className={C.svg}
      >
        <defs>
          <clipPath id={`${id}-bag`}>
            <path d={BAG} />
          </clipPath>
          <clipPath id={`${id}-heart`}>
            <path d={HEART_PATH} />
          </clipPath>
          {/* Shades the round sides of the bag. */}
          <linearGradient id={`${id}-round`}>
            <stop offset="0" stopColor="#000" stopOpacity="0.38" />
            <stop offset="0.22" stopColor="#000" stopOpacity="0" />
            <stop offset="0.75" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* The tube: clear plastic with blood running through it. */}
        <path
          ref={tubeRef}
          fill="none"
          stroke="#a1a1aa"
          strokeOpacity="0.5"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          ref={tubeBloodRef}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
        />

        <g ref={heartRef}>
          <path d={HEART_PATH} fill="#a1a1aa" fillOpacity="0.2" />
          <g clipPath={`url(#${id}-heart)`}>
            <rect
              ref={heartFillRef}
              x="78"
              y={HEART.bottom}
              width="64"
              height="60"
              fill={color}
            />
            <ellipse
              cx="95"
              cy="360"
              rx="6"
              ry="4"
              fill="#fff"
              fillOpacity="0.45"
              transform="rotate(-32 95 360)"
            />
          </g>
          <path
            d={HEART_PATH}
            fill="none"
            stroke="#a1a1aa"
            strokeOpacity="0.8"
            strokeWidth="2"
          />
        </g>

        {/* The hook it hangs from. */}
        <path
          d="M110 -4V8"
          stroke="#a1a1aa"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g ref={bagRef} className={C.bag}>
          <path
            d="M110 8C122 8 122 22 110 26V42"
            fill="none"
            stroke="#a1a1aa"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d={BAG} fill="#d4d4d8" fillOpacity="0.22" />
          <g clipPath={`url(#${id}-bag)`}>
            <path ref={backRef} fill={color} fillOpacity="0.55" />
            <path ref={frontRef} fill={color} />
            <rect
              x="45"
              y="30"
              width="130"
              height="200"
              fill={`url(#${id}-round)`}
            />
          </g>
          <path
            d={BAG}
            fill="none"
            stroke="#a1a1aa"
            strokeOpacity="0.85"
            strokeWidth="2.5"
          />
          <path
            d="M55 56V172"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M55 184V190"
            stroke="#fff"
            strokeOpacity="0.55"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <rect
            x="94"
            y="39"
            width="32"
            height="8"
            rx="4"
            fill="#18181b"
            fillOpacity="0.45"
          />

          {/* The label. */}
          <g
            fontFamily="ui-sans-serif, system-ui, sans-serif"
            textAnchor="middle"
          >
            <rect x="68" y="88" width="84" height="84" rx="7" fill="#fafaf9" />
            <path
              d="M75 88H145Q152 88 152 95V106H68V95Q68 88 75 88Z"
              fill={color}
            />
            <text
              x="110"
              y="100.5"
              fill="#fff"
              fontSize="9"
              fontWeight="700"
              letterSpacing="0.8"
            >
              {label.toUpperCase()}
            </text>
            <text
              x="110"
              y="141"
              fill="#18181b"
              fontSize={bloodType.length > 3 ? 20 : 34}
              fontWeight="900"
            >
              {bloodType}
            </text>
            <text
              ref={percentRef}
              x="110"
              y="162"
              fill="#52525b"
              fontSize="13"
              fontWeight="700"
            />
          </g>

          {/* The drip chamber. */}
          <rect x="105" y="222" width="10" height="16" rx="2" fill="#a1a1aa" />
          <rect
            x="97"
            y="236"
            width="26"
            height="46"
            rx="8"
            fill="#d4d4d8"
            fillOpacity="0.3"
            stroke="#a1a1aa"
            strokeOpacity="0.85"
            strokeWidth="2"
          />
          <path
            d="M99 268H121V274Q121 280 115 280H105Q99 280 99 274Z"
            fill={color}
          />
          <ellipse
            ref={rippleRef}
            cx="110"
            cy="268"
            rx="2"
            ry="1.6"
            fill="none"
            stroke="#fff"
          />
          <path
            ref={dropRef}
            d="M0 -6C2 -2 4 0 4 2.6A4 4 0 0 1 -4 2.6C-4 0 -2 -2 0 -6Z"
            fill={color}
          />
          <rect x="106" y="281" width="8" height="6" rx="2" fill="#a1a1aa" />
        </g>
      </svg>
    </div>
  );
};

export default BloodBag;
