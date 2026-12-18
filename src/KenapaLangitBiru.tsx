import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { PALETTE } from "./fonts";
import { SceneAtmosphere } from "./scenes/SceneAtmosphere";
import { SceneBlueScatter } from "./scenes/SceneBlueScatter";
import { SceneCuriosity } from "./scenes/SceneCuriosity";

export type KenapaLangitBiruProps = {
  readonly headlineTop: string;
  readonly headlineHighlight: string;
  readonly atmosphereLabel: string;
  readonly badgeHighlight: string;
  readonly badgeRest: string;
};

export const KenapaLangitBiru: React.FC<KenapaLangitBiruProps> = ({
  headlineTop,
  headlineHighlight,
  atmosphereLabel,
  badgeHighlight,
  badgeRest,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.cream }}>
      {/* Frame 0-100 (+24 frame overlap underneath Scene 2's circle wipe so there's zero blank gap) */}
      <Sequence name="Scene 1 - Kenapa Langit Biru" durationInFrames={124}>
        <SceneCuriosity
          headlineTop={headlineTop}
          headlineHighlight={headlineHighlight}
        />
      </Sequence>

      {/* Frame 100-200 (+22 frame overlap underneath Scene 3's radial blue light expansion) */}
      <Sequence
        name="Scene 2 - Matahari & Atmosfer"
        from={100}
        durationInFrames={122}
      >
        <SceneAtmosphere sceneLabel={atmosphereLabel} />
      </Sequence>

      {/* Frame 200-300: Blue light spreads to fill screen + main badge */}
      <Sequence
        name="Scene 3 - Cahaya Biru Tersebar"
        from={200}
        durationInFrames={100}
      >
        <SceneBlueScatter
          badgeHighlight={badgeHighlight}
          badgeRest={badgeRest}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
