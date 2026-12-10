/**
 * Capability tile renders (motion/blender/kit-devices-v1.blend, scenes s0–s4) and the screen quads
 * projected from the render camera. Quads are [tl, tr, br, bl] in fractions of the image, top-left
 * origin, so the live HTML screens land exactly on the rendered displays.
 */
export type Quad = [[number, number], [number, number], [number, number], [number, number]];
export type ScreenKind = "simplify" | "automate" | "data" | "scale" | "embedAtcon" | "embedClient";

/** Design size of each screen kind in CSS px (monitor 16:9, laptop 1.543:1). */
export const SCREEN_SIZE: Record<"monitor" | "laptop", [number, number]> = {
  monitor: [768, 432],
  laptop: [780, 505],
};

export type TileScene = {
  src: string;
  size: [number, number];
  screens: { kind: ScreenKind; device: "monitor" | "laptop"; quad: Quad }[];
};

export const TILE_SCENES: Record<string, TileScene> = {
  simplify: {
    src: "/apple/tile-simplify.webp",
    size: [2000, 1125],
    screens: [
      { kind: "simplify", device: "monitor", quad: [[0.32306, 0.14028], [0.73219, 0.14276], [0.72415, 0.55097], [0.32899, 0.5355]] },
    ],
  },
  automate: {
    src: "/apple/tile-automate.webp",
    size: [1600, 1200],
    screens: [
      { kind: "automate", device: "laptop", quad: [[0.44539, 0.28451], [0.75692, 0.30423], [0.73969, 0.58664], [0.42811, 0.55018]] },
    ],
  },
  data: {
    src: "/apple/tile-data.webp",
    size: [1600, 1200],
    screens: [
      { kind: "data", device: "monitor", quad: [[0.1608, 0.05903], [0.77308, 0.07072], [0.7621, 0.51024], [0.17592, 0.54684]] },
    ],
  },
  scale: {
    src: "/apple/tile-scale.webp",
    size: [1600, 1200],
    screens: [
      { kind: "scale", device: "laptop", quad: [[0.51011, 0.06407], [0.63549, 0.05675], [0.622, 0.17651], [0.49635, 0.178]] },
    ],
  },
  embed: {
    src: "/apple/tile-embed.webp",
    size: [1600, 1200],
    screens: [
      { kind: "embedAtcon", device: "laptop", quad: [[0.18097, 0.3052], [0.41797, 0.28958], [0.42927, 0.48925], [0.19295, 0.5128]] },
      { kind: "embedClient", device: "laptop", quad: [[0.56255, 0.28535], [0.79611, 0.30062], [0.7843, 0.5059], [0.5514, 0.48286]] },
    ],
  },
};

/**
 * CSS matrix3d that maps a w×h box onto the quad (in px). Square-to-quad homography
 * (Heckbert), pre-scaled by 1/w, 1/h; CSS takes the 4×4 matrix in column-major order.
 */
export function quadMatrix(w: number, h: number, q: [number, number][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q as [[number, number], [number, number], [number, number], [number, number]];
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = den === 0 ? 0 : (dx3 * dy2 - dx2 * dy3) / den;
  const hh = den === 0 ? 0 : (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + hh * x3;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + hh * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(",")})`;
}
