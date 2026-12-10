"use client";

import { useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

/**
 * The services stage, live. Geometry and light come from Blender (motion/blender/stage-v4.blend):
 * every surface carries its own baked Cycles texture, so the page shows the render's light and
 * shadow while staying interactive. Blender is Z-up; glTF/three is Y-up: (x, y, z) -> (x, z, -y).
 */

const BLENDER_LENS = 28;
const SENSOR_HALF = 18;
const SKY = "#c1ccd8";
const GROUND = "#b9ceee";

/** Pedestal angles in Blender (degrees around Z), left to right as seen by the camera. */
const ANGLES = [56, 28, 0, -28, -56];
const R = 4;
export const pedestal = (i: number) => {
  const a = THREE.MathUtils.degToRad(ANGLES[i] ?? 0);
  return new THREE.Vector3(R * Math.cos(a), 1.55, -R * Math.sin(a));
};

/** Camera poses: entry (arriving from the office arch), overview, then one per pedestal. */
const ENTRY = { eye: new THREE.Vector3(-9.6, 1.75, 0), look: new THREE.Vector3(4, 1.75, 0) };
const OVERVIEW = { eye: new THREE.Vector3(-6.8, 4.2, 0), look: new THREE.Vector3(4, 1.5, 0) };
const focusPose = (i: number) => {
  const p = pedestal(i);
  const out = new THREE.Vector3(p.x, 0, p.z).normalize();
  return { eye: p.clone().sub(out.multiplyScalar(3.4)).add(new THREE.Vector3(0, 0.9, 0)), look: p.clone().add(new THREE.Vector3(0, 0.15, 0)) };
};

/** Gear axis: the gears' disc normal, from the Blender rotations, in three space. */
const GEAR_AXIS = new THREE.Vector3(0.883, 0, -0.47).normalize();

const TEX = [
  "W_env",
  "W_floor",
  "W_svc0",
  "W_svc1_static",
  "W_svc1_gearA",
  "W_svc1_gearB",
  "W_svc2",
  "W_svc3",
  "W_svc3_leds",
  "W_svc4",
  "W_svc4_orbit",
] as const;

export type StageState = {
  /** -1 = entry, 0 = overview, 1..5 = focus on a pedestal (fractional between). */
  focus: number;
  hover: number;
};

function Baked({ state, onHover }: { state: MutableRefObject<StageState>; onHover: (i: number) => void }) {
  const { scene } = useGLTF("/world/stage.glb", "/draco/");
  const maps = useTexture(TEX.map((n) => `/world/${n}.webp`));
  const groups = useRef<(THREE.Group | null)[]>([]);
  const gearA = useRef<THREE.Object3D | null>(null);
  const gearB = useRef<THREE.Object3D | null>(null);
  const orbit = useRef<THREE.Object3D | null>(null);
  const leds = useRef<THREE.MeshBasicMaterial | null>(null);

  // Assign baked, unlit materials and sort meshes into one group per service.
  const parts = useMemo(() => {
    const byName = new Map<string, THREE.Texture>();
    TEX.forEach((n, i) => {
      const t = maps[i];
      if (!t) return;
      t.flipY = false;
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      byName.set(n, t);
    });
    const env: THREE.Object3D[] = [];
    const svc: THREE.Object3D[][] = [[], [], [], [], []];
    scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const name = o.name;
      if (name === "W_svc4_globe") {
        o.material = new THREE.MeshPhysicalMaterial({
          color: "#f4f7fb",
          roughness: 0.04,
          transmission: 1,
          thickness: 0.4,
          ior: 1.45,
          transparent: true,
        });
      } else {
        const map = byName.get(name);
        o.material = new THREE.MeshBasicMaterial({ map: map ?? null, color: map ? "#ffffff" : "#dfe6ef", toneMapped: false });
        if (name === "W_svc3_leds") leds.current = o.material as THREE.MeshBasicMaterial;
      }
      if (name === "W_svc1_gearA") gearA.current = o;
      if (name === "W_svc1_gearB") gearB.current = o;
      if (name === "W_svc4_orbit") orbit.current = o;
      const m = /^W_svc(\d)/.exec(name);
      if (m) svc[Number(m[1])]?.push(o);
      else env.push(o);
    });
    // Pivot each service at the bottom centre of its objects, so emphasis scales up from the cap
    // and never uncovers the baked (occluded, black) patch underneath.
    const pivots = svc.map((list) => {
      const box = new THREE.Box3();
      list.forEach((o) => box.expandByObject(o));
      const c = box.getCenter(new THREE.Vector3());
      return new THREE.Vector3(c.x, box.min.y, c.z);
    });
    return { env, svc, pivots };
  }, [scene, maps]);

  useFrame((_, dt) => {
    const t = performance.now() / 1000;
    gearA.current?.rotateOnWorldAxis(GEAR_AXIS, dt * 0.6);
    gearB.current?.rotateOnWorldAxis(GEAR_AXIS, -dt * 0.6 * (14 / 9));
    orbit.current?.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), dt * 0.5);
    if (leds.current) leds.current.color.setScalar(0.75 + 0.25 * Math.sin(t * 3));
    // Hovered or focused service grows slightly from its base; the others settle.
    const active = state.current.hover >= 0 ? state.current.hover : Math.round(state.current.focus) - 1;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const on = i === active;
      const k = on ? 1.07 + Math.sin(t * 1.6) * 0.012 : 1;
      g.scale.setScalar(g.scale.x + (k - g.scale.x) * Math.min(1, dt * 6));
    });
  });

  return (
    <group>
      {parts.env.map((o) => (
        <primitive key={o.uuid} object={o} />
      ))}
      {parts.svc.map((list, i) => {
        const p = parts.pivots[i] ?? new THREE.Vector3();
        return (
          <group key={i} position={p}>
            <group
              ref={(g) => {
                groups.current[i] = g;
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                onHover(i);
              }}
              onPointerOut={() => onHover(-1)}
            >
              <group position={[-p.x, -p.y, -p.z]}>
                {list.map((o) => (
                  <primitive key={o.uuid} object={o} />
                ))}
              </group>
            </group>
          </group>
        );
      })}
    </group>
  );
}

