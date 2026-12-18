import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { nunitoFont, PALETTE, poppinsFont } from "../fonts";

type SceneAtmosphereProps = {
  readonly sceneLabel: string;
};

/**
 * Generates a smooth SVG sine wave path from (0, 0) along +X axis
 * so it can be positioned and rotated cleanly with SVG transforms.
 */
const buildWavePath = ({
  length,
  amplitude,
  wavelength,
  phase,
}: {
  readonly length: number;
  readonly amplitude: number;
  readonly wavelength: number;
  readonly phase: number;
}): string => {
  const steps = Math.max(12, Math.floor(length / 10));
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * length;
    const envelope = Math.min(1, x / 36);
    const y =
      Math.sin((x / wavelength) * Math.PI * 2 - phase) * amplitude * envelope;
    points.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(" ");
};

const STARS = [
  { x: 130, y: 180, r: 6, phase: 0.2 },
  { x: 890, y: 210, r: 8, phase: 1.1 },
  { x: 960, y: 470, r: 5, phase: 2.3 },
  { x: 760, y: 340, r: 7, phase: 3.4 },
  { x: 120, y: 690, r: 6, phase: 4.0 },
  { x: 930, y: 780, r: 7, phase: 5.1 },
  { x: 195, y: 960, r: 5, phase: 2.7 },
] as const;

const AIR_MOLECULES = [
  { x: 250, y: 1090, r: 16, phase: 0.5 },
  { x: 390, y: 995, r: 20, phase: 1.4 },
  { x: 695, y: 985, r: 19, phase: 2.2 },
  { x: 835, y: 1095, r: 16, phase: 3.1 },
  { x: 330, y: 1185, r: 15, phase: 4.3 },
  { x: 755, y: 1175, r: 17, phase: 5.0 },
  { x: 540, y: 1140, r: 18, phase: 1.9 },
] as const;

