import React, { useId } from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { darkenHex, lightenHex, mixHex } from "./components/colorUtils";
import {
  blendEnvironmentThemes,
  EnvironmentLayer,
  EnvironmentMood,
  EnvironmentTheme,
  resolveEnvironmentTheme,
  TimeOfDay,
} from "./components/EnvironmentLayer";
import {
  CharacterExpression,
  CharacterPose,
  KokBisaCharacter,
} from "./components/KokBisaCharacter";
import { nunitoFont, poppinsFont } from "./fonts";

export type ParkDynamicPreviewProps = {
  readonly leftOutfitColor: string;
  readonly rightOutfitColor: string;
  readonly showPhaseBadge: boolean;
};

/**
 * Pohon Gumpalan ("Kok Bisa?" modular blob tree):
 * - No black outlines
 * - 2-3 tone rule (base foliage, shadow clusters, directional rim highlight)
 * - Colors automatically adapt via EnvironmentTheme
 */
const FluffyBlobTree: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly scale?: number;
  readonly theme: EnvironmentTheme;
  readonly swaySpeed?: number;
  readonly phase?: number;
}> = ({ x, y, scale = 1, theme, swaySpeed = 0.08, phase = 0 }) => {
  const frame = useCurrentFrame();
  const swayDeg = Math.sin(frame * swaySpeed + phase) * 2.2;
  const rimSign = theme.lightDirection === "left" ? -1 : 1;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Soft ground shadow */}
      <ellipse
        cx="0"
        cy="8"
        rx="115"
        ry="20"
        fill="#0B132B"
        opacity={0.2}
      />

      {/* Rounded tapered trunk + Y-branches (2 tones, no outline) */}
      <path
        d="M -22 6 L -14 -195 C -12 -210 12 -210 14 -195 L 22 6 C 22 14 -22 14 -22 6 Z"
        fill={theme.trunkBase}
      />
      <path
        d="M 2 -198 L 14 -195 L 22 6 L 6 8 Z"
        fill={theme.trunkShadow}
        opacity={0.65}
      />
      <path
        d="M -6 -140 L -48 -190"
        stroke={theme.trunkBase}
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M 6 -152 L 46 -198"
        stroke={theme.trunkShadow}
        strokeWidth="15"
        strokeLinecap="round"
      />

      {/* Swaying Fluffy Foliage Clusters */}
      <g transform={`translate(0, -225) rotate(${swayDeg})`}>
        {/* Back/bottom shadow blobs (Tone 2) */}
        <circle cx="-74" cy="24" r="68" fill={theme.foliageShadow} />
        <circle cx="76" cy="26" r="66" fill={theme.foliageShadow} />
        <circle cx="0" cy="36" r="76" fill={theme.foliageShadow} />

        {/* Main lush rounded blobs (Tone 1 - Base) */}
        <circle cx="-68" cy="-4" r="68" fill={theme.foliageBase} />
        <circle cx="68" cy="-2" r="66" fill={theme.foliageBase} />
        <circle cx="-36" cy="-58" r="64" fill={theme.foliageBase} />
        <circle cx="38" cy="-56" r="62" fill={theme.foliageBase} />
        <circle cx="0" cy="-14" r="76" fill={theme.foliageBase} />
        <circle cx="0" cy="-82" r="58" fill={theme.foliageBase} />

        {/* Directional Rim Light arcs (Tone 3 - Max 1 subtle highlight) */}
        <path
          d={
            rimSign < 0
              ? "M -116 -22 A 58 58 0 0 1 -74 -72 M -52 -106 A 54 54 0 0 1 12 -134"
              : "M 116 -20 A 58 58 0 0 0 74 -70 M 52 -106 A 54 54 0 0 0 -12 -134"
          }
          fill="none"
          stroke={theme.foliageHighlight}
          strokeWidth="9"
          strokeLinecap="round"
          opacity={0.55}
        />
      </g>
    </g>
  );
};

/**
 * Burung Bulat Bermata Titik ("Satu Dunia Visual" fauna):
 * - Chubby spherical silhouette, zero black outlines
 * - 2-3 tones synced with scene ambientTint & rimLightColor
 * - Crisp dot eye • and reactive animation when night/rain hits
 */