function Plants() {
  const { scene } = useGLTF("/world/plants.glb", "/draco/");
  return <primitive object={scene} />;
}

/** Olive trees outside the arches, as image cards rendered from the full 1M-triangle models. */
const TREES = [
  { src: "/world/tree_0.webp", c: [15.619, 3.878, 6.119], size: 10.162 },
  { src: "/world/tree_1.webp", c: [15.103, 3.373, -4.158], size: 8.836 },
] as const;

function Trees() {
  const maps = useTexture(TREES.map((t) => t.src));
  return (
    <>
      {TREES.map((t, i) => {
        const map = maps[i];
        if (map) map.colorSpace = THREE.SRGBColorSpace;
        const yaw = Math.atan2(-t.c[0], -t.c[2]);
        return (
          <mesh key={t.src} position={[t.c[0], t.c[1], t.c[2]]} rotation={[0, yaw, 0]}>
            <planeGeometry args={[t.size, t.size]} />
            <meshBasicMaterial map={map ?? null} transparent alphaTest={0.4} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </>
  );
}

function Rig({ state }: { state: MutableRefObject<StageState> }) {
  const { camera, size, pointer } = useThree();
  const eye = useRef(ENTRY.eye.clone());
  const look = useRef(ENTRY.look.clone());

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / size.height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(SENSOR_HALF / BLENDER_LENS / aspect));
    camera.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, dt) => {
    const f = state.current.focus;
    // Blend between neighbouring poses: 0 = overview, k = pedestal k-1.
    const lo = Math.floor(f);
    const k = f - lo;
    const pose = (n: number) => (n < 0 ? ENTRY : n === 0 ? OVERVIEW : focusPose(Math.min(4, n - 1)));
    const a = pose(lo);
    const b = pose(lo + 1);
    const e = k > 0 ? a.eye.clone().lerp(b.eye, k) : a.eye.clone();
    const l = k > 0 ? a.look.clone().lerp(b.look, k) : a.look.clone();
    // Cursor drift.
    e.add(new THREE.Vector3(0, pointer.y * 0.25, 0)).add(new THREE.Vector3(pointer.x * 0.35, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(l.x - e.x, l.z - e.z) - Math.PI / 2));
    const s = Math.min(1, dt * 4);
    eye.current.lerp(e, s);
    look.current.lerp(l, s);
    camera.position.copy(eye.current);
    camera.lookAt(look.current);
  });
  return null;
}

export default function Stage3D({
  state,
  onHover,
  onReady,
}: {
  state: MutableRefObject<StageState>;
  onHover: (i: number) => void;
  onReady: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
      camera={{ position: ENTRY.eye.toArray(), near: 0.1, far: 400 }}
      onCreated={() => onReady()}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[SKY]} />
      <hemisphereLight args={["#eef3fb", "#9fb3d1", 1.6]} />
      <directionalLight position={[-6, 8, -5]} intensity={2.2} color="#fff6ec" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[220, 96]} />
        <meshBasicMaterial color={GROUND} toneMapped={false} />
      </mesh>
      <Baked state={state} onHover={onHover} />
      <Plants />
      <Trees />
      <Rig state={state} />
    </Canvas>
  );
}

useGLTF.preload("/world/stage.glb", "/draco/");
useGLTF.preload("/world/plants.glb", "/draco/");
