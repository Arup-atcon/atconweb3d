import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { useMemo } from "react";

import { clamp01, Cube, rng, SPACING, Studio, useMaterials, type Kind } from "./studio";

/**
 * One loop per ATCON service, all in the hero's chrome language.
 * Every motion is periodic in the loop phase p ∈ [0, 1), so each loop is seamless.
 *
 *   simplify  scattered fragments settle into three clean layers
 *   embed     a blue cube docks into the one empty slot of a lattice
 *   data      a blue signal wave runs diagonally through a lattice
 *   scale     one cube grows shell by shell into a 4×4×4 system
 *   automate  a ring of modules circulates around a turning hub
 */

export type ServiceKind = "simplify" | "embed" | "data" | "scale" | "automate";

export type ServiceCoreProps = {
  readonly kind: ServiceKind;
  readonly accent: string;
  readonly background: string;
  readonly glow: string;
  readonly dark: boolean;
};

const ease = Easing.bezier(0.65, 0, 0.35, 1);
const TAU = Math.PI * 2;

/* ------------------------------ simplify ------------------------------ */
const Simplify = ({ p, m }: { p: number; m: Record<Kind, THREE.Material> }) => {
  const pieces = useMemo(() => {
    const r = rng(21);
    const out: { target: THREE.Vector3; chaos: THREE.Vector3; rot: THREE.Euler; delay: number; kind: Kind }[] = [];
    for (let layer = 0; layer < 3; layer++)
      for (let x = 0; x < 3; x++)
        for (let z = 0; z < 3; z++) {
          const target = new THREE.Vector3((x - 1) * SPACING, (layer - 1) * 0.66, (z - 1) * SPACING);
          const dir = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
          out.push({
            target,
            chaos: dir.multiplyScalar(1.6 + r() * 1.3),
            rot: new THREE.Euler(r() * TAU, r() * TAU, r() * TAU),
            delay: r(),
            kind: layer === 1 ? "glass" : layer === 2 && x === 1 && z === 1 ? "accent" : "chrome",
          });
        }
    return out;
  }, []);
  const t = interpolate(p, [0, 0.12, 0.5, 0.8, 1], [0, 0, 1, 1, 0]);
  return (
    <group rotation={[0.55, Math.PI / 4 + Math.sin(p * TAU) * 0.3, 0]}>
      {pieces.map((pc, i) => {
        const local = ease(clamp01((t - pc.delay * 0.5) / 0.5));
        const f = 1 - local;
        return (
          <Cube
            key={i}
            position={new THREE.Vector3().lerpVectors(pc.chaos, pc.target, local)}
            rotation={[pc.rot.x * f, pc.rot.y * f, pc.rot.z * f]}
            scale={0.88 + 0.12 * local}
            material={m[pc.kind]}
          />
        );
      })}
    </group>
  );
};

/* -------------------------------- embed -------------------------------- */
const Embed = ({ p, m }: { p: number; m: Record<Kind, THREE.Material> }) => {
  const slot = new THREE.Vector3(SPACING, SPACING, SPACING);
  const away = slot.clone().add(new THREE.Vector3(1.5, 1.3, 0.4));
  const inT = ease(clamp01((p - 0.1) / 0.35));
  const outT = ease(clamp01((p - 0.8) / 0.2));
  const k = inT - outT;
  const cubes: React.ReactNode[] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) {
        if (x === 1 && y === 1 && z === 1) continue;
        cubes.push(
          <Cube
            key={`${x}${y}${z}`}
            position={[x * SPACING, y * SPACING, z * SPACING]}
            material={(x + y + z) % 2 === 0 ? m.chrome : m.glass}
          />,
        );
      }
  return (
    <group rotation={[0.5, Math.PI / 4 + Math.sin(p * TAU) * 0.2, 0]}>
      {cubes}
      <Cube
        position={new THREE.Vector3().lerpVectors(away, slot, k)}
        rotation={[(1 - k) * 0.9, (1 - k) * 1.6, 0]}
        material={m.accent}
      />
    </group>
  );
};

