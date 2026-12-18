import React, { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { mixHex } from "./colorUtils";

export type TimeOfDay = "pagi" | "siang" | "sore" | "malam";
export type EnvironmentMood =
  | "natural"
  | "darurat"
  | "misteri"
  | "blueprint"
  | "topdown";

export type EnvironmentTheme = {
  readonly skyTop: string;
  readonly skyBottom: string;
  readonly horizonGlow: string;
  readonly celestialColor: string;
  readonly celestialGlow: string;
  readonly celestialX: number;
  readonly celestialY: number;
  readonly celestialOpacity: number;
  readonly cloudBase: string;
  readonly cloudShadow: string;
  readonly cloudOpacity: number;
  readonly hillFar: string;
  readonly hillNear: string;
  readonly groundBase: string;
  readonly groundShadow: string;
  readonly pathBase: string;
  readonly pathShadow: string;
  readonly foliageBase: string;
  readonly foliageShadow: string;
  readonly foliageHighlight: string;
  readonly trunkBase: string;
  readonly trunkShadow: string;
  readonly ambientTint: string;
  readonly ambientTintStrength: number;
  readonly rimLightColor: string;
  readonly lightDirection: "left" | "right" | "top";
  readonly fogColor: string;
  readonly fogOpacity: number;
  readonly spotlightColor: string;
  readonly isBlueprint: boolean;
  readonly isTopDown: boolean;
  readonly isEmergency: boolean;
};

const BASE_TIME_THEMES: Record<TimeOfDay, EnvironmentTheme> = {
  pagi: {
    skyTop: "#7CC6FE",
    skyBottom: "#FFF1D0",
    horizonGlow: "#FFE29A",
    celestialColor: "#FFE082",
    celestialGlow: "#FFF5CC",
    celestialX: 220,
    celestialY: 420,
    celestialOpacity: 0.95,
    cloudBase: "#FFFDF7",
    cloudShadow: "#E3EFF8",
    cloudOpacity: 0.9,
    hillFar: "#8ED081",
    hillNear: "#64B868",
    groundBase: "#57B25F",
    groundShadow: "#41954B",
    pathBase: "#EAD7B7",
    pathShadow: "#D5BE97",
    foliageBase: "#49BE68",
    foliageShadow: "#319850",
    foliageHighlight: "#FFF3B0",
    trunkBase: "#8D6346",
    trunkShadow: "#6A4730",
    ambientTint: "#FFE8B8",
    ambientTintStrength: 0.1,
    rimLightColor: "#FFF3C4",
    lightDirection: "left",
    fogColor: "#FFF8E7",
    fogOpacity: 0.14,
    spotlightColor: "#FFF6CC",
    isBlueprint: false,
    isTopDown: false,
    isEmergency: false,
  },
  siang: {
    skyTop: "#4EA8DE",
    skyBottom: "#CAF0F8",
    horizonGlow: "#E8F9FD",
    celestialColor: "#FFD166",
    celestialGlow: "#FFF3B0",
    celestialX: 820,
    celestialY: 280,
    celestialOpacity: 1,
    cloudBase: "#FFFFFF",
    cloudShadow: "#DCEEF8",
    cloudOpacity: 0.95,
    hillFar: "#74C67A",
    hillNear: "#52B765",
    groundBase: "#44AD5B",
    groundShadow: "#318E47",
    pathBase: "#EAD4B0",
    pathShadow: "#D3B98F",
    foliageBase: "#2FBF71",
    foliageShadow: "#1E9655",
    foliageHighlight: "#B7F7CE",
    trunkBase: "#8A5A44",
    trunkShadow: "#66402F",
    ambientTint: "#FFFFFF",
    ambientTintStrength: 0,
    rimLightColor: "#FFFDF2",
    lightDirection: "right",
    fogColor: "#E6F7FF",
    fogOpacity: 0,
    spotlightColor: "#FFFBE0",
    isBlueprint: false,
    isTopDown: false,
    isEmergency: false,
  },
  sore: {
    skyTop: "#6D597A",
    skyBottom: "#FF9F68",
    horizonGlow: "#FFD166",
    celestialColor: "#FFB703",
    celestialGlow: "#FF8FA3",
    celestialX: 250,
    celestialY: 790,
    celestialOpacity: 1,
    cloudBase: "#FFD6BA",
    cloudShadow: "#E5989B",
    cloudOpacity: 0.88,
    hillFar: "#8C7A6B",
    hillNear: "#768948",
    groundBase: "#6A8D39",
    groundShadow: "#4E6B28",
    pathBase: "#DFA878",
    pathShadow: "#C28758",
    foliageBase: "#799B38",
    foliageShadow: "#526E23",
    foliageHighlight: "#FFB703",
    trunkBase: "#734638",
    trunkShadow: "#512E25",
    ambientTint: "#FF9E5E",
    ambientTintStrength: 0.24,
    rimLightColor: "#FFC43D",
    lightDirection: "left",
    fogColor: "#FFB482",
    fogOpacity: 0.16,
    spotlightColor: "#FFD166",
    isBlueprint: false,
    isTopDown: false,
    isEmergency: false,
  },
  malam: {
    skyTop: "#0D1B2A",
    skyBottom: "#1E324A",
    horizonGlow: "#2A4463",
    celestialColor: "#E0ECF8",
    celestialGlow: "#779ECB",
    celestialX: 830,
    celestialY: 320,
    celestialOpacity: 0.85,
    cloudBase: "#273B54",
    cloudShadow: "#18273A",
    cloudOpacity: 0.75,
    hillFar: "#182B3C",
    hillNear: "#1E3748",
    groundBase: "#1B3A44",
    groundShadow: "#122931",
    pathBase: "#3A4E5E",
    pathShadow: "#283845",
    foliageBase: "#1F4E5B",
    foliageShadow: "#13343E",
    foliageHighlight: "#7CC6FE",
    trunkBase: "#382D32",
    trunkShadow: "#231B1F",
    ambientTint: "#1C3554",
    ambientTintStrength: 0.44,
    rimLightColor: "#8ECAE6",
    lightDirection: "top",
    fogColor: "#5C7A99",
    fogOpacity: 0.22,
    spotlightColor: "#FFE599",
    isBlueprint: false,
    isTopDown: false,
    isEmergency: false,
  },
};

export const resolveEnvironmentTheme = (
  timeOfDay: TimeOfDay,
  mood: EnvironmentMood
): EnvironmentTheme => {
  const base = BASE_TIME_THEMES[timeOfDay];

  if (mood === "natural") {
    return base;
  }

  if (mood === "darurat") {
    return {
      ...base,
      skyTop: mixHex(base.skyTop, "#4A0E17", 0.65),
      skyBottom: mixHex(base.skyBottom, "#B21E35", 0.58),
      horizonGlow: "#FF4D6D",
      cloudBase: mixHex(base.cloudBase, "#FF758F", 0.45),
      cloudShadow: mixHex(base.cloudShadow, "#800F2F", 0.5),
      hillFar: mixHex(base.hillFar, "#591D2B", 0.5),
      hillNear: mixHex(base.hillNear, "#4A1925", 0.48),
      groundBase: mixHex(base.groundBase, "#5E2129", 0.45),
      groundShadow: mixHex(base.groundShadow, "#3B1219", 0.5),
      foliageBase: mixHex(base.foliageBase, "#7A283B", 0.48),
      foliageShadow: mixHex(base.foliageShadow, "#481422", 0.52),
      foliageHighlight: "#FF5C77",
      ambientTint: "#EF233C",
      ambientTintStrength: Math.max(base.ambientTintStrength, 0.34),
      rimLightColor: "#FF4D6D",
      fogColor: "#C9184A",
      fogOpacity: Math.max(base.fogOpacity, 0.2),
      spotlightColor: "#FF758F",
      isEmergency: true,
    };
  }

  if (mood === "misteri") {
    return {
      ...base,
      skyTop: mixHex(base.skyTop, "#0B192C", 0.6),
      skyBottom: mixHex(base.skyBottom, "#1E3E5A", 0.55),
      horizonGlow: mixHex(base.horizonGlow, "#48CAE4", 0.3),
      celestialOpacity: base.celestialOpacity * 0.45,
      cloudBase: mixHex(base.cloudBase, "#2D465E", 0.55),
      cloudShadow: mixHex(base.cloudShadow, "#162638", 0.6),
      hillFar: mixHex(base.hillFar, "#183145", 0.55),
      hillNear: mixHex(base.hillNear, "#1A394C", 0.5),
      groundBase: mixHex(base.groundBase, "#1D3E4A", 0.5),
      groundShadow: mixHex(base.groundShadow, "#102730", 0.55),
      pathBase: mixHex(base.pathBase, "#354B5E", 0.5),
      pathShadow: mixHex(base.pathShadow, "#223342", 0.55),
      foliageBase: mixHex(base.foliageBase, "#1C4B57", 0.55),
      foliageShadow: mixHex(base.foliageShadow, "#0F2F38", 0.6),
      foliageHighlight: "#90E0EF",
      ambientTint: "#1D3B58",
      ambientTintStrength: Math.max(base.ambientTintStrength, 0.46),
      rimLightColor: "#FFE599",
      fogColor: "#7FA6C2",
      fogOpacity: Math.max(base.fogOpacity, 0.38),
      spotlightColor: "#FFE699",
    };
  }

  if (mood === "blueprint") {
    return {
      ...base,
      skyTop: "#0F3460",
      skyBottom: "#1A508B",
      horizonGlow: "#3A86FF",
      celestialOpacity: 0,
      cloudOpacity: 0.15,
      hillFar: "#17467A",
      hillNear: "#1E5590",
      groundBase: "#163E6C",
      groundShadow: "#102E52",
      pathBase: "#245B96",
      pathShadow: "#1B4778",
      foliageBase: "#2364AA",
      foliageShadow: "#17487E",
      foliageHighlight: "#FFFFFF",
      trunkBase: "#1D4E89",
      trunkShadow: "#133661",
      ambientTint: "#1D5B9B",
      ambientTintStrength: 0.35,
      rimLightColor: "#FFFFFF",
      fogColor: "#3A86FF",
      fogOpacity: 0.08,
      spotlightColor: "#A8DADC",
      isBlueprint: true,
    };
  }

  // mood === "topdown"
  return {
    ...base,
    isTopDown: true,
  };
};

export const blendEnvironmentThemes = (
  themeA: EnvironmentTheme,
  themeB: EnvironmentTheme,
  progress: number
): EnvironmentTheme => {
  const t = Math.max(0, Math.min(1, progress));
  if (t <= 0) return themeA;
  if (t >= 1) return themeB;

  const lerp = (a: number, b: number) => a + (b - a) * t;

  return {
    skyTop: mixHex(themeA.skyTop, themeB.skyTop, t),
    skyBottom: mixHex(themeA.skyBottom, themeB.skyBottom, t),
    horizonGlow: mixHex(themeA.horizonGlow, themeB.horizonGlow, t),
    celestialColor: mixHex(themeA.celestialColor, themeB.celestialColor, t),
    celestialGlow: mixHex(themeA.celestialGlow, themeB.celestialGlow, t),
    celestialX: lerp(themeA.celestialX, themeB.celestialX),
    celestialY: lerp(themeA.celestialY, themeB.celestialY),
    celestialOpacity: lerp(themeA.celestialOpacity, themeB.celestialOpacity),
    cloudBase: mixHex(themeA.cloudBase, themeB.cloudBase, t),
    cloudShadow: mixHex(themeA.cloudShadow, themeB.cloudShadow, t),
    cloudOpacity: lerp(themeA.cloudOpacity, themeB.cloudOpacity),
    hillFar: mixHex(themeA.hillFar, themeB.hillFar, t),
    hillNear: mixHex(themeA.hillNear, themeB.hillNear, t),
    groundBase: mixHex(themeA.groundBase, themeB.groundBase, t),
    groundShadow: mixHex(themeA.groundShadow, themeB.groundShadow, t),
    pathBase: mixHex(themeA.pathBase, themeB.pathBase, t),
    pathShadow: mixHex(themeA.pathShadow, themeB.pathShadow, t),
    foliageBase: mixHex(themeA.foliageBase, themeB.foliageBase, t),
    foliageShadow: mixHex(themeA.foliageShadow, themeB.foliageShadow, t),
    foliageHighlight: mixHex(
      themeA.foliageHighlight,
      themeB.foliageHighlight,
      t
    ),
    trunkBase: mixHex(themeA.trunkBase, themeB.trunkBase, t),
    trunkShadow: mixHex(themeA.trunkShadow, themeB.trunkShadow, t),
    ambientTint: mixHex(themeA.ambientTint, themeB.ambientTint, t),
    ambientTintStrength: lerp(
      themeA.ambientTintStrength,
      themeB.ambientTintStrength
    ),
    rimLightColor: mixHex(themeA.rimLightColor, themeB.rimLightColor, t),
    lightDirection: t < 0.5 ? themeA.lightDirection : themeB.lightDirection,
    fogColor: mixHex(themeA.fogColor, themeB.fogColor, t),
    fogOpacity: lerp(themeA.fogOpacity, themeB.fogOpacity),
    spotlightColor: mixHex(themeA.spotlightColor, themeB.spotlightColor, t),
    isBlueprint: t < 0.5 ? themeA.isBlueprint : themeB.isBlueprint,
    isTopDown: t < 0.5 ? themeA.isTopDown : themeB.isTopDown,
    isEmergency: t < 0.5 ? themeA.isEmergency : themeB.isEmergency,
  };
};

export type EnvironmentLayerProps = {
  readonly timeOfDay: TimeOfDay;
  readonly mood: EnvironmentMood;
  readonly themeOverride?: EnvironmentTheme;
  readonly showRain?: boolean;
  readonly rainIntensity?: number;
  readonly fogBoost?: number;
  readonly children?: React.ReactNode;
};

export const EnvironmentLayer: React.FC<EnvironmentLayerProps> = ({
  timeOfDay,
  mood,
  themeOverride,
  showRain = false,
  rainIntensity = 0,
  fogBoost = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const theme = themeOverride ?? resolveEnvironmentTheme(timeOfDay, mood);

  const cloudDrift1 = Math.sin(frame * 0.03) * 22 + frame * 0.25;
  const cloudDrift2 = Math.cos(frame * 0.025) * 18 - frame * 0.2;
  const celestialPulse = 1 + Math.sin(frame * 0.1) * 0.035;
  const emergencyPulse = theme.isEmergency
    ? 0.12 + (Math.sin(frame * 0.28) + 1) * 0.1
    : 0;
  const effectiveFogOpacity = Math.min(0.75, theme.fogOpacity + fogBoost);
  const effectiveRain = showRain ? Math.max(0.4, rainIntensity) : rainIntensity;

  const skyGradId = `sky-grad-${uid}`;
  const horizonGradId = `horizon-grad-${uid}`;
  const fogGradId = `fog-grad-${uid}`;

  return (
    <AbsoluteFill className="overflow-hidden">
      {/* Background Sky, Celestial Body, Clouds & Rolling Park Landscape (No Outlines!) */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="absolute inset-0"
      >
        <defs>
          <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.skyTop} />
            <stop offset="72%" stopColor={theme.skyBottom} />
            <stop offset="100%" stopColor={theme.horizonGlow} />
          </linearGradient>
          <radialGradient id={horizonGradId} cx="50%" cy="62%" r="58%">
            <stop
              offset="0%"
              stopColor={theme.horizonGlow}
              stopOpacity="0.55"
            />
            <stop offset="100%" stopColor={theme.horizonGlow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={fogGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={theme.fogColor} stopOpacity="0.08" />
            <stop offset="55%" stopColor={theme.fogColor} stopOpacity="0.52" />
            <stop offset="100%" stopColor={theme.fogColor} stopOpacity="0.82" />
          </linearGradient>
        </defs>

        {theme.isTopDown ? (
          /* Top-down tactical / park bird's-eye ground */
          <g>
            <rect width="1080" height="1920" fill={theme.groundBase} />
            <circle
              cx="220"
              cy="460"
              r="340"
              fill={theme.groundShadow}
              opacity={0.45}
            />
            <circle
              cx="880"
              cy="1420"
              r="390"
              fill={theme.groundShadow}
              opacity={0.4}
            />
            <path
              d="M -60 880 C 310 790 720 1080 1140 960 L 1140 1200 C 720 1320 310 1030 -60 1120 Z"
              fill={theme.pathBase}
            />
            <path
              d="M -60 1090 C 310 1000 720 1290 1140 1170 L 1140 1200 C 720 1320 310 1030 -60 1120 Z"
              fill={theme.pathShadow}
            />
          </g>
        ) : (
          /* Standard side-view 9:16 full-bleed environment */
          <g>
            <rect width="1080" height="1920" fill={`url(#${skyGradId})`} />
            <rect width="1080" height="1920" fill={`url(#${horizonGradId})`} />

            {/* Subtle night stars when sky is dark */}
            {timeOfDay === "malam" && !theme.isBlueprint && (
              <g opacity={0.65}>
                {[
                  { x: 140, y: 180, r: 4, p: 0.2 },
                  { x: 340, y: 120, r: 5, p: 1.4 },
                  { x: 580, y: 210, r: 3.5, p: 2.3 },
                  { x: 710, y: 140, r: 4.5, p: 3.1 },
                  { x: 940, y: 220, r: 4, p: 4.2 },
                  { x: 210, y: 390, r: 3.5, p: 5.0 },
                ].map((st, idx) => (
                  <circle
                    key={idx}
                    cx={st.x}
                    cy={st.y}
                    r={st.r}
                    fill="#FFFDF7"
                    opacity={0.45 + Math.sin(frame * 0.14 + st.p) * 0.4}
                  />
                ))}
              </g>
            )}

            {/* Sun / Moon with soft 2-3 tone glow rings (No outline!) */}
            {theme.celestialOpacity > 0.02 && (
              <g
                transform={`translate(${theme.celestialX}, ${theme.celestialY}) scale(${celestialPulse})`}
                opacity={theme.celestialOpacity}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="175"
                  fill={theme.celestialGlow}
                  opacity={0.18}
                />
                <circle
                  cx="0"
                  cy="0"
                  r="122"
                  fill={theme.celestialGlow}
                  opacity={0.32}
                />
                <circle cx="0" cy="0" r="78" fill={theme.celestialColor} />
                {/* Soft inner highlight arc */}
                <path
                  d="M -46 -32 A 58 58 0 0 1 36 -42"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity={0.45}
                />
              </g>
            )}

            {/* No-outline 2-tone rounded clouds */}
            {theme.cloudOpacity > 0.02 && (
              <g opacity={theme.cloudOpacity}>
                <g transform={`translate(${120 + cloudDrift1}, 340)`}>
                  <rect
                    x="4"
                    y="42"
                    width="230"
                    height="56"
                    rx="28"
                    fill={theme.cloudShadow}
                  />
                  <rect
                    x="0"
                    y="32"
                    width="230"
                    height="56"
                    rx="28"
                    fill={theme.cloudBase}
                  />
                  <circle cx="72" cy="36" r="42" fill={theme.cloudBase} />
                  <circle cx="142" cy="26" r="50" fill={theme.cloudBase} />
                </g>

                <g
                  transform={`translate(${640 + cloudDrift2}, 470) scale(0.86)`}
                >
                  <rect
                    x="4"
                    y="42"
                    width="240"
                    height="56"
                    rx="28"
                    fill={theme.cloudShadow}
                  />
                  <rect
                    x="0"
                    y="32"
                    width="240"
                    height="56"
                    rx="28"
                    fill={theme.cloudBase}
                  />
                  <circle cx="80" cy="36" r="40" fill={theme.cloudBase} />
                  <circle cx="152" cy="26" r="48" fill={theme.cloudBase} />
                </g>
              </g>
            )}

            {/* Distant Rolling Hills (No outlines, layered depth contrast) */}
            <path
              d="M -80 1160 Q 290 995 660 1130 T 1160 1105 L 1160 1920 L -80 1920 Z"
              fill={theme.hillFar}
            />
            <path
              d="M -80 1245 Q 420 1115 860 1225 T 1160 1215 L 1160 1920 L -80 1920 Z"
              fill={theme.hillNear}
            />

            {/* Main Park Lawn & Foreground Shadow Base */}
            <path
              d="M -60 1295 Q 540 1235 1140 1295 L 1140 1920 L -60 1920 Z"
              fill={theme.groundBase}
            />
            <path
              d="M -60 1540 Q 540 1485 1140 1545 L 1140 1920 L -60 1920 Z"
              fill={theme.groundShadow}
            />

            {/* Curved Park Walkway in Safe Action Zone (y ~ 1340-1470) */}
            <path
              d="M -60 1395 Q 540 1335 1140 1405 L 1140 1500 Q 540 1435 -60 1490 Z"
              fill={theme.pathShadow}
            />
            <path
              d="M -60 1382 Q 540 1322 1140 1392 L 1140 1482 Q 540 1418 -60 1474 Z"
              fill={theme.pathBase}
            />
          </g>
        )}

        {/* Blueprint Grid Overlay when mood === "blueprint" */}
        {theme.isBlueprint && (
          <g opacity={0.22}>
            {Array.from({ length: 13 }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={i * 90}
                y1={0}
                x2={i * 90}
                y2={1920}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}
            {Array.from({ length: 22 }).map((_, j) => (
              <line
                key={`h-${j}`}
                x1={0}
                y1={j * 90}
                x2={1080}
                y2={j * 90}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            ))}
          </g>
        )}
      </svg>

      {/* Scene Content (Flora, Fauna, Props, Characters) */}
      {children}

      {/* Atmospheric Post-Layers: Fog/Mist, Light Rain & Mood Tint Wash */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="pointer-events-none absolute inset-0"
      >
        {/* Drifting Mist / Fog Layers */}
        {effectiveFogOpacity > 0.02 && (
          <g opacity={effectiveFogOpacity}>
            <rect
              x="0"
              y="760"
              width="1080"
              height="1160"
              fill={`url(#${fogGradId})`}
            />
            <ellipse
              cx={340 + Math.sin(frame * 0.04) * 75}
              cy="1260"
              rx="480"
              ry="110"
              fill={theme.fogColor}
              opacity={0.42}
            />
            <ellipse
              cx={760 + Math.cos(frame * 0.035) * 85}
              cy="1390"
              rx="520"
              ry="125"
              fill={theme.fogColor}
              opacity={0.48}
            />
            <ellipse
              cx={480 + Math.sin(frame * 0.05 + 1.5) * 65}
              cy="1040"
              rx="460"
              ry="90"
              fill={theme.fogColor}
              opacity={0.28}
            />
          </g>
        )}

        {/* Deterministic Thin Diagonal Rain Streaks */}
        {effectiveRain > 0.02 && (
          <g opacity={Math.min(0.65, effectiveRain * 0.6)}>
            {Array.from({ length: 34 }).map((_, idx) => {
              const speed = 34 + (idx % 5) * 6;
              const rawY = ((idx * 173 + frame * speed) % 2100) - 120;
              const baseX = (idx * 97) % 1160;
              const driftX = baseX - (rawY / 1920) * 140;
              const len = 46 + (idx % 4) * 14;
              return (
                <line
                  key={idx}
                  x1={driftX}
                  y1={rawY}
                  x2={driftX - 11}
                  y2={rawY + len}
                  stroke="#CFE8FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity={0.45 + (idx % 3) * 0.18}
                />
              );
            })}
          </g>
        )}

        {/* Global Ambient Mood Wash & Emergency Pulse */}
        {theme.ambientTintStrength > 0.01 && (
          <rect
            width="1080"
            height="1920"
            fill={theme.ambientTint}
            opacity={theme.ambientTintStrength * 0.22}
          />
        )}
        {emergencyPulse > 0.01 && (
          <rect
            width="1080"
            height="1920"
            fill="#EF233C"
            opacity={emergencyPulse}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
