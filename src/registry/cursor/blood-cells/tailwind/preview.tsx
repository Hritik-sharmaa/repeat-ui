"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Every class name in one place; the CSS version of this file swaps this map for its own classes.
const C = {
  root: "relative isolate cursor-none touch-pan-y select-none overflow-hidden",
  canvas: "pointer-events-none absolute inset-0 z-10 size-full",
};

export interface BloodCellsProps {
  children?: ReactNode;
  color?: string;
  leaderColor?: string;
  count?: number;
  size?: number;
  trail?: number;
  wander?: boolean;
  className?: string;
}

type Cell = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  side: number; // which side of the stream it keeps to, -1 to 1
  spin: number;
  angle: number;
  tumble: number; // turns the disc edge-on and back
  squash: number;
  squashSpeed: number;
  axis: number; // the direction it is squashed in
};

// The pointer is a white blood cell leading a bloodstream. Red cells stream after it in a loose file, tumble,
// bump and squash against each other, and crowd round when it stops. Click to scatter them.
// With no pointer around, the white cell wanders by itself.
const BloodCells = ({
  children,
  color = "#d11a2f",
  leaderColor = "#f5f3ff",
  count = 28,
  size = 17,
  trail = 0.9,
  wander = true,
  className = "",
}: BloodCellsProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const roams = wander && !still;
    let w = 0;
    let h = 0;
    let time = 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let inside = false;
    const pointer = { x: 0, y: 0 };
    const lead = { x: 0, y: 0 };
    // Where the leader has been, newest last. Each cell chases the spot it was at a moment ago.
    let path: { x: number; y: number; t: number }[] = [];

    const cells: Cell[] = Array.from({ length: count }, (_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      // Golden-ratio steps, so sizes and sides look random but stay evenly spread.
      r: size * (0.78 + ((i * 0.618) % 1) * 0.42),
      side: ((i * 0.618 + 0.3) % 1) * 2 - 1,
      spin: (((i * 0.382) % 1) - 0.5) * 1.6,
      angle: i * 2.4,
      tumble: i * 1.7,
      squash: 0,
      squashSpeed: 0,
      axis: 0,
    }));

    const roam = () => ({
      x: w * (0.5 + 0.34 * Math.sin(time * 1.15)),
      y: h * (0.48 + 0.28 * Math.sin(time * 1.8 + 0.8)),
    });

    const fit = () => {
      const first = !w;
      const dpr = window.devicePixelRatio || 1;
      w = root.clientWidth;
      h = root.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (first) {
        Object.assign(lead, roam());
        cells.forEach((c, i) => {
          c.x = lead.x + Math.cos(i * 2.4) * Math.sqrt(i + 1) * size * 1.1;
          c.y = lead.y + Math.sin(i * 2.4) * Math.sqrt(i + 1) * size * 1.1;
        });
      }
      draw();
    };

    const trailAt = (t: number) => {
      for (let i = path.length - 1; i > 0; i--) {
        const a = path[i - 1];
        const b = path[i];
        if (a.t <= t) {
          const f = b.t > a.t ? Math.min(1, (t - a.t) / (b.t - a.t)) : 1;
          return {
            x: a.x + (b.x - a.x) * f,
            y: a.y + (b.y - a.y) * f,
            dx: b.x - a.x,
            dy: b.y - a.y,
          };
        }
      }
      const p = path[0] ?? lead;
      return { x: p.x, y: p.y, dx: 0, dy: 0 };
    };

    const step = (dt: number) => {
      time += dt;
      const goal = inside ? pointer : roams ? roam() : lead;
      const ease = 1 - Math.exp(-dt * (inside ? 40 : 4));
      lead.x += (goal.x - lead.x) * ease;
      lead.y += (goal.y - lead.y) * ease;
      path.push({ x: lead.x, y: lead.y, t: time });
      while (path.length > 2 && path[1].t < time - trail - 0.1) path.shift();

      cells.forEach((c, i) => {
        const p = trailAt(time - 0.05 - (trail * (i + 1)) / count);
        // Keep to one side of the stream, like cells filling a vessel.
        const len = Math.hypot(p.dx, p.dy) || 1;
        const off = c.side * size * 0.9;
        const tx = p.x - (p.dy / len) * off;
        const ty = p.y + (p.dx / len) * off;
        c.vx += (tx - c.x) * 60 * dt;
        c.vy += (ty - c.y) * 60 * dt;
        const drag = Math.exp(-dt * 7);
        c.vx *= drag;
        c.vy *= drag;
      });

      // Soft collisions: overlapping cells push apart and squash along the line between them.
      const bump = (a: Cell, nx: number, ny: number, overlap: number) => {
        a.vx += nx * overlap * 260 * dt;
        a.vy += ny * overlap * 260 * dt;
        const hit = (overlap / a.r) * 26 * dt;
        if (a.squash < 0.08) a.axis = Math.atan2(ny, nx);
        a.squashSpeed += hit;
      };
      for (let i = 0; i < cells.length; i++) {
        const a = cells[i];
        for (let j = i + 1; j < cells.length; j++) {
          const b = cells[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const overlap = (a.r + b.r) * 0.96 - dist;
          if (overlap <= 0) continue;
          bump(a, dx / dist, dy / dist, overlap);
          bump(b, -dx / dist, -dy / dist, overlap);
        }
        const dx = a.x - lead.x;
        const dy = a.y - lead.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const overlap = a.r + size * 1.15 - dist;
        if (overlap > 0) bump(a, dx / dist, dy / dist, overlap * 2);
      }

      for (const c of cells) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        const speed = Math.hypot(c.vx, c.vy);
        c.angle += (c.spin + (c.spin > 0 ? 1 : -1) * speed * 0.004) * dt;
        c.tumble += (0.5 + speed * 0.008) * dt;
        c.squashSpeed += (-c.squash * 190 - c.squashSpeed * 13) * dt;
        c.squash = Math.max(
          -0.2,
          Math.min(0.34, c.squash + c.squashSpeed * dt),
        );
      }
    };

    // A red cell is a disc with a dimple on each face. Tumbling narrows it to a side view.
    const drawCell = (c: Cell) => {
      const { r } = c;
      const face = 0.62 + 0.38 * Math.abs(Math.cos(c.tumble));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.axis);
      ctx.scale(1 - c.squash, 1 + c.squash * 0.7);
      ctx.rotate(c.angle - c.axis);
      ctx.scale(1, face);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      const rim = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
      rim.addColorStop(0, "rgba(40,0,8,0.55)");
      rim.addColorStop(0.42, "rgba(40,0,8,0.28)");
      rim.addColorStop(0.66, "rgba(255,190,190,0.28)");
      rim.addColorStop(0.84, "rgba(255,190,190,0.06)");
      rim.addColorStop(1, "rgba(40,0,8,0.5)");
      ctx.fillStyle = rim;
      ctx.fill();
      ctx.restore();
      // The highlight stays at the top left, wherever the cell turns.
      ctx.save();
      ctx.translate(c.x - r * 0.4, c.y - r * 0.5 * face);
      ctx.rotate(-0.7);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.27, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fill();
      ctx.restore();
    };

    // The white cell: a knobbly ball with a lobed nucleus.
    const drawLeader = () => {
      const r = size * 1.05;
      ctx.save();
      ctx.translate(lead.x, lead.y);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const d =
          r *
          (1 +
            0.07 * Math.sin(a * 11 + time * 2) +
            0.04 * Math.sin(a * 5 - time * 3));
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = leaderColor;
      ctx.fill();
      ctx.shadowColor = "transparent";
      const shade = ctx.createRadialGradient(
        -r * 0.35,
        -r * 0.4,
        r * 0.1,
        0,
        0,
        r * 1.1,
      );
      shade.addColorStop(0, "rgba(255,255,255,0.7)");
      shade.addColorStop(0.55, "rgba(255,255,255,0)");
      shade.addColorStop(1, "rgba(76,29,149,0.35)");
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.fillStyle = "rgba(109,40,217,0.5)";
      ctx.rotate(time * 0.4);
      ctx.beginPath();
      for (const [x, y, s] of [
        [-0.28, 0.1, 0.27],
        [0.08, -0.2, 0.25],
        [0.27, 0.2, 0.24],
      ]) {
        ctx.moveTo((x + s) * r, y * r);
        ctx.arc(x * r, y * r, s * r, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      // The front of the stream is drawn last, on top.
      for (let i = cells.length - 1; i >= 0; i--) drawCell(cells[i]);
      if (inside || roams) drawLeader();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.025, (now - (last || now)) / 1000);
      last = now;
      if (dt) step(dt);
      draw();
      frame = 0;
      // With reduced motion there is nothing to animate until the pointer comes back.
      if (visible && (inside || !still)) run();
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      const box = root.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      inside = true;
      run();
    };
    const onLeave = () => {
      inside = false;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      for (const c of cells) {
        const dx = c.x - pointer.x;
        const dy = c.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        const kick = 1500 * Math.exp(-dist / 160);
        c.vx += (dx / dist) * kick;
        c.vy += (dy / dist) * kick;
        c.axis = Math.atan2(dy, dx);
        c.squashSpeed += 4;
      }
    };
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    root.addEventListener("pointerdown", onDown);

    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(root);
    // Only animate while it is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = 0;
      if (visible) run();
    });
    seen.observe(root);
    return () => {
      visible = false;
      resize.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      path = [];
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [color, leaderColor, count, size, trail, wander]);

  return (
    <div ref={rootRef} className={`${C.root} ${className}`}>
      {children}
      <canvas ref={canvasRef} aria-hidden className={C.canvas} />
    </div>
  );
};

export default BloodCells;
