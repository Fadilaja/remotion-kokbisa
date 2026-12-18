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

type SceneBlueScatterProps = {
  readonly badgeHighlight: string;
  readonly badgeRest: string;
};

const SCATTER_PARTICLES = [
  { x: 160, y: 310, r: 16, color: PALETTE.yellow, phase: 0.2 },
  { x: 910, y: 280, r: 20, color: PALETTE.cream, phase: 1.1 },
  { x: 135, y: 690, r: 14, color: PALETTE.cream, phase: 2.0 },
  { x: 935, y: 650, r: 18, color: PALETTE.yellow, phase: 2.9 },
  { x: 175, y: 1270, r: 18, color: PALETTE.yellow, phase: 3.7 },
  { x: 915, y: 1230, r: 15, color: PALETTE.cream, phase: 4.5 },
  { x: 300, y: 420, r: 11, color: PALETTE.green, phase: 5.2 },
  { x: 790, y: 1390, r: 13, color: PALETTE.pink, phase: 1.8 },
] as const;

export const SceneBlueScatter: React.FC<SceneBlueScatterProps> = ({
  badgeHighlight,
  badgeRest,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Blue light expanding radially from scattering center (540, 965) to fill the whole screen
  const floodProgress = interpolate(frame, [0, 20], [0, 1], {
    easing: Easing.bezier(0.18, 1, 0.32, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floodRadius = interpolate(floodProgress, [0, 1], [0, 1950]);

  // Centerpiece Badge Bouncy Pop-in
  const badgePop = spring({
    frame: frame - 14,
    fps,
    config: { damping: 10, stiffness: 165, mass: 0.8 },
  });

  const subPillPop = spring({
    frame: frame - 22,
    fps,
    config: { damping: 10.5, stiffness: 170, mass: 0.75 },
  });

  const bottomCharPop = spring({
    frame: frame - 18,
    fps,
    config: { damping: 11, stiffness: 150, mass: 0.85 },
  });

  // Continuous micro-movements throughout frames 200-300
  const badgeFloatY = Math.sin(frame * 0.14) * 8;
  const badgeTilt = Math.cos(frame * 0.1) * 1.3;
  const cloudDriftA = Math.sin(frame * 0.06) * 18 + frame * 0.4;
  const cloudDriftB = Math.cos(frame * 0.05) * 16 - frame * 0.35;
  const charNod = Math.sin(frame * 0.2) * 4;

  return (
    <AbsoluteFill
      className="overflow-hidden"
      style={{
        backgroundColor: PALETTE.blue,
        clipPath: `circle(${floodRadius}px at 540px 965px)`,
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="absolute inset-0"
      >
        {/* Animated Concentric Blue Light Scatter Ripples continuously radiating */}
        {[0, 1, 2, 3].map((ringIdx) => {
          const cycle = ((frame * 5.5 + ringIdx * 240) % 960) + 120;
          const ringOpacity = interpolate(cycle, [120, 1080], [0.3, 0.03], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <circle
              key={ringIdx}
              cx="540"
              cy="860"
              r={cycle}
              fill="none"
              stroke={PALETTE.cream}
              strokeWidth="12"
              opacity={ringOpacity}
            />
          );
        })}

        {/* Radial light rays slowly spinning behind the badge */}
        <g
          transform={`translate(540, 840) rotate(${frame * 0.45})`}
          opacity={0.14}
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <g key={idx} transform={`rotate(${idx * 30})`}>
              <path
                d="M -45 0 L -115 -1100 L 115 -1100 L 45 0 Z"
                fill={PALETTE.cream}
              />
            </g>
          ))}
        </g>

        {/* Crisp flat vector white clouds drifting in the bright blue sky */}
        <g transform={`translate(${95 + cloudDriftA}, 205)`}>
          <rect
            x="0"
            y="30"
            width="210"
            height="62"
            rx="31"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <circle
            cx="68"
            cy="34"
            r="38"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <circle
            cx="134"
            cy="24"
            r="45"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <rect
            x="7"
            y="34"
            width="196"
            height="53"
            rx="26"
            fill={PALETTE.cream}
          />
        </g>

        <g transform={`translate(${715 + cloudDriftB}, 270) scale(0.92)`}>
          <rect
            x="0"
            y="30"
            width="210"
            height="62"
            rx="31"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <circle
            cx="68"
            cy="34"
            r="38"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <circle
            cx="134"
            cy="24"
            r="45"
            fill={PALETTE.cream}
            stroke={PALETTE.navy}
            strokeWidth="7"
          />
          <rect
            x="7"
            y="34"
            width="196"
            height="53"
            rx="26"
            fill={PALETTE.cream}
          />
        </g>

        {/* Scattered Blue Photon Particles & Sparkles */}
        {SCATTER_PARTICLES.map((pt, idx) => {
          const dx = Math.cos(frame * 0.14 + pt.phase) * 14;
          const dy = Math.sin(frame * 0.16 + pt.phase) * 14;
          const scale = 0.85 + Math.sin(frame * 0.2 + pt.phase) * 0.22;
          return (
            <g
              key={idx}
              transform={`translate(${pt.x + dx}, ${
                pt.y + dy
              }) scale(${scale})`}
            >
              {idx % 2 === 0 ? (
                <path
                  d="M 0 -24 L 7 -7 L 24 0 L 7 7 L 0 24 L -7 7 L -24 0 L -7 -7 Z"
                  fill={pt.color}
                  stroke={PALETTE.navy}
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
              ) : (
                <circle
                  cx="0"
                  cy="0"
                  r={pt.r}
                  fill={pt.color}
                  stroke={PALETTE.navy}
                  strokeWidth="5"
                />
              )}
            </g>
          );
        })}

        {/* Warm Mini Sun peeking happily at top-right */}
        <g
          transform={`translate(900, 165) scale(${
            0.72 + Math.sin(frame * 0.15) * 0.03
          }) rotate(${frame * 0.8})`}
        >
          {Array.from({ length: 10 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 36})`}>
              <path
                d="M -14 -102 L 0 -132 L 14 -102 Z"
                fill={PALETTE.yellow}
                stroke={PALETTE.navy}
                strokeWidth="5"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <circle
            cx="0"
            cy="0"
            r="84"
            fill={PALETTE.yellow}
            stroke={PALETTE.navy}
            strokeWidth="9"
          />
        </g>

        {/* Bottom Green Horizon + Happy Character "Aha!" Cameo */}
        <path
          d="M -40 1730 Q 540 1630 1120 1730 L 1120 1940 L -40 1940 Z"
          fill={PALETTE.green}
          stroke={PALETTE.navy}
          strokeWidth="10"
        />

        <g
          transform={`translate(540, 1735) scale(${bottomCharPop})`}
        >
          {/* Shoulders */}
          <path
            d="M -115 40 C -115 -95 -80 -165 0 -165 C 80 -165 115 -95 115 40 Z"
            fill={PALETTE.yellow}
            stroke={PALETTE.navy}
            strokeWidth="9"
          />
          {/* Happy nodding head */}
          <g transform={`translate(0, -250) rotate(${charNod})`}>
            <circle
              cx="0"
              cy="0"
              r="86"
              fill="#FFD6AD"
              stroke={PALETTE.navy}
              strokeWidth="9"
            />
            <path
              d="M -76 -42 C -50 -96 40 -100 78 -44 C 44 -64 -26 -62 -76 -42 Z"
              fill={PALETTE.navy}
            />
            {/* Happy curved eyes ^ ^ */}
            <path
              d="M -42 -12 Q -28 -28 -14 -12"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 16 -12 Q 30 -28 44 -12"
              fill="none"
              stroke={PALETTE.navy}
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Big joyful grin */}
            <path
              d="M -28 16 Q 0 46 28 16 Z"
              fill={PALETTE.pink}
              stroke={PALETTE.navy}
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {/* Exclamation / Aha rays above head */}
            <line
              x1="-48"
              y1="-112"
              x2="-66"
              y2="-138"
              stroke={PALETTE.yellow}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="-122"
              x2="0"
              y2="-152"
              stroke={PALETTE.yellow}
              strokeWidth="10"
              strokeLinecap="round"
            />
            <line
              x1="48"
              y1="-112"
              x2="66"
              y2="-138"
              stroke={PALETTE.yellow}
              strokeWidth="10"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>

      {/* Centerpiece Main Text Badge: "CAHAYA BIRU PALING MUDAH TERSEBAR!" */}
      <div
        className="absolute inset-0 flex items-center justify-center px-[76px]"
        style={{
          paddingBottom: 140,
        }}
      >
        <div
          className="relative flex w-full flex-col items-center rounded-[48px] px-10 pb-14 pt-16 text-center"
          style={{
            backgroundColor: PALETTE.cream,
            border: `10px solid ${PALETTE.navy}`,
            boxShadow: `0 18px 0 ${PALETTE.navy}`,
            scale: `${badgePop}`,
            translate: `0px ${badgeFloatY}px`,
            rotate: `${badgeTilt}deg`,
          }}
        >
          {/* Top Accent Pill Ribbon */}
          <div
            className="absolute -top-9 rounded-full px-9 py-2.5"
            style={{
              backgroundColor: PALETTE.yellow,
              border: `7px solid ${PALETTE.navy}`,
              boxShadow: `0 6px 0 ${PALETTE.navy}`,
              fontFamily: nunitoFont,
              fontWeight: 800,
              fontSize: 36,
              letterSpacing: "0.06em",
              color: PALETTE.navy,
              scale: `${subPillPop}`,
            }}
          >
            JAWABANNYA!
          </div>

          {/* Highlighted Blue Pill: CAHAYA BIRU */}
          <div
            className="mb-5 rounded-[30px] px-10 py-3"
            style={{
              backgroundColor: PALETTE.blue,
              border: `7px solid ${PALETTE.navy}`,
              boxShadow: `0 8px 0 ${PALETTE.navy}`,
              fontFamily: poppinsFont,
              fontWeight: 900,
              fontSize: 78,
              lineHeight: 1.1,
              color: PALETTE.cream,
            }}
          >
            {badgeHighlight}
          </div>

          {/* Bold Navy Text: PALING MUDAH TERSEBAR! */}
          <div
            style={{
              fontFamily: poppinsFont,
              fontWeight: 900,
              fontSize: 76,
              lineHeight: 1.14,
              color: PALETTE.navy,
              letterSpacing: "-0.02em",
            }}
          >
            {badgeRest}
          </div>

          {/* Decorative wave icon pill at bottom of card */}
          <div
            className="mt-7 flex items-center gap-3 rounded-full px-7 py-2"
            style={{
              backgroundColor: PALETTE.green,
              border: `5px solid ${PALETTE.navy}`,
              fontFamily: nunitoFont,
              fontWeight: 800,
              fontSize: 34,
              color: PALETTE.navy,
            }}
          >
            <span>Gelombang Pendek = Menyebar ke Segala Arah</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
