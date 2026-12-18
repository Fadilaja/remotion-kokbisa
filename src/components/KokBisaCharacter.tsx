import React, { useId } from "react";
import { useCurrentFrame } from "remotion";
import { darkenHex, lightenHex, mixHex } from "./colorUtils";

export type GenderStyle =
  | "masculine"
  | "feminine"
  | "neutral"
  | "kid"
  | "elder";

export type HairStyle =
  | "short"
  | "quiff"
  | "parted"
  | "long"
  | "curly"
  | "bun"
  | "bald"
  | "white-elder"
  | "hijab";

export type CharacterExpression =
  | "neutral"
  | "calm"
  | "happy"
  | "flat"
  | "panic"
  | "sad"
  | "surprised"
  | "focused";

export type OutfitStyle =
  | "tshirt"
  | "shirt"
  | "labcoat"
  | "hoodie"
  | "jacket"
  | "muslim"
  | "suit"
  | "workvest"
  | "custom";

export type AccessoryStyle =
  | "none"
  | "peci"
  | "glasses"
  | "scarf"
  | "hat"
  | "helmet"
  | "tie"
  | "stethoscope";

export type CharacterPose =
  | "idle"
  | "walk"
  | "sit"
  | "point"
  | "wave"
  | "hold"
  | "shocked"
  | "lookUp";

export type CharacterFacing = "left" | "right" | "front";

export type CharacterProps = {
  readonly genderStyle: GenderStyle;
  readonly skinTone: string;
  readonly hairStyle: HairStyle;
  readonly hairColor: string;
  readonly expression: CharacterExpression;
  readonly outfit: OutfitStyle;
  readonly outfitColor: string;
  readonly accessory?: AccessoryStyle;
  readonly pose: CharacterPose;
  readonly facing?: CharacterFacing;
  readonly rimLightColor?: string;
  readonly ambientTint?: string;
  readonly ambientTintStrength?: number;
  readonly lightDirection?: "left" | "right" | "top";
  readonly pantsColor?: string;
  readonly phaseOffset?: number;
  readonly stickerHighlight?: boolean;
  readonly customOutfitNode?: React.ReactNode;
};

/**
 * Locked Squircle Head Path (156x144, centered at 0,0).
 * Identical across every character to preserve the "Kok Bisa?" visual DNA.
 */
const SQUIRCLE_HEAD_PATH =
  "M -78 0 C -78 -56 -58 -72 0 -72 C 58 -72 78 -56 78 0 C 78 56 58 72 0 72 C -58 72 -78 56 -78 0 Z";

