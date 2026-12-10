"use client";

import { useEffect, useRef } from "react";

/**
 * Wireframe point-cloud objects, one per capability, built from line segments so they
 * read as real structure. Re-forms between objects; the cursor tilts the object and
 * pushes particles aside.
 *   0 Simplify   three clean blocks, linked
 *   1 Automate   two meshing gears, turning
 *   2 Data       3D bar chart on a floor grid, the key bar in lime
 *   3 Scale      a server stack with the next tier forming
 *   4 Embed      a globe with an orbiting team
 */
const N = 2600;
type V = [number, number, number];
/** Segment: from, to, tint (0 white, 1 lime, 2 blue), spin group (0 none, 1/2 gears). */
type Seg = [V, V, number, number];

function box(c: V, s: V, tint: number): Seg[] {
  const [x, y, z] = c;
  const [w, h, d] = [s[0] / 2, s[1] / 2, s[2] / 2];
  const p = (a: number, b: number, e: number): V => [x + a * w, y + b * h, z + e * d];
  const out: Seg[] = [];
  for (const b of [-1, 1])
    for (const e of [-1, 1]) {
      out.push([p(-1, b, e), p(1, b, e), tint, 0]);
      out.push([p(b, -1, e), p(b, 1, e), tint, 0]);
      out.push([p(b, e, -1), p(b, e, 1), tint, 0]);
    }
  return out;
}

function ring(c: V, r: number, n: number, plane: "xy" | "xz", tint: number, tilt = 0, spin = 0): Seg[] {
  const out: Seg[] = [];
  const pt = (a: number): V => {
    const u = Math.cos(a) * r;
    const v = Math.sin(a) * r;
    if (plane === "xy") return [c[0] + u, c[1] + v, c[2]];
    return [c[0] + u, c[1] + v * Math.sin(tilt), c[2] + v * Math.cos(tilt)];
  };
  for (let i = 0; i < n; i++) out.push([pt((i / n) * Math.PI * 2), pt(((i + 1) / n) * Math.PI * 2), tint, spin]);
  return out;
}

function gear(c: V, r: number, teeth: number, tint: number, spin: number): Seg[] {
  const out: Seg[] = [];
  const steps = teeth * 4;
  const rad = (k: number) => (k % 4 < 2 ? r : r * 0.82);
  for (const z of [-0.05, 0.05]) {
    for (let k = 0; k < steps; k++) {
      const a0 = (k / steps) * Math.PI * 2;
      const a1 = ((k + 1) / steps) * Math.PI * 2;
      const p0: V = [c[0] + Math.cos(a0) * rad(k), c[1] + Math.sin(a0) * rad(k), z];
      const p1: V = [c[0] + Math.cos(a1) * rad(k), c[1] + Math.sin(a1) * rad(k), z];
      out.push([p0, p1, tint, spin]);
      if (k % 4 === 1 || k % 4 === 3) {
        const q: V = [c[0] + Math.cos(a1) * r * 0.82, c[1] + Math.sin(a1) * r * 0.82, z];
        out.push([p1, q, tint, spin]);
      }
    }
    out.push(...ring([c[0], c[1], z], r * 0.28, 24, "xy", 1, 0, spin));
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      out.push([
        [c[0] + Math.cos(a) * r * 0.28, c[1] + Math.sin(a) * r * 0.28, z],
        [c[0] + Math.cos(a) * r * 0.78, c[1] + Math.sin(a) * r * 0.78, z],
        tint,
        spin,
      ]);
    }
  }
  return out;
}

