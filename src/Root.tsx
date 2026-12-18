import "./index.css";
import React from "react";
import { Composition } from "remotion";
import { KenapaLangitBiru } from "./KenapaLangitBiru";
import { ParkDynamicPreview } from "./ParkDynamicPreview";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="KokBisaModularPreview"
        component={ParkDynamicPreview}
        durationInFrames={270}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          leftOutfitColor: "#3A86FF",
          rightOutfitColor: "#EF476F",
          showPhaseBadge: true,
        }}
      />
      <Composition
        id="KenapaLangitBiru"
        component={KenapaLangitBiru}
        durationInFrames={300}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headlineTop: "KENAPA LANGIT",
          headlineHighlight: "BIRU?",
          atmosphereLabel: "SINAR MATAHARI -> ATMOSFER",
          badgeHighlight: "CAHAYA BIRU",
          badgeRest: "PALING MUDAH TERSEBAR!",
        }}
      />
    </>
  );
};
