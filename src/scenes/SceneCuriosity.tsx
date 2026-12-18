import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { nunitoFont, PALETTE, poppinsFont } from "../fonts";

type SceneCuriosityProps = {
  readonly headlineTop: string;
  readonly headlineHighlight: string;
};

type QuestionBubbleConfig = {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly bg: string;
  readonly fg: string;
  readonly delay: number;
  readonly phase: number;
  readonly baseRotate: number;
};

const QUESTION_BUBBLES: readonly QuestionBubbleConfig[] = [
  {
    x: 245,
    y: 890,
    size: 118,
    bg: PALETTE.pink,
    fg: PALETTE.cream,
    delay: 18,
    phase: 0.4,
    baseRotate: -14,
  },
  {
    x: 780,
    y: 845,
    size: 132,
    bg: PALETTE.yellow,
    fg: PALETTE.navy,
    delay: 25,
    phase: 1.7,
    baseRotate: 12,
  },
  {
    x: 525,
    y: 740,
    size: 102,
    bg: PALETTE.blue,
    fg: PALETTE.cream,
    delay: 32,
    phase: 2.9,
    baseRotate: -6,
  },
  {
    x: 195,
    y: 1125,
    size: 84,
    bg: PALETTE.green,
    fg: PALETTE.navy,
    delay: 38,
    phase: 4.1,
    baseRotate: -18,
  },
  {
    x: 845,
    y: 1095,
    size: 90,
    bg: PALETTE.pink,
    fg: PALETTE.cream,
    delay: 43,
    phase: 5.2,
    baseRotate: 16,
  },
];