const RoundDotBird: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly theme: EnvironmentTheme;
  readonly isStartled: boolean;
}> = ({ x, y, theme, isStartled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tintRatio = Math.min(0.58, theme.ambientTintStrength * 0.7);
  const tint = (hex: string) =>
    tintRatio > 0.01 ? mixHex(hex, theme.ambientTint, tintRatio) : hex;

  const bodyBase = tint("#FFD166");
  const bodyShadow = darkenHex(bodyBase, 0.18);
  const bellyTone = lightenHex(bodyBase, 0.22);
  const beakColor = tint("#EF476F");
  const eyeColor = tint("#1D2D44");

  const startleJump = isStartled
    ? spring({
        frame: frame - 182,
        fps,
        config: { damping: 8, stiffness: 190, mass: 0.6 },
      })
    : 0;

  const hopY = isStartled
    ? -46 * startleJump + Math.sin(frame * 0.75) * 8
    : Math.abs(Math.sin(frame * 0.16)) * -7;

  const tiltDeg = isStartled
    ? Math.sin(frame * 0.9) * 10 - 8
    : Math.sin(frame * 0.12) * 5;

  const wingFlapDeg = isStartled
    ? Math.sin(frame * 1.3) * 38
    : Math.sin(frame * 0.18) * 7;

  return (
    <g
      transform={`translate(${x}, ${y + hopY}) rotate(${tiltDeg})`}
    >
      {/* Tiny capsule legs */}
      <line
        x1="-7"
        y1="20"
        x2="-9"
        y2="31"
        stroke={beakColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line
        x1="7"
        y1="20"
        x2="9"
        y2="31"
        stroke={beakColor}
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Rounded tail feather */}
      <rect
        x="-36"
        y="-4"
        width="20"
        height="11"
        rx="5.5"
        fill={bodyShadow}
        transform="rotate(-18 -26 0)"
      />

      {/* Chubby spherical body (Base + Belly + Rim highlight) */}
      <circle cx="0" cy="0" r="25" fill={bodyBase} />
      <path
        d="M -18 10 C -8 24 14 24 22 8 C 12 20 -8 20 -18 10 Z"
        fill={bellyTone}
        opacity={0.7}
      />
      <path
        d="M -15 -18 A 21 21 0 0 1 14 -18"
        fill="none"
        stroke={theme.rimLightColor}
        strokeWidth="4"
        strokeLinecap="round"
        opacity={0.62}
      />

      {/* Chubby flapping teardrop wing (Tone 2) */}
      <g transform={`translate(-4, 2) rotate(${wingFlapDeg})`}>
        <ellipse cx="-6" cy="4" rx="13" ry="8.5" fill={bodyShadow} />
      </g>

      {/* Rounded triangular beak */}
      <path
        d="M 22 -5 L 34 0 L 22 5 Z"
        fill={beakColor}
        stroke={beakColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Signature dot eye • (widens slightly with white ring only when startled) */}
      {isStartled ? (
        <>
          <circle cx="11" cy="-6" r="5.8" fill="#FFFFFF" />
          <circle cx="12" cy="-6" r="3.2" fill={eyeColor} />
        </>
      ) : (
        <circle cx="11" cy="-6" r="3.8" fill={eyeColor} />
      )}
    </g>
  );
};

export const ParkDynamicPreview: React.FC<ParkDynamicPreviewProps> = ({
  leftOutfitColor,
  rightOutfitColor,
  showPhaseBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");

  // Reference themes for the 3 phases
  const siangTheme = resolveEnvironmentTheme("siang", "natural");
  const soreTheme = resolveEnvironmentTheme("sore", "natural");
  const malamTheme = resolveEnvironmentTheme("malam", "misteri");

  // Smooth transitions at Frame 90 (Siang -> Sore) and Frame 180 (Sore -> Malam)
  const toSoreProgress = interpolate(frame, [90, 118], [0, 1], {
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const toMalamProgress = interpolate(frame, [180, 208], [0, 1], {
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const siangToSore = blendEnvironmentThemes(
    siangTheme,
    soreTheme,
    toSoreProgress
  );
  const currentTheme = blendEnvironmentThemes(
    siangToSore,
    malamTheme,
    toMalamProgress
  );

  // Active semantic state for EnvironmentLayer & character reactivity
  const activeTimeOfDay: TimeOfDay =
    frame < 90 ? "siang" : frame < 180 ? "sore" : "malam";
  const activeMood: EnvironmentMood = frame < 180 ? "natural" : "misteri";
  const isNightPhase = frame >= 188;

  // Rain, fog & streetlamp spotlight ramp up in Frame 180-270
  const nightAtmosphereProgress = interpolate(frame, [182, 210], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const lampOnPop = spring({
    frame: frame - 186,
    fps,
    config: { damping: 10, stiffness: 170, mass: 0.7 },
  });
  const lampFlicker =
    frame >= 186 && frame <= 193
      ? frame % 2 === 0
        ? 0.45
        : 1
      : 0.94 + Math.sin(frame * 0.22) * 0.06;
  const spotlightStrength =
    frame >= 186 ? Math.min(1, lampOnPop) * lampFlicker : 0;

  // Dynamic Character Expressions & Poses across the 3 segments
  const leftExpression: CharacterExpression =
    frame < 95 ? "happy" : frame < 186 ? "calm" : "panic";
  const leftPose: CharacterPose =
    frame < 95 ? "wave" : frame < 186 ? "lookUp" : "shocked";

  const rightExpression: CharacterExpression =
    frame < 95 ? "neutral" : frame < 186 ? "happy" : "surprised";
  const rightPose: CharacterPose =
    frame < 95 ? "point" : frame < 186 ? "idle" : "shocked";

  // Startled jump offset when spotlight + rain start at frame 188
  const startleBounce =
    frame >= 186
      ? interpolate(frame, [186, 193, 202], [0, -24, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Wooden bench & streetlamp colors tinted by active environment lighting
  const tintRatio = Math.min(0.55, currentTheme.ambientTintStrength * 0.75);
  const tintProp = (hex: string) =>
    tintRatio > 0.01 ? mixHex(hex, currentTheme.ambientTint, tintRatio) : hex;

  const benchWoodBase = tintProp("#C98A5B");
  const benchWoodShadow = darkenHex(benchWoodBase, 0.22);
  const lampPoleBase = tintProp("#415A77");
  const lampPoleShadow = darkenHex(lampPoleBase, 0.25);

  // Sunset warm diagonal light rays during Frame 90-180
  const sunsetRayOpacity =
    interpolate(frame, [95, 120], [0, 0.24], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }) *
    interpolate(frame, [175, 198], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  // Effective rim light on characters (boosted by warm lamp spotlight at night!)
  const characterRimColor =
    spotlightStrength > 0.2
      ? mixHex(currentTheme.rimLightColor, "#FFE599", spotlightStrength * 0.75)
      : currentTheme.rimLightColor;

  const spotGradId = `lamp-cone-${uid}`;
  const sunsetGradId = `sunset-beam-${uid}`;

  const phaseTitle =
    frame < 90
      ? "SIANG • TAMAN CERAH"
      : frame < 180
      ? "SORE / SENJA • HANGAT"
      : "MALAM • KABUT & HUJAN";

  const phaseSub =
    frame < 90
      ? "timeOfDay: siang | mood: natural"
      : frame < 180
      ? "timeOfDay: sore | mood: natural"
      : "timeOfDay: malam | mood: misteri";

  return (
    <EnvironmentLayer
      timeOfDay={activeTimeOfDay}
      mood={activeMood}
      themeOverride={currentTheme}
      showRain={nightAtmosphereProgress > 0.05}
      rainIntensity={nightAtmosphereProgress * 0.85}
      fogBoost={nightAtmosphereProgress * 0.26}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        className="absolute inset-0"
      >
        <defs>
          <linearGradient id={spotGradId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop
              offset="0%"
              stopColor={currentTheme.spotlightColor}
              stopOpacity="0.62"
            />
            <stop
              offset="65%"
              stopColor={currentTheme.spotlightColor}
              stopOpacity="0.24"
            />
            <stop
              offset="100%"
              stopColor={currentTheme.spotlightColor}
              stopOpacity="0"
            />
          </linearGradient>
          <linearGradient id={sunsetGradId} x1="0%" y1="20%" x2="100%" y2="90%">
            <stop offset="0%" stopColor="#FFD166" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#FF9F68" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Warm Diagonal Sunset Light Beams (Frame 90-180) */}
        {sunsetRayOpacity > 0.01 && (
          <g opacity={sunsetRayOpacity}>
            <polygon
              points="-40,560 320,420 980,1480 420,1480"
              fill={`url(#${sunsetGradId})`}
            />
            <polygon
              points="120,420 480,340 1080,1360 760,1480"
              fill={`url(#${sunsetGradId})`}
            />
          </g>
        )}

        {/* Background Rounded Bushes (No outline, synced foliage tones) */}
        <g>
          <ellipse
            cx="150"
            cy="1310"
            rx="130"
            ry="58"
            fill={currentTheme.foliageShadow}
          />
          <ellipse
            cx="135"
            cy="1304"
            rx="115"
            ry="50"
            fill={currentTheme.foliageBase}
          />
          <ellipse
            cx="850"
            cy="1320"
            rx="145"
            ry="60"
            fill={currentTheme.foliageShadow}
          />
          <ellipse
            cx="835"
            cy="1312"
            rx="125"
            ry="52"
            fill={currentTheme.foliageBase}
          />
        </g>

        {/* Fluffy Blob Park Trees (Left & Right, inside visual framing) */}
        <FluffyBlobTree
          x={175}
          y={1345}
          scale={1.08}
          theme={currentTheme}
          swaySpeed={isNightPhase ? 0.16 : 0.07}
          phase={0.3}
        />
        <FluffyBlobTree
          x={805}
          y={1335}
          scale={0.94}
          theme={currentTheme}
          swaySpeed={isNightPhase ? 0.18 : 0.08}
          phase={1.9}
        />

        {/* Minimalist Rounded Park Streetlamp (Center-Back, No Outline) */}
        <g transform="translate(495, 1348)">
          <ellipse
            cx="0"
            cy="6"
            rx="34"
            ry="8"
            fill="#0B132B"
            opacity={0.2}
          />
          {/* Base pedestal */}
          <rect
            x="-18"
            y="-26"
            width="36"
            height="32"
            rx="10"
            fill={lampPoleShadow}
          />
          {/* Pole */}
          <rect
            x="-8"
            y="-535"
            width="16"
            height="515"
            rx="8"
            fill={lampPoleBase}
          />
          {/* Curved top arm */}
          <path
            d="M 0 -530 C 0 -585 68 -585 74 -538"
            fill="none"
            stroke={lampPoleBase}
            strokeWidth="15"
            strokeLinecap="round"
          />
          {/* Rounded lamp hood */}
          <path
            d="M 42 -532 C 42 -554 106 -554 106 -532 Z"
            fill={lampPoleShadow}
          />
          {/* Lamp bulb */}
          <ellipse
            cx="74"
            cy="-530"
            rx="20"
            ry="11"
            fill={
              spotlightStrength > 0.05
                ? "#FFF3B0"
                : lightenHex(lampPoleBase, 0.3)
            }
          />
        </g>

        {/* Minimalist Rounded Wooden Park Bench (Center, No Outline, 2-3 Tones) */}
        <g transform="translate(485, 1368)">
          <ellipse
            cx="0"
            cy="12"
            rx="148"
            ry="14"
            fill="#0B132B"
            opacity={0.2}
          />
          {/* Bench legs */}
          <rect
            x="-105"
            y="-36"
            width="16"
            height="46"
            rx="8"
            fill={lampPoleShadow}
          />
          <rect
            x="89"
            y="-36"
            width="16"
            height="46"
            rx="8"
            fill={lampPoleShadow}
          />
          {/* Backrest supports */}
          <rect
            x="-95"
            y="-98"
            width="12"
            height="72"
            rx="6"
            fill={lampPoleShadow}
          />
          <rect
            x="83"
            y="-98"
            width="12"
            height="72"
            rx="6"
            fill={lampPoleShadow}
          />
          {/* Wooden backrest slats */}
          <rect
            x="-126"
            y="-102"
            width="252"
            height="22"
            rx="11"
            fill={benchWoodBase}
          />
          <rect
            x="-126"
            y="-74"
            width="252"
            height="20"
            rx="10"
            fill={benchWoodShadow}
          />
          {/* Rim highlight along top of backrest */}
          <line
            x1="-114"
            y1="-99"
            x2="114"
            y2="-99"
            stroke={currentTheme.rimLightColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity={0.5}
          />
          {/* Bench seat */}
          <rect
            x="-134"
            y="-40"
            width="268"
            height="22"
            rx="11"
            fill={benchWoodBase}
          />
        </g>

        {/* Burung Bulat Bermata Titik perched on the Park Bench Backrest */}
        <RoundDotBird
          x={465}
          y={1236}
          theme={currentTheme}
          isStartled={isNightPhase}
        />

        {/* Character 1 (Left — Masculine, Quiff, Hoodie, Glasses) inside Safe Action Zone (x=300, y=1425) */}
        <g transform={`translate(300, ${1425 + startleBounce})`}>
          <KokBisaCharacter
            genderStyle="masculine"
            skinTone="#F2C19E"
            hairStyle="quiff"
            hairColor="#27293D"
            expression={leftExpression}
            outfit="hoodie"
            outfitColor={leftOutfitColor}
            accessory="glasses"
            pose={leftPose}
            facing="right"
            rimLightColor={characterRimColor}
            ambientTint={currentTheme.ambientTint}
            ambientTintStrength={currentTheme.ambientTintStrength * 0.78}
            lightDirection={
              spotlightStrength > 0.2 ? "top" : currentTheme.lightDirection
            }
            pantsColor="#283845"
            phaseOffset={0}
          />
        </g>

        {/* Character 2 (Right — Feminine, Bun, Jacket, Scarf) inside Safe Action Zone (x=665, y=1425) */}
        <g transform={`translate(665, ${1425 + startleBounce * 0.85})`}>
          <KokBisaCharacter
            genderStyle="feminine"
            skinTone="#F7CEB0"
            hairStyle="bun"
            hairColor="#4A2C2A"
            expression={rightExpression}
            outfit="jacket"
            outfitColor={rightOutfitColor}
            accessory="scarf"
            pose={rightPose}
            facing="left"
            rimLightColor={characterRimColor}
            ambientTint={currentTheme.ambientTint}
            ambientTintStrength={currentTheme.ambientTintStrength * 0.78}
            lightDirection={
              spotlightStrength > 0.2 ? "top" : currentTheme.lightDirection
            }
            pantsColor="#2F3E56"
            phaseOffset={1.6}
          />
        </g>

        {/* Night Streetlamp Cone Spotlight & Ground Pool (Frame 186-270) */}
        {spotlightStrength > 0.01 && (
          <g opacity={spotlightStrength}>
            {/* Lamp bulb halo */}
            <circle
              cx="569"
              cy="818"
              r="72"
              fill={currentTheme.spotlightColor}
              opacity={0.35}
            />
            {/* Wide dramatic spotlight cone illuminating both characters */}
            <polygon
              points="548,820 590,820 855,1475 185,1475"
              fill={`url(#${spotGradId})`}
            />
            {/* Warm pool of light on park walkway */}
            <ellipse
              cx="505"
              cy="1435"
              rx="335"
              ry="42"
              fill={currentTheme.spotlightColor}
              opacity={0.22}
            />
          </g>
        )}
      </svg>

      {/* Non-intrusive Scene State Indicator strictly inside Safe Zone (x: 68, y: 268) */}
      {showPhaseBadge && (
        <div
          className="absolute flex flex-col gap-1 rounded-3xl px-8 py-4"
          style={{
            left: 68,
            top: 268,
            maxWidth: 780,
            backgroundColor: "rgba(15, 27, 45, 0.72)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            className="flex items-center gap-3"
            style={{
              fontFamily: poppinsFont,
              fontWeight: 800,
              fontSize: 38,
              color: "#FFFDF7",
              letterSpacing: "0.01em",
            }}
          >
            <span
              className="inline-block h-4 w-4 rounded-full"
              style={{ backgroundColor: characterRimColor }}
            />
            <span>{phaseTitle}</span>
          </div>
          <div
            style={{
              fontFamily: nunitoFont,
              fontWeight: 700,
              fontSize: 28,
              color: "#CBD5E1",
            }}
          >
            {phaseSub}
          </div>
        </div>
      )}
    </EnvironmentLayer>
  );
};