export const SceneAtmosphere: React.FC<SceneAtmosphereProps> = ({
  sceneLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Circle wipe from frame 0 to 22 (global frames 100..122)
  const wipeProgress = interpolate(frame, [0, 22], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const wipeRadiusPx = interpolate(wipeProgress, [0, 1], [0, 1950]);

  // Sun bouncy entrance
  const sunPop = spring({
    frame: frame - 8,
    fps,
    config: { damping: 11, stiffness: 155, mass: 0.8 },
  });

  // Earth & atmosphere entrance
  const earthPop = spring({
    frame: frame - 6,
    fps,
    config: { damping: 13, stiffness: 140, mass: 0.9 },
  });

  // Sunlight beam shooting from Sun (235, 430) to Atmosphere Impact (540, 960)
  const beamProgress = interpolate(frame, [14, 34], [0, 1], {
    easing: Easing.bezier(0.25, 1, 0.5, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Scattering impact & splitting into color waves at local frame 32+
  const splitProgress = interpolate(frame, [32, 58], [0, 1], {
    easing: Easing.bezier(0.16, 1, 0.3, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const impactPop = spring({
    frame: frame - 31,
    fps,
    config: { damping: 9, stiffness: 185, mass: 0.7 },
  });

  const headerPop = spring({
    frame: frame - 12,
    fps,
    config: { damping: 12, stiffness: 160, mass: 0.8 },
  });

  const legendPop = spring({
    frame: frame - 42,
    fps,
    config: { damping: 11, stiffness: 160, mass: 0.8 },
  });

  // Continuous micro-movements
  const sunPulse = 1 + Math.sin(frame * 0.16) * 0.035;
  const sunRotation = frame * 0.95;
  const wavePhase = frame * 0.34;
  const fastBluePhase = frame * 0.52;

  const sunX = 235;
  const sunY = 445;
  const impactX = 540;
  const impactY = 965;

  const currentBeamX = interpolate(beamProgress, [0, 1], [sunX, impactX]);
  const currentBeamY = interpolate(beamProgress, [0, 1], [sunY, impactY]);

  // Color wave specs after splitting at atmosphere
  const longWaves = [
    {
      color: PALETTE.pink,
      angle: 66,
      maxLen: 460,
      wavelength: 115,
      amplitude: 20,
      label: "Merah",
    },
    {
      color: PALETTE.yellow,
      angle: 88,
      maxLen: 450,
      wavelength: 90,
      amplitude: 18,
      label: "Kuning",
    },
    {
      color: PALETTE.green,
      angle: 110,
      maxLen: 460,
      wavelength: 72,
      amplitude: 17,
      label: "Hijau",
    },
  ] as const;

  // Short-wavelength blue waves scattering across the atmosphere!
  const blueScatterAngles = [-145, -38, 12, 168, -92] as const;

  return (
    <AbsoluteFill
      className="overflow-hidden"
      style={{
        backgroundColor: PALETTE.navy,
        clipPath: `circle(${wipeRadiusPx}px at 540px 540px)`,
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="absolute inset-0"
      >
        {/* Deep flat vector space circles */}
        <circle cx="540" cy="880" r="760" fill="#162946" />
        <circle cx="540" cy="960" r="520" fill="#1A3052" />

        {/* Twinkling flat vector stars */}
        {STARS.map((st, idx) => {
          const twinkle = 0.55 + Math.sin(frame * 0.18 + st.phase) * 0.45;
          return (
            <circle
              key={idx}
              cx={st.x}
              cy={st.y}
              r={st.r * (0.8 + twinkle * 0.35)}
              fill={idx % 2 === 0 ? PALETTE.cream : PALETTE.yellow}
              opacity={twinkle}
            />
          );
        })}

        {/* Earth & Layered Atmosphere Dome at bottom */}
        <g
          transform={`translate(540, ${interpolate(
            earthPop,
            [0, 1],
            [260, 0]
          )})`}
        >
          {/* Outer Atmosphere Layer */}
          <circle
            cx="0"
            cy="1890"
            r={1040 + Math.sin(frame * 0.08) * 8}
            fill={PALETTE.blue}
            opacity={0.14}
            stroke={PALETTE.blue}
            strokeWidth="4"
            strokeDasharray="18 16"
          />
          {/* Mid Atmosphere Scattering Zone */}
          <circle
            cx="0"
            cy="1890"
            r={915 + Math.cos(frame * 0.09) * 6}
            fill={PALETTE.blue}
            opacity={0.24}
            stroke={PALETTE.blue}
            strokeWidth="6"
          />
          {/* Inner Atmosphere Rim */}
          <circle
            cx="0"
            cy="1890"
            r="770"
            fill={PALETTE.blue}
            opacity={0.34}
          />
          {/* Flat Vector Earth Curve */}
          <circle
            cx="0"
            cy="1890"
            r="640"
            fill={PALETTE.green}
            stroke={PALETTE.cream}
            strokeWidth="10"
          />
          {/* Minimalist landmass patches on Earth */}
          <ellipse
            cx="-180"
            cy="1410"
            rx="165"
            ry="58"
            fill={PALETTE.yellow}
            opacity={0.45}
          />
          <ellipse
            cx="210"
            cy="1450"
            rx="190"
            ry="64"
            fill={PALETTE.blue}
            opacity={0.45}
          />
        </g>

        {/* Floating Air Molecule Particles in Atmosphere */}
        {AIR_MOLECULES.map((mol, idx) => {
          const bobX = Math.cos(frame * 0.11 + mol.phase) * 9;
          const bobY = Math.sin(frame * 0.14 + mol.phase) * 9;
          const glow = frame >= 34 ? 0.95 : 0.45;
          return (
            <g
              key={idx}
              transform={`translate(${mol.x + bobX}, ${mol.y + bobY})`}
            >
              <circle
                cx="0"
                cy="0"
                r={mol.r + 8}
                fill={PALETTE.blue}
                opacity={frame >= 36 ? 0.28 : 0.1}
              />
              <circle
                cx="0"
                cy="0"
                r={mol.r}
                fill={frame >= 36 ? PALETTE.blue : PALETTE.cream}
                stroke={PALETTE.cream}
                strokeWidth="4"
                opacity={glow}
              />
            </g>
          );
        })}

        {/* Incoming White-Gold Sunlight Beam */}
        {beamProgress > 0.01 && (
          <g>
            <line
              x1={sunX}
              y1={sunY}
              x2={currentBeamX}
              y2={currentBeamY}
              stroke={PALETTE.yellow}
              strokeWidth="46"
              strokeLinecap="round"
              opacity={0.32}
            />
            <line
              x1={sunX}
              y1={sunY}
              x2={currentBeamX}
              y2={currentBeamY}
              stroke={PALETTE.cream}
              strokeWidth="20"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Split Color Waves emerging from Atmosphere Impact Point */}
        {splitProgress > 0.01 && (
          <g transform={`translate(${impactX}, ${impactY})`}>
            {/* Long & Mid Wavelengths (Red/Pink, Yellow, Green) passing down */}
            {longWaves.map((w, idx) => {
              const len = Math.max(24, w.maxLen * splitProgress);
              return (
                <g key={idx} transform={`rotate(${w.angle})`}>
                  <path
                    d={buildWavePath({
                      length: len,
                      amplitude: w.amplitude,
                      wavelength: w.wavelength,
                      phase: wavePhase + idx * 0.7,
                    })}
                    fill="none"
                    stroke={w.color}
                    strokeWidth="13"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Short-Wavelength Blue Light scattering in ALL directions! */}
            {blueScatterAngles.map((angle, idx) => {
              const staggered = interpolate(
                frame,
                [34 + idx * 2, 58 + idx * 2],
                [0, 1],
                {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }
              );
              const len = Math.max(20, 340 * staggered);
              if (staggered <= 0.01) return null;
              return (
                <g key={idx} transform={`rotate(${angle})`}>
                  {/* Soft flat blue halo */}
                  <path
                    d={buildWavePath({
                      length: len,
                      amplitude: 20,
                      wavelength: 40,
                      phase: fastBluePhase + idx,
                    })}
                    fill="none"
                    stroke={PALETTE.blue}
                    strokeWidth="24"
                    strokeLinecap="round"
                    opacity={0.28}
                  />
                  {/* Crisp high-frequency blue wave */}
                  <path
                    d={buildWavePath({
                      length: len,
                      amplitude: 19,
                      wavelength: 40,
                      phase: fastBluePhase + idx,
                    })}
                    fill="none"
                    stroke={PALETTE.blue}
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Glowing blue photon tip */}
                  <circle
                    cx={len}
                    cy={
                      Math.sin((len / 40) * Math.PI * 2 - (fastBluePhase + idx)) *
                      19
                    }
                    r="13"
                    fill={PALETTE.cream}
                    stroke={PALETTE.blue}
                    strokeWidth="7"
                  />
                </g>
              );
            })}

            {/* Central Prism / Molecule Collision Burst */}
            <g
              transform={`scale(${
                impactPop * (1 + Math.sin(frame * 0.22) * 0.08)
              })`}
            >
              <circle
                cx="0"
                cy="0"
                r="56"
                fill={PALETTE.blue}
                opacity={0.35}
              />
              <circle
                cx="0"
                cy="0"
                r="34"
                fill={PALETTE.cream}
                stroke={PALETTE.yellow}
                strokeWidth="10"
              />
            </g>
          </g>
        )}

        {/* 2D Flat Vector Sun with Rotating Rays */}
        <g
          transform={`translate(${sunX}, ${sunY}) scale(${
            sunPop * sunPulse
          })`}
        >
          {/* Warm aura circles */}
          <circle
            cx="0"
            cy="0"
            r="175"
            fill={PALETTE.yellow}
            opacity={0.16}
          />
          <circle
            cx="0"
            cy="0"
            r="142"
            fill={PALETTE.yellow}
            opacity={0.28}
          />

          {/* 12 Rotating geometric triangle rays */}
          <g transform={`rotate(${sunRotation})`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <path
                  d="M -16 -125 L 0 -158 L 16 -125 Z"
                  fill={i % 2 === 0 ? PALETTE.yellow : PALETTE.pink}
                  stroke={PALETTE.cream}
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>

          {/* Main sun disc */}
          <circle
            cx="0"
            cy="0"
            r="104"
            fill={PALETTE.yellow}
            stroke={PALETTE.cream}
            strokeWidth="10"
          />
          {/* Friendly flat vector face on the Sun */}
          <circle cx="-30" cy="-10" r="10" fill={PALETTE.navy} />
          <circle cx="34" cy="-10" r="10" fill={PALETTE.navy} />
          <ellipse
            cx="-52"
            cy="10"
            rx="14"
            ry="8"
            fill={PALETTE.pink}
            opacity={0.55}
          />
          <ellipse
            cx="54"
            cy="10"
            rx="14"
            ry="8"
            fill={PALETTE.pink}
            opacity={0.55}
          />
          <path
            d="M -22 20 Q 2 42 26 20"
            fill="none"
            stroke={PALETTE.navy}
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>

        {/* Circle Wipe Ring Highlight during opening transition */}
        {wipeProgress < 0.98 && (
          <circle
            cx="540"
            cy="540"
            r={Math.max(1, wipeRadiusPx - 10)}
            fill="none"
            stroke={PALETTE.yellow}
            strokeWidth="24"
          />
        )}
      </svg>

      {/* Top Safe-Zone Title Pill */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center px-[80px]"
        style={{
          top: 130,
          scale: `${headerPop}`,
          translate: `0px ${Math.sin(frame * 0.12) * 4}px`,
        }}
      >
        <div
          className="rounded-3xl px-10 py-4 text-center"
          style={{
            fontFamily: poppinsFont,
            fontWeight: 800,
            fontSize: 48,
            lineHeight: 1.2,
            backgroundColor: PALETTE.cream,
            color: PALETTE.navy,
            border: `7px solid ${PALETTE.yellow}`,
            boxShadow: "0 10px 0 rgba(0, 0, 0, 0.28)",
          }}
        >
          {sceneLabel}
        </div>
      </div>

      {/* Bottom Safe-Zone Wavelength Legend Badges */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center gap-4 px-[80px]"
        style={{
          bottom: 130,
          scale: `${legendPop}`,
          translate: `0px ${Math.cos(frame * 0.13) * 5}px`,
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div
            className="flex items-center gap-3 rounded-full px-7 py-3"
            style={{
              backgroundColor: PALETTE.navy,
              border: `5px solid ${PALETTE.pink}`,
              color: PALETTE.cream,
              fontFamily: nunitoFont,
              fontWeight: 800,
              fontSize: 38,
            }}
          >
            <span
              className="inline-block h-6 w-6 rounded-full"
              style={{ backgroundColor: PALETTE.pink }}
            />
            Merah: Lurus
          </div>
          <div
            className="flex items-center gap-3 rounded-full px-7 py-3"
            style={{
              backgroundColor: PALETTE.blue,
              border: `5px solid ${PALETTE.cream}`,
              color: PALETTE.cream,
              fontFamily: nunitoFont,
              fontWeight: 800,
              fontSize: 40,
            }}
          >
            <span
              className="inline-block h-6 w-6 rounded-full"
              style={{ backgroundColor: PALETTE.yellow }}
            />
            Biru: Terpecah!
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
