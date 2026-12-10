import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import * as THREE from "three";

/** Shared look for every ATCON render: chrome, tinted glass, ATCON blue. */

export type Kind = "chrome" | "glass" | "accent";
export const PIECE = 0.44;
export const SPACING = 0.56;

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function useMaterials(accent: string): Record<Kind, THREE.Material> {
  return useMemo(
    () => ({
      chrome: new THREE.MeshPhysicalMaterial({
        color: "#e4e8ee",
        metalness: 1,
        roughness: 0.07,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: "#eef3ff",
        metalness: 0,
        roughness: 0.02,
        transmission: 0.96,
        thickness: 1.4,
        ior: 1.6,
        clearcoat: 1,
        specularIntensity: 1,
        attenuationColor: new THREE.Color("#c4d6f5"),
        attenuationDistance: 1.6,
      }),
      accent: new THREE.MeshPhysicalMaterial({
        color: accent,
        metalness: 0.15,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    }),
    [accent],
  );
}

export const Cube = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  material,
}: {
  position: THREE.Vector3 | [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  material: THREE.Material;
}) =>
  scale <= 0.001 ? null : (
    <RoundedBox
      args={[PIECE, PIECE, PIECE]}
      radius={0.06}
      smoothness={4}
      position={position}
      rotation={rotation}
      scale={scale}
      material={material}
    />
  );

/** Grey cyc, long softboxes and black flags: chrome needs contrast to read as metal. */
const StudioLights = ({ dark }: { dark: boolean }) => (
  <>
    <Environment resolution={1024} frames={1}>
      <color attach="background" args={[dark ? "#2a2f36" : "#8d96a0"]} />
      <Lightformer form="rect" intensity={4} position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[14, 5, 1]} />
      <Lightformer form="rect" intensity={6} position={[-7, 2, 1]} rotation-y={Math.PI / 2} scale={[1.2, 9, 1]} />
      <Lightformer form="rect" intensity={6} position={[7, 0, 1]} rotation-y={-Math.PI / 2} scale={[1.2, 9, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[0, 1, 7]} scale={[10, 0.8, 1]} />
      <Lightformer form="rect" intensity={2} color="#9cc0ff" position={[0, -4, -6]} scale={[16, 3, 1]} />
      <Lightformer form="rect" intensity={1} color="#0b0d10" position={[-4, -2, 6]} rotation-y={0.6} scale={[5, 6, 1]} />
      <Lightformer form="rect" intensity={1} color="#0b0d10" position={[5, 3, -5]} rotation-y={-2.4} scale={[6, 5, 1]} />
    </Environment>
    <ambientLight intensity={0.15} />
    <directionalLight position={[4, 6, 5]} intensity={0.6} />
  </>
);

export const Studio = ({
  background,
  glow,
  dark = false,
  shadow,
  cameraZ = 9,
  children,
}: {
  background: string;
  glow: string;
  dark?: boolean;
  /** Floor shadow: width in % of frame and opacity 0..1. */
  shadow?: { width: number; opacity: number };
  cameraZ?: number;
  children: React.ReactNode;
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(60% 55% at 50% 45%, ${glow} 0%, ${background} 72%)`,
      }}
    >
      {shadow ? (
        <AbsoluteFill
          style={{
            top: "74%",
            height: "12%",
            left: "50%",
            width: `${shadow.width}%`,
            translate: "-50% 0",
            borderRadius: "50%",
            background: dark
              ? "radial-gradient(closest-side, rgba(0,0,0,0.6), rgba(0,0,0,0.2) 55%, transparent)"
              : "radial-gradient(closest-side, rgba(20,28,40,0.28), rgba(20,28,40,0.1) 55%, transparent)",
            opacity: shadow.opacity,
            filter: "blur(18px)",
          }}
        />
      ) : null}
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, cameraZ], fov: 32 }}
        gl={{
          antialias: true,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: dark ? 1.05 : 0.95,
        }}
        dpr={1}
      >
        <StudioLights dark={dark} />
        {children}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