export const KokBisaCharacter: React.FC<CharacterProps> = ({
  genderStyle,
  skinTone,
  hairStyle,
  hairColor,
  expression,
  outfit,
  outfitColor,
  accessory = "none",
  pose,
  facing = "front",
  rimLightColor = "#FFFDF2",
  ambientTint = "#FFFFFF",
  ambientTintStrength = 0,
  lightDirection = "right",
  pantsColor = "#2B3A55",
  phaseOffset = 0,
  stickerHighlight = false,
  customOutfitNode,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/:/g, "");
  const t = frame + phaseOffset * 25;

  // Apply scene ambient lighting consistency ("Konsistensi Pencahayaan")
  const tintAmount = Math.max(0, Math.min(0.65, ambientTintStrength * 0.72));
  const applySceneLight = (hex: string) =>
    tintAmount > 0.01 ? mixHex(hex, ambientTint, tintAmount) : hex;

  // 2-3 Tone Palette per element (Base, Shadow, Highlight — No Black Outlines!)
  const skinBase = applySceneLight(skinTone);
  const skinShadow = darkenHex(skinBase, 0.16);

  const effectiveHairInput =
    hairStyle === "white-elder" ? "#E2E8F0" : hairColor;
  const hairBase = applySceneLight(effectiveHairInput);
  const hairShadow = darkenHex(hairBase, 0.22);

  const outfitBase = applySceneLight(outfitColor);
  const outfitShadow = darkenHex(outfitBase, 0.2);
  const outfitLight = lightenHex(outfitBase, 0.26);

  const lowerBase = applySceneLight(pantsColor);
  const lowerShadow = darkenHex(lowerBase, 0.22);
  const shoeColor = darkenHex(lowerBase, 0.42);

  const whiteClothBase = applySceneLight("#F5F7FA");
  const whiteClothShadow = darkenHex(whiteClothBase, 0.14);

  // Subtle body proportion variations while keeping the squircle head LOCKED
  const bodyProportions: Record<
    GenderStyle,
    {
      readonly shoulderHalf: number;
      readonly hipHalf: number;
      readonly torsoH: number;
      readonly legLen: number;
      readonly bodyScale: number;
      readonly postureLean: number;
    }
  > = {
    masculine: {
      shoulderHalf: 52,
      hipHalf: 46,
      torsoH: 88,
      legLen: 60,
      bodyScale: 1,
      postureLean: 0,
    },
    feminine: {
      shoulderHalf: 44,
      hipHalf: 50,
      torsoH: 86,
      legLen: 58,
      bodyScale: 0.98,
      postureLean: 0,
    },
    neutral: {
      shoulderHalf: 48,
      hipHalf: 47,
      torsoH: 87,
      legLen: 59,
      bodyScale: 1,
      postureLean: 0,
    },
    kid: {
      shoulderHalf: 42,
      hipHalf: 41,
      torsoH: 72,
      legLen: 46,
      bodyScale: 0.9,
      postureLean: 0,
    },
    elder: {
      shoulderHalf: 47,
      hipHalf: 46,
      torsoH: 84,
      legLen: 55,
      bodyScale: 0.96,
      postureLean: 3.5,
    },
  };

  const prop = bodyProportions[genderStyle];

  // Facing shift for 2.5D flat look without breaking readable silhouette
  const faceShiftX = facing === "left" ? -11 : facing === "right" ? 11 : 0;

  // Deterministic frame-driven pose & continuous micro-movements (Zero CSS transitions)
  const breathe = Math.sin(t * 0.13) * 2.5;
  const walkCycle = Math.sin(t * 0.34);
  const panicJitterX =
    expression === "panic" || pose === "shocked"
      ? Math.sin(t * 1.45) * 2.2
      : 0;
  const panicJitterY =
    expression === "panic" || pose === "shocked"
      ? Math.cos(t * 1.7) * 1.8
      : 0;

  let bodyBobY = breathe;
  let headTilt = Math.sin(t * 0.08) * 1.8 + prop.postureLean;
  let headOffsetY = 0;
  let leftArmAngle = 14 + Math.sin(t * 0.1) * 3;
  let rightArmAngle = -14 - Math.sin(t * 0.1) * 3;
  let leftLegSwing = 0;
  let rightLegSwing = 0;

  if (pose === "walk") {
    bodyBobY = Math.abs(walkCycle) * -8;
    leftArmAngle = walkCycle * 28;
    rightArmAngle = -walkCycle * 28;
    leftLegSwing = -walkCycle * 22;
    rightLegSwing = walkCycle * 22;
    headTilt += walkCycle * 2.5;
  } else if (pose === "wave") {
    leftArmAngle = 16 + Math.sin(t * 0.1) * 3;
    rightArmAngle = -138 + Math.sin(t * 0.32) * 18;
    headTilt = -4 + Math.sin(t * 0.14) * 2.5;
  } else if (pose === "point") {
    leftArmAngle = 15;
    rightArmAngle = -112 + Math.sin(t * 0.14) * 4;
    headTilt = 3 + Math.sin(t * 0.1) * 1.8;
  } else if (pose === "hold") {
    leftArmAngle = -48 + Math.sin(t * 0.12) * 2.5;
    rightArmAngle = 48 - Math.sin(t * 0.12) * 2.5;
  } else if (pose === "shocked") {
    bodyBobY = -7 + Math.sin(t * 0.8) * 2.5;
    leftArmAngle = 136 + Math.sin(t * 0.9) * 8;
    rightArmAngle = -136 - Math.cos(t * 0.9) * 8;
    headTilt = Math.sin(t * 0.85) * 4.5;
    headOffsetY = -5;
  } else if (pose === "lookUp") {
    headTilt = (facing === "left" ? 9 : -9) + Math.sin(t * 0.09) * 2;
    headOffsetY = -4;
    leftArmAngle = 18;
    rightArmAngle = -24 + Math.sin(t * 0.1) * 3;
  } else if (pose === "sit") {
    bodyBobY = 26 + breathe * 0.6;
    leftArmAngle = 26;
    rightArmAngle = -26;
  }

  // Periodic natural blink for dot/surprised/focused eyes
  const blinkCycle = Math.floor(t) % 95;
  const isBlinking = blinkCycle >= 88 && blinkCycle <= 91;

  // Rim light direction coordinates for SVG linearGradient
  const rimX1 =
    lightDirection === "left" ? "0%" : lightDirection === "right" ? "100%" : "50%";
  const rimX2 =
    lightDirection === "left" ? "65%" : lightDirection === "right" ? "35%" : "50%";
  const rimGradId = `rim-head-${uid}`;
  const hairRimGradId = `rim-hair-${uid}`;

  // Anchor character feet at y = 0, centered at x = 0, inside a clean viewBox
  const footY = 0;
  const hipY = pose === "sit" ? -28 : -prop.legLen;
  const torsoTopY = hipY - prop.torsoH;
  const headCenterY = torsoTopY - 64 + headOffsetY;

  const armLen = prop.torsoH * 0.72;
  const sleeveColor =
    outfit === "labcoat"
      ? whiteClothBase
      : outfit === "workvest"
      ? outfitLight
      : outfitBase;
  const backSleeveColor = darkenHex(sleeveColor, 0.16);
  const isShortSleeve = outfit === "tshirt";

  const renderArm = (
    side: "left" | "right",
    angle: number,
    isBack: boolean
  ) => {
    const anchorX =
      side === "left" ? -prop.shoulderHalf + 4 : prop.shoulderHalf - 4;
    const anchorY = torsoTopY + 18;
    const armFill = isBack ? backSleeveColor : sleeveColor;
    const handFill = isBack ? skinShadow : skinBase;

    return (
      <g
        transform={`translate(${anchorX}, ${anchorY}) rotate(${angle})`}
      >
        {isShortSleeve ? (
          <>
            {/* Rounded capsule skin arm + mitten end */}
            <rect
              x="-12"
              y="-6"
              width="24"
              height={armLen + 10}
              rx="12"
              fill={handFill}
            />
            {/* Short tee sleeve cap */}
            <rect
              x="-13"
              y="-8"
              width="26"
              height={armLen * 0.48}
              rx="13"
              fill={armFill}
            />
          </>
        ) : (
          <>
            {/* Long rounded capsule sleeve */}
            <rect
              x="-13"
              y="-8"
              width="26"
              height={armLen}
              rx="13"
              fill={armFill}
            />
            {/* Mitten rounded hand tip (no fingers!) */}
            <circle cx="0" cy={armLen - 2} r="12" fill={handFill} />
          </>
        )}
      </g>
    );
  };

  const renderEyesAndMouth = () => {
    const eyeY = pose === "lookUp" ? -10 : -2;
    const mouthY = pose === "lookUp" ? 20 : 26;
    const eyeColor = applySceneLight("#1D2D44");

    return (
      <g transform={`translate(${faceShiftX}, 0)`}>
        {/* Soft flat rosy cheeks (2-3 tone rule, no outline) */}
        <ellipse
          cx="-44"
          cy={eyeY + 17}
          rx="14"
          ry="8"
          fill={applySceneLight("#EF6F82")}
          opacity={0.26}
        />
        <ellipse
          cx="44"
          cy={eyeY + 17}
          rx="14"
          ry="8"
          fill={applySceneLight("#EF6F82")}
          opacity={0.26}
        />

        {/* Subtle elder wisdom brow lines when genderStyle === "elder" */}
        {genderStyle === "elder" && (
          <g opacity={0.25}>
            <path
              d="M -22 -30 Q 0 -34 22 -30"
              fill="none"
              stroke={skinShadow}
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* EXPRESSIONS matching SKILL.md */}
        {expression === "neutral" && (
          <>
            <ellipse
              cx="-28"
              cy={eyeY}
              rx="6.5"
              ry={isBlinking ? 1.4 : 6.5}
              fill={eyeColor}
            />
            <ellipse
              cx="28"
              cy={eyeY}
              rx="6.5"
              ry={isBlinking ? 1.4 : 6.5}
              fill={eyeColor}
            />
            <path
              d={`M -10 ${mouthY} Q 0 ${mouthY + 7} 10 ${mouthY}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "calm" && (
          <>
            {/* ︶ ︶ downward peaceful arcs */}
            <path
              d={`M -38 ${eyeY - 2} Q -28 ${eyeY + 10} -18 ${eyeY - 2}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d={`M 18 ${eyeY - 2} Q 28 ${eyeY + 10} 38 ${eyeY - 2}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d={`M -11 ${mouthY} Q 0 ${mouthY + 8} 11 ${mouthY}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "happy" && (
          <>
            {/* Cheerful upward curved arcs */}
            <path
              d={`M -38 ${eyeY + 4} Q -28 ${eyeY - 10} -18 ${eyeY + 4}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d={`M 18 ${eyeY + 4} Q 28 ${eyeY - 10} 38 ${eyeY + 4}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Happy rounded smile */}
            <path
              d={`M -16 ${mouthY - 2} Q 0 ${mouthY + 18} 16 ${mouthY - 2} Z`}
              fill={applySceneLight("#D94E67")}
            />
          </>
        )}

        {expression === "flat" && (
          <>
            {/* — — flat horizontal lines */}
            <line
              x1="-38"
              y1={eyeY}
              x2="-18"
              y2={eyeY}
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="18"
              y1={eyeY}
              x2="38"
              y2={eyeY}
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="-12"
              y1={mouthY + 2}
              x2="12"
              y2={mouthY + 2}
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "panic" && (
          <>
            {/* > < panic eyes */}
            <path
              d={`M -38 ${eyeY - 9} L -20 ${eyeY} L -38 ${eyeY + 9}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={`M 38 ${eyeY - 9} L 20 ${eyeY} L 38 ${eyeY + 9}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Wobbly open panic mouth */}
            <ellipse
              cx="0"
              cy={mouthY + 4}
              rx="14"
              ry={9 + Math.sin(t * 0.9) * 2}
              fill={applySceneLight("#C83E5B")}
            />
            {/* Soft blue sweat drop on temple */}
            <path
              d={`M 54 ${eyeY - 24 + (t % 16) * 0.6} C 54 ${
                eyeY - 24
              } 62 ${eyeY - 10} 54 ${eyeY - 6} C 46 ${eyeY - 10} 54 ${
                eyeY - 24
              } 54 ${eyeY - 24} Z`}
              fill="#64DFDF"
              opacity={0.9}
            />
          </>
        )}

        {expression === "sad" && (
          <>
            <ellipse cx="-28" cy={eyeY + 2} rx="6" ry="6" fill={eyeColor} />
            <ellipse cx="28" cy={eyeY + 2} rx="6" ry="6" fill={eyeColor} />
            {/* Drooping sad eyebrows */}
            <path
              d={`M -39 ${eyeY - 8} Q -29 ${eyeY - 15} -19 ${eyeY - 12}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d={`M 19 ${eyeY - 12} Q 29 ${eyeY - 15} 39 ${eyeY - 8}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {/* Blue teardrop */}
            <path
              d={`M -34 ${eyeY + 12} C -34 ${eyeY + 12} -26 ${
                eyeY + 25
              } -34 ${eyeY + 29} C -42 ${eyeY + 25} -34 ${eyeY + 12} -34 ${
                eyeY + 12
              } Z`}
              fill="#48CAE4"
            />
            <path
              d={`M -12 ${mouthY + 6} Q 0 ${mouthY - 4} 12 ${mouthY + 6}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {expression === "surprised" && (
          <>
            {/* Wide startled eyes + raised brows + 'O' mouth */}
            <circle cx="-28" cy={eyeY} r="11" fill="#FFFFFF" />
            <circle cx="-28" cy={eyeY} r="5.5" fill={eyeColor} />
            <circle cx="28" cy={eyeY} r="11" fill="#FFFFFF" />
            <circle cx="28" cy={eyeY} r="5.5" fill={eyeColor} />
            <path
              d={`M -39 ${eyeY - 18} Q -28 ${eyeY - 26} -17 ${eyeY - 18}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d={`M 17 ${eyeY - 18} Q 28 ${eyeY - 26} 39 ${eyeY - 18}`}
              fill="none"
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <ellipse
              cx="0"
              cy={mouthY + 4}
              rx="10"
              ry={12 + Math.sin(t * 0.7) * 1.5}
              fill={applySceneLight("#C83E5B")}
            />
          </>
        )}

        {expression === "focused" && (
          <>
            <ellipse
              cx="-28"
              cy={eyeY + 1}
              rx="6.2"
              ry={isBlinking ? 1.4 : 5.8}
              fill={eyeColor}
            />
            <ellipse
              cx="28"
              cy={eyeY + 1}
              rx="6.2"
              ry={isBlinking ? 1.4 : 5.8}
              fill={eyeColor}
            />
            {/* Determined angled eyebrows */}
            <line
              x1="-39"
              y1={eyeY - 13}
              x2="-18"
              y2={eyeY - 8}
              stroke={eyeColor}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="39"
              y1={eyeY - 13}
              x2="18"
              y2={eyeY - 8}
              stroke={eyeColor}
              strokeWidth="5"
              strokeLinecap="round"
            />
            <line
              x1="-9"
              y1={mouthY + 2}
              x2="11"
              y2={mouthY}
              stroke={eyeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        )}

        {/* Glasses accessory sits cleanly on face with white glass sheen */}
        {accessory === "glasses" && (
          <g transform={`translate(0, ${eyeY})`}>
            <rect
              x="-50"
              y="-16"
              width="42"
              height="32"
              rx="13"
              fill="#FFFFFF"
              opacity={0.18}
            />
            <rect
              x="8"
              y="-16"
              width="42"
              height="32"
              rx="13"
              fill="#FFFFFF"
              opacity={0.18}
            />
            <rect
              x="-50"
              y="-16"
              width="42"
              height="32"
              rx="13"
              fill="none"
              stroke={applySceneLight("#33415C")}
              strokeWidth="5"
            />
            <rect
              x="8"
              y="-16"
              width="42"
              height="32"
              rx="13"
              fill="none"
              stroke={applySceneLight("#33415C")}
              strokeWidth="5"
            />
            <line
              x1="-8"
              y1="-2"
              x2="8"
              y2="-2"
              stroke={applySceneLight("#33415C")}
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Thin glass sheen (2-3 tone highlight rule: opacity 0.5) */}
            <line
              x1="-41"
              y1="-8"
              x2="-31"
              y2="6"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={0.55}
            />
            <line
              x1="17"
              y1="-8"
              x2="27"
              y2="6"
              stroke="#FFFFFF"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity={0.55}
            />
          </g>
        )}
      </g>
    );
  };

  const renderBackHair = () => {
    if (hairStyle === "long") {
      return (
        <g>
          <rect
            x="-84"
            y="-48"
            width="168"
            height="148"
            rx="54"
            fill={hairShadow}
          />
          <rect
            x="-80"
            y="-52"
            width="160"
            height="136"
            rx="50"
            fill={hairBase}
          />
        </g>
      );
    }
    if (hairStyle === "bun") {
      return (
        <g>
          <circle cx="0" cy="-94" r="34" fill={hairShadow} />
          <circle cx="-3" cy="-96" r="31" fill={hairBase} />
          <path
            d="M -22 -108 A 24 24 0 0 1 16 -112"
            fill="none"
            stroke={rimLightColor}
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.48}
          />
        </g>
      );
    }
    if (hairStyle === "curly") {
      return (
        <g fill={hairShadow}>
          <circle cx="-68" cy="-42" r="28" />
          <circle cx="68" cy="-42" r="28" />
          <circle cx="-48" cy="-70" r="30" />
          <circle cx="48" cy="-70" r="30" />
          <circle cx="0" cy="-78" r="32" />
        </g>
      );
    }
    if (hairStyle === "hijab") {
      return (
        <path
          d="M -86 -12 C -86 -72 -62 -86 0 -86 C 62 -86 86 -72 86 -12 C 86 58 68 92 0 92 C -68 92 -86 58 -86 -12 Z"
          fill={hairShadow}
        />
      );
    }
    return null;
  };

  const renderFrontHair = () => {
    if (hairStyle === "bald") {
      return (
        <path
          d="M -46 -54 A 62 46 0 0 1 42 -56"
          fill="none"
          stroke={rimLightColor}
          strokeWidth="7"
          strokeLinecap="round"
          opacity={0.45}
        />
      );
    }

    if (hairStyle === "hijab") {
      return (
        <g>
          {/* Outer smooth hijab wrap framing the squircle face */}
          <path
            d="M -84 -10 C -84 -68 -60 -84 0 -84 C 60 -84 84 -68 84 -10 C 84 54 64 84 0 84 C -64 84 -84 54 -84 -10 Z M -64 4 C -64 46 -46 60 0 60 C 46 60 64 46 64 4 C 64 -34 46 -48 0 -48 C -46 -48 -64 -34 -64 4 Z"
            fill={hairBase}
            fillRule="evenodd"
          />
          <path
            d="M -56 -68 C -22 -82 24 -82 58 -68"
            fill="none"
            stroke={`url(#${hairRimGradId})`}
            strokeWidth="7"
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      );
    }

    if (hairStyle === "quiff") {
      return (
        <g>
          <path
            d="M -78 -18 C -82 -68 -48 -84 6 -84 C 52 -84 86 -78 78 -30 C 56 -48 16 -42 -28 -44 C -54 -44 -68 -32 -78 -18 Z"
            fill={hairBase}
          />
          {/* Signature swept-up Kok Bisa front quiff */}
          <path
            d="M -26 -68 C -10 -106 52 -106 72 -68 C 46 -62 8 -54 -26 -68 Z"
            fill={hairBase}
          />
          <path
            d="M -14 -88 C 12 -102 48 -98 66 -74"
            fill="none"
            stroke={`url(#${hairRimGradId})`}
            strokeWidth="7"
            strokeLinecap="round"
            opacity={0.58}
          />
        </g>
      );
    }

    if (hairStyle === "short" || hairStyle === "bun" || hairStyle === "long") {
      return (
        <g>
          <path
            d="M -79 -14 C -81 -66 -54 -82 0 -82 C 54 -82 81 -66 79 -14 C 62 -42 28 -48 0 -48 C -28 -48 -62 -42 -79 -14 Z"
            fill={hairBase}
          />
          <path
            d="M -52 -68 C -18 -80 22 -80 54 -68"
            fill="none"
            stroke={`url(#${hairRimGradId})`}
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      );
    }

    if (hairStyle === "parted") {
      return (
        <g>
          <path
            d="M -79 -10 C -82 -68 -52 -83 0 -83 C 54 -83 81 -66 79 -12 C 54 -30 22 -52 -18 -58 C -36 -38 -58 -22 -79 -10 Z"
            fill={hairBase}
          />
          <path
            d="M -48 -70 C -14 -82 26 -80 56 -66"
            fill="none"
            stroke={`url(#${hairRimGradId})`}
            strokeWidth="6.5"
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      );
    }

    if (hairStyle === "curly") {
      return (
        <g>
          <g fill={hairBase}>
            <circle cx="-58" cy="-48" r="24" />
            <circle cx="-28" cy="-64" r="26" />
            <circle cx="8" cy="-66" r="27" />
            <circle cx="42" cy="-60" r="25" />
            <circle cx="64" cy="-44" r="22" />
          </g>
          <path
            d="M -44 -78 C -12 -92 22 -90 50 -74"
            fill="none"
            stroke={`url(#${hairRimGradId})`}
            strokeWidth="6"
            strokeLinecap="round"
            opacity={0.52}
          />
        </g>
      );
    }

    // white-elder
    return (
      <g>
        <circle cx="-74" cy="-24" r="18" fill={hairBase} />
        <circle cx="74" cy="-24" r="18" fill={hairBase} />
        <path
          d="M -52 -66 C -26 -80 26 -80 52 -66 C 30 -58 -30 -58 -52 -66 Z"
          fill={hairBase}
        />
      </g>
    );
  };

  const renderHeadAccessory = () => {
    if (accessory === "peci") {
      const peciBase = applySceneLight("#222638");
      return (
        <g transform="translate(0, -68)">
          <rect
            x="-58"
            y="-22"
            width="116"
            height="38"
            rx="14"
            fill={peciBase}
          />
          <path
            d="M -44 -16 L 44 -16"
            stroke={rimLightColor}
            strokeWidth="4"
            strokeLinecap="round"
            opacity={0.4}
          />
        </g>
      );
    }
    if (accessory === "hat") {
      const hatBase = applySceneLight("#E09F3E");
      const hatBand = darkenHex(hatBase, 0.25);
      return (
        <g transform="translate(0, -66)">
          <ellipse cx="0" cy="10" rx="88" ry="16" fill={hatBand} />
          <path
            d="M -56 8 C -56 -34 -34 -44 0 -44 C 34 -44 56 -34 56 8 Z"
            fill={hatBase}
          />
          <rect x="-55" y="-2" width="110" height="11" rx="5" fill={hatBand} />
        </g>
      );
    }
    if (accessory === "helmet") {
      const helmBase = applySceneLight("#FFB703");
      return (
        <g transform="translate(0, -56)">
          <path
            d="M -76 4 C -76 -52 -44 -68 0 -68 C 44 -68 76 -52 76 4 Z"
            fill={helmBase}
          />
          <rect
            x="-82"
            y="-2"
            width="164"
            height="14"
            rx="7"
            fill={darkenHex(helmBase, 0.18)}
          />
          <path
            d="M -44 -48 A 54 44 0 0 1 36 -50"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="6"
            strokeLinecap="round"
            opacity={0.55}
          />
        </g>
      );
    }
    return null;
  };

  const renderTorsoAndOutfit = () => {
    const sw = prop.shoulderHalf;
    const hw = prop.hipHalf;
    const th = prop.torsoH;

    const baseTorsoPath = `M ${-sw} ${torsoTopY + 18} C ${-sw} ${
      torsoTopY - 2
    } ${sw} ${torsoTopY - 2} ${sw} ${torsoTopY + 18} L ${hw} ${hipY + 6} C ${hw} ${
      hipY + 16
    } ${-hw} ${hipY + 16} ${-hw} ${hipY + 6} Z`;

    return (
      <g>
        {/* Base Torso Silhouette */}
        <path d={baseTorsoPath} fill={outfitBase} />

        {/* Subtle side shadow for 2-3 tone volume */}
        <path
          d={`M ${sw - 16} ${torsoTopY + 8} L ${hw - 12} ${
            hipY + 12
          } L ${hw} ${hipY + 6} L ${sw} ${torsoTopY + 18} Z`}
          fill={outfitShadow}
          opacity={0.55}
        />

        {/* Hijab modest shoulder drape if hairStyle === "hijab" */}
        {hairStyle === "hijab" && (
          <path
            d={`M ${-sw + 4} ${torsoTopY + 6} Q 0 ${torsoTopY + 38} ${
              sw - 4
            } ${torsoTopY + 6} L ${sw - 12} ${torsoTopY} L ${-sw + 12} ${torsoTopY} Z`}
            fill={hairBase}
          />
        )}

        {/* Outfit-specific modular details (No black outlines!) */}
        {outfit === "hoodie" && (
          <g>
            {/* Cozy rounded hood collar */}
            <ellipse
              cx="0"
              cy={torsoTopY + 8}
              rx="32"
              ry="13"
              fill={outfitShadow}
            />
            {/* Front kangaroo pocket */}
            <path
              d={`M -28 ${hipY - 26} L 28 ${hipY - 26} L 34 ${
                hipY - 2
              } L -34 ${hipY - 2} Z`}
              fill={outfitShadow}
              opacity={0.75}
            />
            {/* Rounded hoodie drawstrings */}
            <line
              x1="-11"
              y1={torsoTopY + 16}
              x2="-11"
              y2={torsoTopY + 40}
              stroke={whiteClothBase}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <line
              x1="11"
              y1={torsoTopY + 16}
              x2="11"
              y2={torsoTopY + 40}
              stroke={whiteClothBase}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {outfit === "shirt" && (
          <g>
            <rect
              x="-6"
              y={torsoTopY + 8}
              width="12"
              height={th - 4}
              rx="4"
              fill={outfitLight}
              opacity={0.65}
            />
            <path
              d={`M -22 ${torsoTopY + 4} L -4 ${torsoTopY + 22} L -26 ${
                torsoTopY + 20
              } Z`}
              fill={outfitLight}
            />
            <path
              d={`M 22 ${torsoTopY + 4} L 4 ${torsoTopY + 22} L 26 ${
                torsoTopY + 20
              } Z`}
              fill={outfitLight}
            />
          </g>
        )}

        {outfit === "jacket" && (
          <g>
            {/* Inner light tee */}
            <rect
              x="-18"
              y={torsoTopY + 6}
              width="36"
              height={th + 2}
              rx="8"
              fill={whiteClothBase}
            />
            {/* Open jacket lapels */}
            <path
              d={`M -18 ${torsoTopY + 6} L -32 ${torsoTopY + 34} L -18 ${
                hipY + 8
              } Z`}
              fill={outfitShadow}
            />
            <path
              d={`M 18 ${torsoTopY + 6} L 32 ${torsoTopY + 34} L 18 ${
                hipY + 8
              } Z`}
              fill={outfitShadow}
            />
          </g>
        )}

        {outfit === "labcoat" && (
          <g>
            {/* Inner colored shirt stays visible in center, white labcoat wraps sides */}
            <path d={baseTorsoPath} fill={whiteClothBase} />
            <rect
              x="-16"
              y={torsoTopY + 6}
              width="32"
              height={th + 2}
              fill={outfitBase}
            />
            <path
              d={`M -16 ${torsoTopY + 6} L -32 ${torsoTopY + 38} L -16 ${
                torsoTopY + 58
              } Z`}
              fill={whiteClothShadow}
            />
            <path
              d={`M 16 ${torsoTopY + 6} L 32 ${torsoTopY + 38} L 16 ${
                torsoTopY + 58
              } Z`}
              fill={whiteClothShadow}
            />
          </g>
        )}

        {outfit === "suit" && (
          <g>
            <path
              d={`M -20 ${torsoTopY + 6} L 0 ${torsoTopY + 52} L 20 ${
                torsoTopY + 6
              } Z`}
              fill={whiteClothBase}
            />
            <path
              d={`M -20 ${torsoTopY + 6} L -32 ${torsoTopY + 32} L 0 ${
                torsoTopY + 54
              } Z`}
              fill={outfitShadow}
            />
            <path
              d={`M 20 ${torsoTopY + 6} L 32 ${torsoTopY + 32} L 0 ${
                torsoTopY + 54
              } Z`}
              fill={outfitShadow}
            />
          </g>
        )}

        {outfit === "muslim" && (
          <g>
            {/* Mandarin koko collar & clean vertical embroidery bar */}
            <rect
              x="-18"
              y={torsoTopY + 2}
              width="36"
              height="12"
              rx="6"
              fill={outfitShadow}
            />
            <rect
              x="-5"
              y={torsoTopY + 14}
              width="10"
              height="44"
              rx="5"
              fill={outfitShadow}
              opacity={0.75}
            />
          </g>
        )}

        {outfit === "workvest" && (
          <g>
            {/* High-visibility reflective horizontal bands */}
            <rect
              x={-hw + 4}
              y={hipY - 34}
              width={(hw - 4) * 2}
              height="11"
              rx="5"
              fill={applySceneLight("#FFE66D")}
            />
            <rect
              x={-hw + 5}
              y={hipY - 16}
              width={(hw - 5) * 2}
              height="10"
              rx="5"
              fill={applySceneLight("#FFE66D")}
            />
          </g>
        )}

        {outfit === "custom" && customOutfitNode}

        {/* Under-chin soft cast shadow on upper torso */}
        <ellipse
          cx="0"
          cy={torsoTopY + 7}
          rx="28"
          ry="9"
          fill={outfitShadow}
          opacity={0.6}
        />

        {/* Neck / Torso Accessories */}
        {(accessory === "tie" || outfit === "suit") && (
          <path
            d={`M -6 ${torsoTopY + 12} L 6 ${torsoTopY + 12} L 9 ${
              torsoTopY + 52
            } L 0 ${torsoTopY + 62} L -9 ${torsoTopY + 52} Z`}
            fill={applySceneLight("#EF476F")}
          />
        )}

        {accessory === "scarf" && (
          <g>
            <rect
              x="-38"
              y={torsoTopY + 2}
              width="76"
              height="22"
              rx="11"
              fill={applySceneLight("#FFD166")}
            />
            <rect
              x="12"
              y={torsoTopY + 14}
              width="20"
              height="44"
              rx="10"
              fill={darkenHex(applySceneLight("#FFD166"), 0.14)}
            />
          </g>
        )}

        {accessory === "stethoscope" && (
          <g>
            <path
              d={`M -24 ${torsoTopY + 6} C -28 ${torsoTopY + 46} 28 ${
                torsoTopY + 46
              } 24 ${torsoTopY + 6}`}
              fill="none"
              stroke={applySceneLight("#4A5568")}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle
              cx="16"
              cy={torsoTopY + 46}
              r="9"
              fill={applySceneLight("#CBD5E1")}
            />
          </g>
        )}

        {/* Shoulder Rim Light Arc */}
        <path
          d={
            lightDirection === "left"
              ? `M ${-sw + 3} ${torsoTopY + 22} Q ${-sw + 8} ${
                  torsoTopY + 4
                } -16 ${torsoTopY + 3}`
              : `M ${sw - 3} ${torsoTopY + 22} Q ${sw - 8} ${
                  torsoTopY + 4
                } 16 ${torsoTopY + 3}`
          }
          fill="none"
          stroke={rimLightColor}
          strokeWidth="4.5"
          strokeLinecap="round"
          opacity={0.55}
        />
      </g>
    );
  };

  return (
    <svg
      width="320"
      height="420"
      viewBox="-160 -375 320 405"
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={rimGradId} x1={rimX1} y1="0%" x2={rimX2} y2="75%">
          <stop offset="0%" stopColor={rimLightColor} stopOpacity="0.72" />
          <stop offset="100%" stopColor={rimLightColor} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={hairRimGradId} x1={rimX1} y1="0%" x2={rimX2} y2="100%">
          <stop offset="0%" stopColor={rimLightColor} stopOpacity="0.9" />
          <stop offset="100%" stopColor={rimLightColor} stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Soft elliptical ground contact shadow (No outline) */}
      <ellipse
        cx="0"
        cy={footY + 6}
        rx={58 * prop.bodyScale}
        ry="12"
        fill="#0B132B"
        opacity={0.22}
      />

      {/* Optional Selective Sticker Border (ONLY when explicitly flagged for Blueprint/Callout) */}
      <g
        transform={`translate(${panicJitterX}, ${
          bodyBobY + panicJitterY
        }) scale(${prop.bodyScale})`}
        stroke={stickerHighlight ? "#FFFFFF" : "none"}
        strokeWidth={stickerHighlight ? 5 : 0}
      >
        {/* Back Arm */}
        {facing === "left"
          ? renderArm("right", rightArmAngle, true)
          : renderArm("left", leftArmAngle, true)}

        {/* Capsule Legs (No fingers/toes, rounded capsule ends) */}
        {pose === "sit" ? (
          <g>
            <rect
              x="-38"
              y={hipY - 4}
              width="32"
              height="26"
              rx="13"
              fill={lowerShadow}
            />
            <rect
              x="6"
              y={hipY - 4}
              width="32"
              height="26"
              rx="13"
              fill={lowerBase}
            />
          </g>
        ) : (
          <g>
            {/* Left capsule leg */}
            <g
              transform={`translate(-21, ${hipY}) rotate(${leftLegSwing})`}
            >
              <rect
                x="-14"
                y="-6"
                width="28"
                height={prop.legLen + 4}
                rx="14"
                fill={lowerShadow}
              />
              <rect
                x="-15"
                y={prop.legLen - 12}
                width="31"
                height="16"
                rx="8"
                fill={shoeColor}
              />
            </g>

            {/* Right capsule leg */}
            <g
              transform={`translate(21, ${hipY}) rotate(${rightLegSwing})`}
            >
              <rect
                x="-14"
                y="-6"
                width="28"
                height={prop.legLen + 4}
                rx="14"
                fill={lowerBase}
              />
              <rect
                x="-15"
                y={prop.legLen - 12}
                width="31"
                height="16"
                rx="8"
                fill={shoeColor}
              />
            </g>
          </g>
        )}

        {/* Torso & Modular Outfit */}
        {renderTorsoAndOutfit()}

        {/* Front Arm */}
        {facing === "left"
          ? renderArm("left", leftArmAngle, false)
          : renderArm("right", rightArmAngle, false)}

        {/* LOCKED SQUIRCLE HEAD RIG (No nose, no protruding ears, no black outline!) */}
        <g
          transform={`translate(0, ${headCenterY}) rotate(${headTilt})`}
        >
          {/* Back hair layer (long / bun / curly / hijab back) */}
          {renderBackHair()}

          {/* Base Squircle Head */}
          <path d={SQUIRCLE_HEAD_PATH} fill={skinBase} />

          {/* Subtle opposite-side jaw shadow for 2-tone depth */}
          <path
            d={
              lightDirection === "left"
                ? "M 54 -38 C 72 -18 74 36 46 62 C 28 70 6 72 -12 71 C 34 66 60 36 62 -16 Z"
                : "M -54 -38 C -72 -18 -74 36 -46 62 C -28 70 -6 72 12 71 C -34 66 -60 36 -62 -16 Z"
            }
            fill={skinShadow}
            opacity={0.45}
          />

          {/* Directional Cheek & Temple Rim Light */}
          <path
            d={SQUIRCLE_HEAD_PATH}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth="5.5"
          />

          {/* Expressive Eyes, Cheeks, Mouth & Glasses */}
          {renderEyesAndMouth()}

          {/* Front Hair / Hijab Layer */}
          {renderFrontHair()}

          {/* Optional Headwear Accessory (peci / hat / helmet) */}
          {renderHeadAccessory()}
        </g>
      </g>
    </svg>
  );
};
