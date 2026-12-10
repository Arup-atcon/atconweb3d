"use client";

import { useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

import { LOGO_A_STROKE, LOGO_GRADIENT } from "../_ti/logo-geometry";
import { resolveFont, SURFACES } from "./screens";

/**
 * ATCON's office, live. Built and lit in Blender (motion/blender/office-v1.blend); every surface
 * carries its baked Cycles light, so the room looks rendered while staying interactive.
 * Screens, the whiteboard and the prints are canvases drawn live in the page.
 * Blender (x, y, z) maps to three (x, z, -y).
 */

const B = (x: number, y: number, z: number) => new THREE.Vector3(x, z, -y);

export type Stop = { eye: THREE.Vector3; look: THREE.Vector3; fov: number };
/** Camera stops along the walk, in Blender coordinates. Stop 0 is replaced by matchStop(). */
export const STOPS: Stop[] = [
  { eye: B(2.2, 7.0, 2.55), look: B(6.87, 7.0, 2.55), fov: 30 }, // the logo wall, straight on (match cut)
  { eye: B(1.6, 3.4, 1.6), look: B(7, 7.4, 2.2), fov: 46 }, // pull back: the room
  { eye: B(2.9, 5.0, 1.45), look: B(0.3, 6.9, 1.12), fov: 44 }, // screens, east side
  { eye: B(-2.9, 5.2, 1.45), look: B(-0.3, 7.0, 1.12), fov: 44 }, // screens, west side
  { eye: B(-2.4, 1.3, 1.35), look: B(-4.5, 3.2, 0.6), fov: 46 }, // lounge, laptop
  { eye: B(-0.9, 8.1, 1.55), look: B(-2.75, 11.3, 1.32), fov: 44 }, // whiteboard
  { eye: B(0, 9.2, 1.75), look: B(0, 13, 2.3), fov: 56 }, // milestones
  { eye: B(0, 11.6, 1.6), look: B(0, 20, 1.5), fov: 56 }, // the arch
  { eye: B(0, 14.2, 1.6), look: B(0, 24, 1.6), fov: 62 }, // out into the light
];

/** The logo on the wall, measured in office-v1.blend: front face x, centre y/z, width. */
const LOGO = { x: 6.8685, y: 7.00045, z: 2.55205, w: 3.8067, h: 0.6473 };
/**
 * The hero's end frame (hero.module.css .frame/.cam, AppleHero LOGO_BOX): logo centre and width.
 * Projected from the daylight film's final camera (domino-v3-light.blend, lens 42.5 mm).
 */
const HERO = { top: 0.49896, width: 0.41046, overscan: 1.04, aspect: 16 / 9 };
/** Distance from the logo wall for the match frame: clear of the pendants and the desk. */
const MATCH_DIST = 4.7;

/**
 * The camera that shows the 3D logo on exactly the pixels where the hero drew the official SVG:
 * same width, same centre, for any viewport. viewW/H is the window; canvasH the canvas height.
 * Distance is fixed; the field of view is solved so the logo lands at the hero's size.
 */
export function matchStop(viewW: number, viewH: number, canvasH: number): Stop {
  const fw = Math.max(viewW, viewH * HERO.aspect);
  const fh = Math.max(viewW / HERO.aspect, viewH);
  const logoPx = HERO.width * HERO.overscan * fw;
  const offPx = (HERO.top - 0.5) * HERO.overscan * fh; // + is below the centre of the screen
  const fov = THREE.MathUtils.radToDeg(2 * Math.atan((LOGO.w * canvasH) / (2 * MATCH_DIST * logoPx)));
  const z = LOGO.z + offPx * (LOGO.w / logoPx);
  return { eye: B(LOGO.x - MATCH_DIST, LOGO.y, z), look: B(LOGO.x, LOGO.y, z), fov };
}

const BAKED = ["W_shell", "W_floor", "W_desk", "W_shelves", "W_lounge", "W_meet", "W_logo", "W_reception", "W_lamp0", "W_lamp1", "W_lamp2"] as const;
/** Pendant pivots at the ceiling (Blender y of each lamp). */
const LAMP_Y = [4.7, 6.8, 8.9];

export type OfficeState = { focus: number; hover: string | null };

function Room({ state, onHover }: { state: MutableRefObject<OfficeState>; onHover: (n: string | null) => void }) {
  const { scene } = useGLTF("/world/office/office.glb", "/draco/");
  const maps = useTexture(BAKED.map((n) => `/world/office/${n}.webp`));
  const lamps = useRef<(THREE.Group | null)[]>([]);
  const canvases = useRef<Map<string, { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture; draw: (typeof SURFACES)[string] }>>(new Map());

  const parts = useMemo(() => {
    resolveFont();
    const byName = new Map<string, THREE.Texture>();
    BAKED.forEach((n, i) => {
      const t = maps[i];
      if (!t) return;
      t.flipY = false;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.channel = 1; // the "bake" UV layer
      byName.set(n, t);
    });
    const fixed: THREE.Object3D[] = [];
    const lampMeshes: THREE.Object3D[] = [];
    const surfaces: THREE.Mesh[] = [];
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const name = o.name;
      const surf = SURFACES[name];
      if (surf) {
        const cv = document.createElement("canvas");
        cv.width = surf.w;
        cv.height = surf.h;
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        const tex = new THREE.CanvasTexture(cv);
        tex.flipY = false; // glTF UVs have V pointing down
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        surf.draw(ctx, surf.w, surf.h, 0);
        tex.needsUpdate = true;
        o.material = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
        canvases.current.set(name, { ctx, tex, draw: surf });
        surfaces.push(o);
        return;
      }
      const map = byName.get(name);
      if (map && !o.geometry.getAttribute("uv1")) map.channel = 0;
      o.material = new THREE.MeshBasicMaterial({ map: map ?? null, color: map ? "#ffffff" : "#dfe6ef", toneMapped: false });
      if (name.startsWith("W_lamp")) lampMeshes.push(o);
      else fixed.push(o);
    });
    return { fixed, lampMeshes, surfaces };
  }, [scene, maps]);

  const lastDraw = useRef(0);
  useFrame(() => {
    const t = performance.now() / 1000;
    // Screens refresh at 24 fps; the camera and motion stay at full rate.
    if (t - lastDraw.current > 1 / 24) {
      lastDraw.current = t;
      canvases.current.forEach(({ ctx, tex, draw }) => {
        if (!draw.live) return;
        draw.draw(ctx, draw.w, draw.h, t);
        tex.needsUpdate = true;
      });
    }
    lamps.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.x = Math.sin(t * 0.7 + i * 1.3) * 0.012;
      g.rotation.z = Math.sin(t * 0.55 + i * 0.7) * 0.01;
    });
  });

  return (
    <group>
      {parts.fixed.map((o) => (
        <primitive key={o.uuid} object={o} />
      ))}
      {parts.lampMeshes.map((o, i) => {
        const pivot = B(0, LAMP_Y[i] ?? 0, 4.6);
        return (
          <group key={o.uuid} position={pivot} ref={(g) => void (lamps.current[i] = g)}>
            <group position={pivot.clone().negate()}>
              <primitive object={o} />
            </group>
          </group>
        );
      })}
      {parts.surfaces.map((o) => (
        <primitive
          key={o.uuid}
          object={o}
          onPointerOver={(e: { stopPropagation: () => void }) => {
            e.stopPropagation();
            state.current.hover = o.name;
            onHover(o.name);
          }}
          onPointerOut={() => {
            state.current.hover = null;
            onHover(null);
          }}
        />
      ))}
    </group>
  );
}