/* -------------------------------- data --------------------------------- */
const Data = ({ p, m }: { p: number; m: Record<Kind, THREE.Material> }) => {
  const cubes: React.ReactNode[] = [];
  const h = 1.5 * SPACING;
  for (let x = 0; x < 4; x++)
    for (let y = 0; y < 4; y++)
      for (let z = 0; z < 4; z++) {
        const d = (x + y + z) / 9;
        const w = Math.sin(TAU * (p * 2 - d));
        const lit = clamp01((w - 0.55) / 0.45);
        cubes.push(
          <Cube
            key={`${x}${y}${z}`}
            position={[x * SPACING - h, y * SPACING - h + lit * 0.1, z * SPACING - h]}
            scale={1 - lit * 0.06}
            material={lit > 0.35 ? m.accent : (x + z) % 3 === 0 ? m.glass : m.chrome}
          />,
        );
      }
  return <group rotation={[0.5, Math.PI / 4 + Math.sin(p * TAU) * 0.15, 0]}>{cubes}</group>;
};

/* -------------------------------- scale -------------------------------- */
const Scale = ({ p, m }: { p: number; m: Record<Kind, THREE.Material> }) => {
  const shell = (k: number) => ease(clamp01((p - 0.06 - k * 0.15) / 0.12));
  const out = 1 - ease(clamp01((p - 0.84) / 0.14));
  const size = 1 + shell(1) + shell(2) + shell(3);
  const off = -((size - 1) * SPACING) / 2;
  const cubes: React.ReactNode[] = [];
  for (let x = 0; x < 4; x++)
    for (let y = 0; y < 4; y++)
      for (let z = 0; z < 4; z++) {
        const k = Math.max(x, y, z);
        const s = shell(k) * out;
        cubes.push(
          <Cube
            key={`${x}${y}${z}`}
            position={[x * SPACING + off, y * SPACING + off, z * SPACING + off]}
            scale={s}
            material={k === 0 ? m.accent : k === 2 ? m.glass : m.chrome}
          />,
        );
      }
  return <group rotation={[0.5, Math.PI / 4 + p * 0.6, 0]}>{cubes}</group>;
};

/* ------------------------------- automate ------------------------------ */
const Automate = ({ p, m }: { p: number; m: Record<Kind, THREE.Material> }) => {
  const n = 12;
  const ring: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    // Advances 4 slots per loop; the accent pattern repeats every 4, so it is seamless.
    const ang = (i / n) * TAU + p * (TAU / 3);
    ring.push(
      <Cube
        key={i}
        position={[Math.cos(ang) * 1.55, Math.sin(ang * 3) * 0.12, Math.sin(ang) * 1.55]}
        rotation={[0, -ang, 0]}
        scale={0.82}
        material={i % 4 === 0 ? m.accent : i % 2 === 0 ? m.glass : m.chrome}
      />,
    );
  }
  const hub: React.ReactNode[] = [];
  for (let x = 0; x < 2; x++)
    for (let y = 0; y < 2; y++)
      for (let z = 0; z < 2; z++)
        hub.push(
          <Cube
            key={`${x}${y}${z}`}
            position={[(x - 0.5) * SPACING, (y - 0.5) * SPACING, (z - 0.5) * SPACING]}
            material={(x + y + z) % 2 === 0 ? m.chrome : m.glass}
          />,
        );
  return (
    <group rotation={[0.42, 0, 0]}>
      {ring}
      {/* A 2×2×2 hub is symmetric under a quarter turn, so this loops cleanly. */}
      <group rotation={[0, p * (Math.PI / 2), 0]}>{hub}</group>
    </group>
  );
};

export const ServiceCore = ({ kind, accent, background, glow, dark }: ServiceCoreProps) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const m = useMaterials(accent);
  const p = frame / durationInFrames;
  return (
    <Studio background={background} glow={glow} dark={dark} shadow={{ width: 46, opacity: 0.8 }} cameraZ={kind === "automate" ? (dark ? 6.2 : 6.6) : 8.2}>
      {kind === "simplify" ? <Simplify p={p} m={m} /> : null}
      {kind === "embed" ? <Embed p={p} m={m} /> : null}
      {kind === "data" ? <Data p={p} m={m} /> : null}
      {kind === "scale" ? <Scale p={p} m={m} /> : null}
      {kind === "automate" ? <Automate p={p} m={m} /> : null}
    </Studio>
  );
};
