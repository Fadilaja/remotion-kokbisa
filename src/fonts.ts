import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

export const { fontFamily: poppinsFont } = loadPoppins("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
});

export const { fontFamily: nunitoFont } = loadNunito("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin"],
});

export const PALETTE = {
  cream: "#FFF8EC",
  yellow: "#FFD166",
  blue: "#3A86FF",
  pink: "#EF476F",
  green: "#06D6A0",
  navy: "#1D3557",
} as const;