function build(kind: number): Seg[] {
  switch (kind) {
    case 0: {
      const s = 0.38;
      return [
        ...box([-0.62, 0, 0], [s, s, s], 0),
        ...box([0, 0, 0], [s, s, s], 2),
        ...box([0.62, 0, 0], [s, s, s], 0),
        [[-0.43, 0, 0], [-0.19, 0, 0], 1, 0],
        [[0.19, 0, 0], [0.43, 0, 0], 1, 0],
      ];
    }
    case 1:
      return [...gear([-0.3, 0.02, 0], 0.42, 12, 0, 1), ...gear([0.42, -0.2, 0], 0.3, 8, 2, 2)];
    case 2: {
      const out: Seg[] = [];
      for (let i = -4; i <= 4; i++) {
        out.push([[i * 0.14, 0.42, -0.56], [i * 0.14, 0.42, 0.56], 0, 0]);
        out.push([[-0.56, 0.42, i * 0.14], [0.56, 0.42, i * 0.14], 0, 0]);
      }
      const hs = [0.28, 0.4, 0.34, 0.52, 0.46, 0.66, 0.92];
      hs.forEach((h, k) => {
        const x = (k - 3) * 0.15;
        out.push(...box([x, 0.42 - h / 2, (k % 2) * 0.12 - 0.06], [0.1, h, 0.1], k === 6 ? 1 : 2));
      });
      return out;
    }
    case 3: {
      const out: Seg[] = [];
      for (let k = 0; k < 4; k++) out.push(...box([0, 0.42 - k * 0.2, 0], [0.9, 0.12, 0.56], k === 0 ? 2 : 0));
      for (let k = 0; k < 4; k++) out.push([[-0.36, 0.42 - k * 0.2, 0.28], [-0.2, 0.42 - k * 0.2, 0.28], 1, 0]);
      out.push(...box([0, -0.42, 0], [0.9, 0.12, 0.56], 2));
      return out;
    }
    default: {
      const out: Seg[] = [];
      for (let k = 1; k < 6; k++) {
        const lat = -Math.PI / 2 + (k / 6) * Math.PI;
        out.push(...ring([0, Math.sin(lat) * 0.42, 0], Math.cos(lat) * 0.42, 40, "xz", 2, Math.PI / 2));
      }
      for (let m = 0; m < 6; m++) {
        const a = (m / 6) * Math.PI;
        const seg: Seg[] = [];
        for (let i = 0; i < 40; i++) {
          const t0 = (i / 40) * Math.PI * 2;
          const t1 = ((i + 1) / 40) * Math.PI * 2;
          const p = (t: number): V => [Math.cos(a) * Math.cos(t) * 0.42, Math.sin(t) * 0.42, Math.sin(a) * Math.cos(t) * 0.42];
          seg.push([p(t0), p(t1), 2, 0]);
        }
        out.push(...seg);
      }
      out.push(...ring([0, 0, 0], 0.72, 72, "xz", 0, 1.2));
      out.push(...ring([0, 0, 0], 0.86, 72, "xz", 1, 1.45));
      return out;
    }
  }
}

/** Spread N particles along the segments, proportional to length. */
function sample(segs: Seg[]) {
  const len = segs.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const total = len.reduce((s, l) => s + l, 0);
  const pos = new Float32Array(N * 3);
  const tint = new Uint8Array(N);
  const spin = new Uint8Array(N);
  let si = 0;
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const target = ((i + 0.5) / N) * total;
    while (si < segs.length - 1 && acc + len[si]! < target) acc += len[si++]!;
    const [a, b, t, s] = segs[si]!;
    const f = len[si] ? (target - acc) / len[si]! : 0;
    pos[i * 3] = a[0] + (b[0] - a[0]) * f;
    pos[i * 3 + 1] = a[1] + (b[1] - a[1]) * f;
    pos[i * 3 + 2] = a[2] + (b[2] - a[2]) * f;
    tint[i] = t;
    spin[i] = s;
  }
  return { pos, tint, spin };
}

// v5 light: navy structure, blue highlights, soft blue haze (lime does not read on white).
const TINT = ["rgba(0,16,37,", "rgba(0,101,237,", "rgba(77,160,255,"];
const GEARS: Record<number, { c: [number, number]; w: number }> = {
  1: { c: [-0.3, 0.02], w: 0.35 },
  2: { c: [0.42, -0.2], w: -0.35 * (12 / 8) },
};

