import {
  Alexandria,
  Almarai,
  Cairo,
  DM_Sans,
  Fira_Code,
  Fraunces,
  IBM_Plex_Sans_Arabic,
  Inter,
  JetBrains_Mono,
  Lora,
  Manrope,
  Noto_Kufi_Arabic,
  Outfit,
  Playfair_Display,
  Poppins,
  Readex_Pro,
  Space_Grotesk,
  Tajawal,
} from "next/font/google";

/* -------------------------------------------------------------------------- */
/*  Latin only                                                                 */
/* -------------------------------------------------------------------------- */

export const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const poppins = Poppins({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const dmSans = DM_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

export const playfairDisplay = Playfair_Display({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair-display",
  display: "swap",
});

export const lora = Lora({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

export const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const firaCode = Fira_Code({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira-code",
  display: "swap",
});

/* -------------------------------------------------------------------------- */
/*  Arabic + Latin                                                             */
/* -------------------------------------------------------------------------- */

export const cairo = Cairo({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cairo",
  display: "swap",
});

export const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-tajawal",
  display: "swap",
});

export const almarai = Almarai({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-almarai",
  display: "swap",
});

export const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans-arabic",
  display: "swap",
});

export const alexandria = Alexandria({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-alexandria",
  display: "swap",
});

export const notoKufiArabic = Noto_Kufi_Arabic({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-kufi-arabic",
  display: "swap",
});

export const readexPro = Readex_Pro({
  subsets: ["arabic", "latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-readex-pro",
  display: "swap",
});

export const fontVariables = [
  inter.variable,
  poppins.variable,
  dmSans.variable,
  manrope.variable,
  spaceGrotesk.variable,
  outfit.variable,
  playfairDisplay.variable,
  lora.variable,
  fraunces.variable,
  jetBrainsMono.variable,
  firaCode.variable,
  cairo.variable,
  tajawal.variable,
  almarai.variable,
  ibmPlexSansArabic.variable,
  alexandria.variable,
  notoKufiArabic.variable,
  readexPro.variable,
].join(" ");