/** Real plants keep their own materials, lit to match the bake. */
function Plants() {
  const { scene } = useGLTF("/world/office/plants.glb", "/draco/");
  const roots = useMemo(() => scene.children.slice(), [scene]);
  useFrame(() => {
    const t = performance.now() / 1000;
    roots.forEach((r, i) => {
      r.rotation.z = Math.sin(t * 0.6 + i * 1.7) * 0.006;
      r.rotation.x = Math.sin(t * 0.45 + i) * 0.005;
    });
  });
  return <primitive object={scene} />;
}

/**
 * The face of the A's gradient stroke, drawn from the official SVG path and gradient, 2 mm in
 * front of the 3D stroke. The bake's view transform washes the gradient out; the brand colours
 * must be the file's, and they must match the SVG the hero hands over.
 */
function LogoFace() {
  const tex = useMemo(() => {
    const k = 4;
    const cv = document.createElement("canvas");
    cv.width = 673 * k;
    cv.height = 114 * k;
    const ctx = cv.getContext("2d");
    if (ctx) {
      const g = LOGO_GRADIENT;
      ctx.scale(k, k);
      const grad = ctx.createLinearGradient(g.x1, g.y1, g.x2, g.y2);
      g.stops.forEach(([o, c]) => grad.addColorStop(o, c));
      ctx.fillStyle = grad;
      ctx.fill(new Path2D(LOGO_A_STROKE));
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);
  return (
    <mesh position={B(LOGO.x - 0.002, LOGO.y, LOGO.z)} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[LOGO.w, LOGO.h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

/** The view out of the windows: the garden panorama, blurred and softened like a bright day seen
 *  from inside, so the room has depth without pulling the eye outside. */
export function Garden() {
  const { scene } = useThree();
  const tex = useTexture("/world/office/garden.webp");
  useEffect(() => {
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    scene.background = tex;
    scene.backgroundRotation.set(0, Math.PI, 0);
    scene.backgroundBlurriness = 0.09;
    scene.backgroundIntensity = 1.05;
    return () => {
      scene.background = null;
    };
  }, [scene, tex]);
  return null;
}

function Rig({ state }: { state: MutableRefObject<OfficeState> }) {
  const { camera, pointer, size } = useThree();
  const eye = useRef(STOPS[0]?.eye.clone() ?? new THREE.Vector3());
  const look = useRef(STOPS[0]?.look.clone() ?? new THREE.Vector3());
  const match = useMemo(() => matchStop(window.innerWidth, window.innerHeight, size.height), [size]);
  useFrame((_, dt) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const stops = [match, ...STOPS.slice(1)];
    const f = Math.min(stops.length - 1, Math.max(0, state.current.focus));
    const i = Math.floor(f);
    const k = f - i;
    const a = stops[i];
    const b = stops[Math.min(stops.length - 1, i + 1)];
    if (!a || !b) return;
    const e = a.eye.clone().lerp(b.eye, k);
    const l = a.look.clone().lerp(b.look, k);
    const fov = a.fov + (b.fov - a.fov) * k;
    // No cursor drift on the match frame: it has to sit exactly where the hero left the logo.
    const drift = Math.min(1, f);
    const fwd = l.clone().sub(e).normalize();
    const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
    e.addScaledVector(right, pointer.x * 0.12 * drift).add(new THREE.Vector3(0, pointer.y * 0.06 * drift, 0));
    l.addScaledVector(right, pointer.x * 0.25 * drift).add(new THREE.Vector3(0, pointer.y * 0.15 * drift, 0));
    const s = f < 0.002 ? 1 : Math.min(1, dt * 3.5);
    eye.current.lerp(e, s);
    look.current.lerp(l, s);
    camera.position.copy(eye.current);
    camera.lookAt(look.current);
    camera.fov += (fov - camera.fov) * s;
    camera.updateProjectionMatrix();
  });
  return null;
}

export default function Office3D({
  state,
  onHover,
  onReady,
}: {
  state: MutableRefObject<OfficeState>;
  onHover: (n: string | null) => void;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
      camera={{ position: STOPS[0]?.eye.toArray(), fov: 30, near: 0.05, far: 500 }}
      onCreated={() => onReady()}
      style={{ position: "absolute", inset: 0 }}
    >
      <hemisphereLight args={["#eef3fb", "#8a7a66", 1.5]} />
      <directionalLight position={B(-9, -3.5, 6).toArray()} intensity={2.6} color="#fff6ec" />
      <color attach="background" args={["#f4f6f9"]} />
      <Garden />
      <Room state={state} onHover={onHover} />
      <LogoFace />
      <Plants />
      <Rig state={state} />
    </Canvas>
  );
}

useGLTF.preload("/world/office/office.glb", "/draco/");
useGLTF.preload("/world/office/plants.glb", "/draco/");