export function ParticleField({ kind }: { kind: number }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const kindRef = useRef(kind);
  kindRef.current = kind;

  useEffect(() => {
    const c = cv.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shapes = [0, 1, 2, 3, 4].map((k) => sample(build(k)));

    const pos = new Float32Array(N * 3);
    const from = new Float32Array(N * 3);
    const off = new Float32Array(N * 2);
    const delay = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() * 2 - 1) * 0.9;
      pos[i * 3 + 1] = (Math.random() * 2 - 1) * 0.6;
      pos[i * 3 + 2] = (Math.random() * 2 - 1) * 0.6;
      delay[i] = Math.random() * 0.4;
    }
    let current = -1;
    let prev = -1;
    let morphT = 1;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Cursor: tilt + local repulsion. Listen on the panel (canvas parent).
    const host = c.parentElement ?? c;
    const mouse = { x: -9999, y: -9999, tx: 0, ty: 0, in: false };
    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.tx = (mouse.x / r.width - 0.5) * 2;
      mouse.ty = (mouse.y / r.height - 0.5) * 2;
      mouse.in = true;
    };
    const onLeave = () => {
      mouse.in = false;
      mouse.x = mouse.y = -9999;
      mouse.tx = mouse.ty = 0;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(c);

    let raf = 0;
    let last = performance.now();
    let rotY = -0.5;
    let tiltX = 0.32;
    let tiltY = 0;
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (kindRef.current !== current) {
        from.set(pos);
        prev = current;
        current = kindRef.current;
        morphT = reduce ? 1 : 0;
      }
      if (!visible) return;
      const shp = shapes[current]!;
      if (!reduce) rotY += dt * (mouse.in ? 0.08 : 0.22);
      tiltY += ((mouse.tx * 0.6) - tiltY) * 0.06;
      tiltX += ((0.32 + mouse.ty * 0.35) - tiltX) * 0.06;
      if (morphT < 1) morphT = Math.min(1, morphT + dt / 1.5);
      void prev;

      ctx.clearRect(0, 0, w, h);
      const scale = Math.min(w, h) * 0.5;
      const cx = w / 2;
      const cy = h / 2;
      const ry = rotY + tiltY;
      const cy1 = Math.cos(ry);
      const sy1 = Math.sin(ry);
      const cx1 = Math.cos(tiltX);
      const sx1 = Math.sin(tiltX);
      const time = now / 1000;
      const R = 90;

      for (let i = 0; i < N; i++) {
        const j = i * 3;
        let tx = shp.pos[j]!;
        let ty = shp.pos[j + 1]!;
        const tz = shp.pos[j + 2]!;
        const g = GEARS[shp.spin[i]!];
        if (g && current === 1 && !reduce) {
          const a = time * g.w;
          const dx = tx - g.c[0];
          const dy = ty - g.c[1];
          tx = g.c[0] + dx * Math.cos(a) - dy * Math.sin(a);
          ty = g.c[1] + dx * Math.sin(a) + dy * Math.cos(a);
        }
        let x: number;
        let y: number;
        let z: number;
        if (morphT < 1) {
          const k = ease(Math.min(1, Math.max(0, (morphT - delay[i]!) / (1 - delay[i]!))));
          x = from[j]! + (tx - from[j]!) * k;
          y = from[j + 1]! + (ty - from[j + 1]!) * k;
          z = from[j + 2]! + (tz - from[j + 2]!) * k;
        } else {
          x = tx;
          y = ty;
          z = tz;
        }
        pos[j] = x;
        pos[j + 1] = y;
        pos[j + 2] = z;

        // Rotate Y, then tilt X.
        const x1 = x * cy1 - z * sy1;
        const z1 = x * sy1 + z * cy1;
        const y2 = y * cx1 - z1 * sx1;
        const z2 = y * sx1 + z1 * cx1;
        const d = 3.4 / (3.4 + z2);
        let sx = cx + x1 * scale * d;
        let sy = cy + y2 * scale * d;

        // Cursor repulsion with spring back.
        const o = i * 2;
        let px = 0;
        let py = 0;
        if (mouse.in) {
          const dx = sx - mouse.x;
          const dy = sy - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < R && dist > 0.001) {
            const f = Math.pow(1 - dist / R, 2) * 34;
            px = (dx / dist) * f;
            py = (dy / dist) * f;
          }
        }
        off[o] = off[o]! + (px - off[o]!) * 0.18;
        off[o + 1] = off[o + 1]! + (py - off[o + 1]!) * 0.18;
        sx += off[o]!;
        sy += off[o + 1]!;

        const t = shp.tint[i]!;
        const a = Math.max(0.16, Math.min(1, 0.78 - z2 * 0.55));
        const size = (t === 1 ? 2 : 1.45) * d;
        ctx.fillStyle = `${TINT[t]}${a.toFixed(2)})`;
        ctx.fillRect(sx, sy, size, size);
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={cv} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}