export const SceneCuriosity: React.FC<SceneCuriosityProps> = ({
  headlineTop,
  headlineHighlight,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Bouncy entrances
  const tagPop = spring({
    frame: frame - 3,
    fps,
    config: { damping: 11, stiffness: 170, mass: 0.75 },
  });

  const titleLine1Pop = spring({
    frame: frame - 8,
    fps,
    config: { damping: 11, stiffness: 160, mass: 0.8 },
  });

  const titleLine2Pop = spring({
    frame: frame - 14,
    fps,
    config: { damping: 10, stiffness: 165, mass: 0.8 },
  });

  const charPop = spring({
    frame: frame - 4,
    fps,
    config: { damping: 12, stiffness: 150, mass: 0.85 },
  });

  // Head tilt looking upward smoothly with spring
  const lookUpProgress = spring({
    frame: frame - 12,
    fps,
    config: { damping: 13, stiffness: 120, mass: 0.9 },
  });

  // Continuous micro-movements so the frame is never static
  const cloudDriftLeft = Math.sin(frame * 0.05) * 18 + frame * 0.35;
  const cloudDriftRight = Math.cos(frame * 0.045) * 16 - frame * 0.3;
  const breatheScaleY = 1 + Math.sin(frame * 0.14) * 0.018;
  const breatheScaleX = 1 - Math.sin(frame * 0.14) * 0.01;
  const headTiltDeg =
    interpolate(lookUpProgress, [0, 1], [0, -11]) +
    Math.sin(frame * 0.11) * 2.2;
  const headBobY = Math.sin(frame * 0.14) * 5;
  const armWaveDeg = Math.sin(frame * 0.12 + 0.8) * 3.5;

  // Natural blink around frame 48 and frame 86
  const isBlinking =
    (frame >= 47 && frame <= 50) || (frame >= 85 && frame <= 88);
  const eyeScaleY = isBlinking ? 0.12 : 1;

  const titleFloatY = Math.sin(frame * 0.1) * 4;
  const highlightTilt = Math.sin(frame * 0.12 + 1.1) * 1.6 - 1.5;

  return (
    <AbsoluteFill
      className="overflow-hidden"
      style={{ backgroundColor: PALETTE.cream }}
    >
      {/* Subtle flat background sky arch & floating clouds/sparkles */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="absolute inset-0"
      >
        {/* Warm decorative soft sun-circle aura in background */}
        <circle
          cx="540"
          cy="1180"
          r={430 + Math.sin(frame * 0.08) * 10}
          fill={PALETTE.yellow}
          opacity={0.22}
        />
        <circle
          cx="540"
          cy="1180"
          r={320 + Math.cos(frame * 0.08) * 8}
          fill={PALETTE.blue}
          opacity={0.1}
        />

        {/* Top-left flat vector cloud */}
        <g transform={`translate(${110 + cloudDriftLeft}, 620)`}>
          <rect
            x="0"
            y="28"
            width="190"
            height="58"
            rx="29"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <circle
            cx="62"
            cy="34"
            r="34"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <circle
            cx="118"
            cy="24"
            r="42"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <rect x="6" y="31" width="178" height="50" rx="25" fill="#FFFFFF" />
        </g>

        {/* Middle-right flat vector cloud */}
        <g transform={`translate(${735 + cloudDriftRight}, 680) scale(0.88)`}>
          <rect
            x="0"
            y="28"
            width="190"
            height="58"
            rx="29"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <circle
            cx="66"
            cy="32"
            r="34"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <circle
            cx="122"
            cy="24"
            r="40"
            fill="#FFFFFF"
            stroke={PALETTE.navy}
            strokeWidth="6"
          />
          <rect x="6" y="31" width="178" height="50" rx="25" fill="#FFFFFF" />
        </g>

        {/* Geometric flat sparkles with continuous micro-rotation */}
        {[
          { cx: 150, cy: 500, color: PALETTE.blue, phase: 0 },
          { cx: 930, cy: 520, color: PALETTE.pink, phase: 1.5 },
          { cx: 900, cy: 1320, color: PALETTE.green, phase: 2.8 },
          { cx: 165, cy: 1340, color: PALETTE.yellow, phase: 4.0 },
        ].map((sp, idx) => {
          const pulse = 0.85 + Math.sin(frame * 0.16 + sp.phase) * 0.2;
          const rot = frame * 1.4 + idx * 35;
          return (
            <g
              key={idx}
              transform={`translate(${sp.cx}, ${sp.cy}) rotate(${rot}) scale(${pulse})`}
            >
              <path
                d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z"
                fill={sp.color}
                stroke={PALETTE.navy}
                strokeWidth="4"
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* Minimalist flat vector hills at bottom */}
        <ellipse
          cx="260"
          cy="1850"
          rx="480"
          ry="210"
          fill={PALETTE.green}
          opacity={0.32}
        />
        <ellipse
          cx="830"
          cy="1870"
          rx="520"
          ry="220"
          fill={PALETTE.yellow}
          opacity={0.45}
        />
        <path
          d="M -40 1715 Q 540 1625 1120 1715 L 1120 1940 L -40 1940 Z"
          fill={PALETTE.green}
          stroke={PALETTE.navy}
          strokeWidth="10"
        />

        {/* Minimalist 2D Flat Vector Character looking up */}
        <g
          transform={`translate(540, 1695) scale(${charPop * breatheScaleX}, ${
            charPop * breatheScaleY
          })`}
        >
          {/* Ground shadow */}
          <ellipse
            cx="0"
            cy="14"
            rx="195"
            ry="26"
            fill={PALETTE.navy}
            opacity={0.16}
          />

          {/* Left arm resting on hip */}
          <path
            d="M -115 -290 C -195 -240 -200 -130 -125 -85"
            fill="none"
            stroke={PALETTE.navy}
            strokeWidth="36"
            strokeLinecap="round"
          />
          <path
            d="M -115 -290 C -195 -240 -200 -130 -125 -85"
            fill="none"
            stroke={PALETTE.blue}
            strokeWidth="20"
            strokeLinecap="round"
          />

          {/* Torso / Rounded flat shirt */}
          <path
            d="M -145 -20 C -145 -225 -110 -340 0 -340 C 110 -340 145 -225 145 -20 Z"
            fill={PALETTE.blue}
            stroke={PALETTE.navy}
            strokeWidth="10"
            strokeLinejoin="round"
          />
          {/* Yellow collar accent & shirt stripe */}
          <path
            d="M -133 -115 L 133 -115 L 139 -65 L -139 -65 Z"
            fill={PALETTE.yellow}
          />
          <ellipse
            cx="0"
            cy="-330"
            rx="54"
            ry="22"
            fill={PALETTE.yellow}
            stroke={PALETTE.navy}
            strokeWidth="9"
          />

          {/* Neck */}
          <rect
            x="-30"
            y="-395"
            width="60"
            height="75"
            rx="28"
            fill="#FFCB9A"
            stroke={PALETTE.navy}
            strokeWidth="10"
          />

          {/* Head group tilting up toward the sky & headline */}
          <g
            transform={`translate(0, ${-490 + headBobY}) rotate(${headTiltDeg})`}
          >
            {/* Back hair tuft */}
            <circle
              cx="-75"
              cy="-98"
              r="42"
              fill={PALETTE.navy}
            />
            <circle
              cx="-20"
              cy="-126"
              r="50"
              fill={PALETTE.navy}
            />
            <circle
              cx="42"
              cy="-115"
              r="40"
              fill={PALETTE.navy}
            />

            {/* Left ear */}
            <circle
              cx="-122"
              cy="8"
              r="26"
              fill="#FFCB9A"
              stroke={PALETTE.navy}
              strokeWidth="10"
            />

            {/* Head circle */}
            <circle
              cx="0"
              cy="0"
              r="124"
              fill="#FFD6AD"
              stroke={PALETTE.navy}
              strokeWidth="10"
            />

            {/* Warm rosy cheeks */}
            <ellipse
              cx="-66"
              cy="-6"
              rx="22"
              ry="13"
              fill={PALETTE.pink}
              opacity={0.45}
            />
            <ellipse
              cx="74"
              cy="-6"
              rx="22"
              ry="13"
              fill={PALETTE.pink}
              opacity={0.45}
            />

            {/* Raised curious eyebrows */}
            <path
              d="M -72 -68 Q -46 -86 -20 -68"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M 28 -68 Q 54 -86 80 -68"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="9"
              strokeLinecap="round"
            />

            {/* Eyes looking UP toward the sky */}
            <g transform={`translate(-45, -36) scale(1, ${eyeScaleY})`}>
              <circle cx="0" cy="0" r="19" fill="#FFFFFF" stroke={PALETTE.navy} strokeWidth="7" />
              <circle cx="2" cy="-6" r="10" fill={PALETTE.navy} />
              <circle cx="5" cy="-10" r="3.5" fill="#FFFFFF" />
            </g>
            <g transform={`translate(53, -36) scale(1, ${eyeScaleY})`}>
              <circle cx="0" cy="0" r="19" fill="#FFFFFF" stroke={PALETTE.navy} strokeWidth="7" />
              <circle cx="2" cy="-6" r="10" fill={PALETTE.navy} />
              <circle cx="5" cy="-10" r="3.5" fill="#FFFFFF" />
            </g>

            {/* Minimalist nose & curious "ooh" mouth */}
            <path
              d="M 4 -24 L 14 -8 L 2 -4"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <ellipse
              cx="8"
              cy="30"
              rx="15"
              ry={12 + Math.sin(frame * 0.15) * 2}
              fill={PALETTE.pink}
              stroke={PALETTE.navy}
              strokeWidth="7"
            />

            {/* Front hair sweep */}
            <path
              d="M -105 -58 C -75 -130 45 -140 106 -66 C 65 -92 -30 -88 -105 -58 Z"
              fill={PALETTE.navy}
            />
          </g>

          {/* Right arm raised to chin in classic curious pose */}
          <g transform={`translate(110, -280) rotate(${armWaveDeg})`}>
            <path
              d="M 0 0 C 85 -30 82 -140 -22 -175"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="38"
              strokeLinecap="round"
            />
            <path
              d="M 0 0 C 85 -30 82 -140 -22 -175"
              fill="none"
              stroke={PALETTE.blue}
              strokeWidth="22"
              strokeLinecap="round"
            />
            {/* Hand near chin */}
            <circle
              cx="-30"
              cy="-178"
              r="23"
              fill="#FFD6AD"
              stroke={PALETTE.navy}
              strokeWidth="9"
            />
          </g>
        </g>

        {/* Bouncy Pop-in Question Mark Badges around the character */}
        {QUESTION_BUBBLES.map((item, idx) => {
          const pop = spring({
            frame: frame - item.delay,
            fps,
            config: { damping: 9.5, stiffness: 180, mass: 0.7 },
          });
          const floatY = Math.sin(frame * 0.16 + item.phase) * 10;
          const floatX = Math.cos(frame * 0.12 + item.phase) * 5;
          const wiggle =
            item.baseRotate + Math.sin(frame * 0.14 + item.phase) * 6;
          const r = item.size / 2;

          return (
            <g
              key={idx}
              transform={`translate(${item.x + floatX}, ${
                item.y + floatY
              }) scale(${pop}) rotate(${wiggle})`}
            >
              {/* Crisp flat offset shadow */}
              <circle
                cx="0"
                cy="9"
                r={r}
                fill={PALETTE.navy}
                opacity={0.22}
              />
              <circle
                cx="0"
                cy="0"
                r={r}
                fill={item.bg}
                stroke={PALETTE.navy}
                strokeWidth="8"
              />
              <text
                x="0"
                y={r * 0.36}
                textAnchor="middle"
                fill={item.fg}
                style={{
                  fontFamily: poppinsFont,
                  fontWeight: 900,
                  fontSize: item.size * 0.62,
                }}
              >
                ?
              </text>
            </g>
          );
        })}
      </svg>

      {/* Top Headline Safe Area (>= 80px horizontal, >= 140px top) */}
      <div
        className="absolute left-0 right-0 flex flex-col items-center px-[84px]"
        style={{
          top: 145,
          translate: `0px ${titleFloatY}px`,
        }}
      >
        {/* Small curious category pill */}
        <div
          className="mb-5 rounded-full px-8 py-2.5"
          style={{
            fontFamily: nunitoFont,
            fontWeight: 800,
            fontSize: 36,
            letterSpacing: "0.08em",
            backgroundColor: PALETTE.yellow,
            color: PALETTE.navy,
            border: `6px solid ${PALETTE.navy}`,
            boxShadow: `0 7px 0 ${PALETTE.navy}`,
            scale: `${tagPop}`,
          }}
        >
          SAINS SEHARI-HARI
        </div>

        {/* Line 1: KENAPA LANGIT */}
        <div
          className="text-center leading-tight"
          style={{
            fontFamily: poppinsFont,
            fontWeight: 900,
            fontSize: 88,
            color: PALETTE.navy,
            letterSpacing: "-0.02em",
            scale: `${titleLine1Pop}`,
          }}
        >
          {headlineTop}
        </div>

        {/* Line 2: Highlighted BIRU? pill */}
        <div
          className="mt-3 rounded-[34px] px-12 py-3 text-center"
          style={{
            fontFamily: poppinsFont,
            fontWeight: 900,
            fontSize: 96,
            lineHeight: 1.08,
            backgroundColor: PALETTE.blue,
            color: PALETTE.cream,
            border: `8px solid ${PALETTE.navy}`,
            boxShadow: `0 11px 0 ${PALETTE.navy}`,
            scale: `${titleLine2Pop}`,
            rotate: `${highlightTilt}deg`,
          }}
        >
          {headlineHighlight}
        </div>
      </div>
    </AbsoluteFill>
  );
};
