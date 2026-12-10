import { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";

import { clamp01, Cube, rng, SPACING, Studio, useMaterials, type Kind } from "./studio";

/**
 * ATCON hero — "chaos → order".
 * `scrub` renders a one-way assembly (chaos at frame 0, locked lattice at the
 * end) for the website's scroll-scrubbed image sequence. Otherwise it is a
 * seamless loop: assemble, hold, release.
 */

export type HeroLatticeProps = {
  readonly accent: string;
  readonly background: string;
  readonly glow: string;
  readonly scrub: boolean;
};

const N = 4;

type Piece = {
  grid: THREE.Vector3;
  chaos: THREE.Vector3;
  chaosRot: THREE.Euler;
  drift: THREE.Vector3;
  phase: number;
  delay: number;
  kind: Kind;
};

function buildPieces(): Piece[] {
  const r = rng(11);
  const half = ((N - 1) * SPACING) / 2;
  const out: Piece[] = [];
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++)
      for (let z = 0; z < N; z++) {
        const grid = new THREE.Vector3(x * SPACING - half, y * SPACING - half, z * SPACING - half);
        const dir = grid
          .clone()
          .add(new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9));
        if (dir.lengthSq() < 0.01) dir.set(r() - 0.5, 1, r() - 0.5);
        dir.normalize();
        const chaos = dir.multiplyScalar(2.2 + r() * 2.6);
        chaos.y *= 0.7;
        const roll = r();
        out.push({
          grid,
          chaos,
          chaosRot: new THREE.Euler(r() * Math.PI * 2, r() * Math.PI * 2, r() * Math.PI),
          drift: new THREE.Vector3(r() * 0.25, r() * 0.35, r() * 0.25),
          phase: r() * Math.PI * 2,
          delay: r(),
          kind: roll < 0.1 ? "accent" : roll < 0.32 ? "glass" : "chrome",
        });
      }
  return out;
}

const ease = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 = chaos, 1 = lattice. */
function assembly(frame: number, fps: number, total: number, scrub: boolean) {
  if (scrub) {
    return interpolate(frame, [0.04 * total, 0.88 * total], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  return interpolate(frame, [0, 1.2 * fps, 3.6 * fps, 6.2 * fps, 8 * fps], [0, 0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
}

const Sculpture = ({ accent, scrub }: { accent: string; scrub: boolean }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const pieces = useMemo(buildPieces, []);
  const materials = useMaterials(accent);

  const progress = frame / durationInFrames;
  const t = assembly(frame, fps, durationInFrames, scrub);
  const a = progress * Math.PI * 2;
  // Scrub: the camera swings a quarter turn into the iconic three-quarter view.
  const rotY = scrub ? Math.PI / 4 - 0.9 * (1 - ease(progress)) : Math.PI / 4 + Math.sin(a) * 0.5;
  const rotX = scrub ? 0.5 : 0.5 + Math.sin(a) * 0.06;

  return (
    <group rotation={[rotX, rotY, 0]} position={[0, 0.15, 0]}>
      {pieces.map((p, i) => {
        const w = 0.45;
        const local = ease(clamp01((t - p.delay * (1 - w)) / w));
        const float = 1 - local;
        const pos = new THREE.Vector3().lerpVectors(p.chaos, p.grid, local);
        pos.x += Math.sin(a + p.phase) * p.drift.x * float;
        pos.y += Math.sin(a * 2 + p.phase) * p.drift.y * float;
        pos.z += Math.cos(a + p.phase) * p.drift.z * float;
        return (
          <Cube
            key={i}
            position={pos}
            rotation={[
              p.chaosRot.x * float + Math.sin(a + p.phase) * 0.6 * float,
              p.chaosRot.y * float + a * float,
              p.chaosRot.z * float,
            ]}
            scale={0.86 + 0.14 * local}
            material={materials[p.kind]}
          />
        );
      })}
    </group>
  );
};

export const HeroLattice = ({ accent, background, glow, scrub }: HeroLatticeProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = assembly(frame, fps, durationInFrames, scrub);
  return (
    <Studio
      background={background}
      glow={glow}
      cameraZ={scrub ? 6.6 : 9}
      shadow={{ width: interpolate(t, [0, 1], [62, 26]), opacity: interpolate(t, [0, 1], [0.35, 1]) }}
    >
      <Sculpture accent={accent} scrub={scrub} />
    </Studio>
  );
};
