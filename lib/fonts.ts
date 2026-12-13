/*
 * =============================================================================
 *  Fonts
 * =============================================================================
 *  Self-hosted through @fontsource instead of fetched by `next/font` at build
 *  time.
 *
 *  Why: `next/font/google` downloads every family at build time, and eighteen
 *  families is enough to trip Google's rate limit. A deployment that cannot
 *  reach fonts.googleapis.com then fails outright — the build is fine on one
 *  machine and red on the next. Fontsource ships the same files inside the
 *  package, so the build touches the network zero times and produces the same
 *  output everywhere.
 *
 *  Only the subsets and weights the builder actually offers are imported:
 *  Latin (plus Latin-ext) for the Latin families, and Arabic + Latin for the
 *  bilingual ones — the same coverage `next/font` was given.
 *
 *  Every imported face defines its family name as the literal CSS family, so
 *  `lib/presets` references names like "Cairo" directly, with no generated
 *  CSS variable and no interposed class.
 *
 *  The families are grouped by the scripts they can set, because that is the
 *  question the builder asks: an English-only face cannot carry an Arabic
 *  design, and pairing two unrelated faces would give the site two voices
 *  instead of one. Whatever is chosen here is used for headings *and* body.
 */

/* ---- Latin only --------------------------------------------------------- */

/* Inter 400/500/600/700 */
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-ext-400.css";
import "@fontsource/inter/latin-ext-500.css";
import "@fontsource/inter/latin-ext-600.css";
import "@fontsource/inter/latin-ext-700.css";

/* Poppins 400/500/600/700 */
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/poppins/latin-ext-400.css";
import "@fontsource/poppins/latin-ext-500.css";
import "@fontsource/poppins/latin-ext-600.css";
import "@fontsource/poppins/latin-ext-700.css";

/* DM Sans 400/500/600/700 */
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/dm-sans/latin-ext-400.css";
import "@fontsource/dm-sans/latin-ext-500.css";
import "@fontsource/dm-sans/latin-ext-600.css";
import "@fontsource/dm-sans/latin-ext-700.css";

/* Manrope 400/500/600/700 */
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-ext-400.css";
import "@fontsource/manrope/latin-ext-500.css";
import "@fontsource/manrope/latin-ext-600.css";
import "@fontsource/manrope/latin-ext-700.css";

/* Space Grotesk 400/500/600/700 */
import "@fontsource/space-grotesk/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-600.css";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/space-grotesk/latin-ext-400.css";
import "@fontsource/space-grotesk/latin-ext-500.css";
import "@fontsource/space-grotesk/latin-ext-600.css";
import "@fontsource/space-grotesk/latin-ext-700.css";

/* Outfit 400/500/600/700 */
import "@fontsource/outfit/latin-400.css";
import "@fontsource/outfit/latin-500.css";
import "@fontsource/outfit/latin-600.css";
import "@fontsource/outfit/latin-700.css";
import "@fontsource/outfit/latin-ext-400.css";
import "@fontsource/outfit/latin-ext-500.css";
import "@fontsource/outfit/latin-ext-600.css";
import "@fontsource/outfit/latin-ext-700.css";

/* Playfair Display 400/500/600/700 */
import "@fontsource/playfair-display/latin-400.css";
import "@fontsource/playfair-display/latin-500.css";
import "@fontsource/playfair-display/latin-600.css";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-ext-400.css";
import "@fontsource/playfair-display/latin-ext-500.css";
import "@fontsource/playfair-display/latin-ext-600.css";
import "@fontsource/playfair-display/latin-ext-700.css";

/* Lora 400/500/600/700 */
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/latin-500.css";
import "@fontsource/lora/latin-600.css";
import "@fontsource/lora/latin-700.css";
import "@fontsource/lora/latin-ext-400.css";
import "@fontsource/lora/latin-ext-500.css";
import "@fontsource/lora/latin-ext-600.css";
import "@fontsource/lora/latin-ext-700.css";

/* Fraunces 400/500/600/700 */
import "@fontsource/fraunces/latin-400.css";
import "@fontsource/fraunces/latin-500.css";
import "@fontsource/fraunces/latin-600.css";
import "@fontsource/fraunces/latin-700.css";
import "@fontsource/fraunces/latin-ext-400.css";
import "@fontsource/fraunces/latin-ext-500.css";
import "@fontsource/fraunces/latin-ext-600.css";
import "@fontsource/fraunces/latin-ext-700.css";

/* JetBrains Mono 400/500/600/700 */
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/jetbrains-mono/latin-ext-400.css";
import "@fontsource/jetbrains-mono/latin-ext-500.css";
import "@fontsource/jetbrains-mono/latin-ext-600.css";
import "@fontsource/jetbrains-mono/latin-ext-700.css";

/* Fira Code 400/500/600/700 */
import "@fontsource/fira-code/latin-400.css";
import "@fontsource/fira-code/latin-500.css";
import "@fontsource/fira-code/latin-600.css";
import "@fontsource/fira-code/latin-700.css";
import "@fontsource/fira-code/latin-ext-400.css";
import "@fontsource/fira-code/latin-ext-500.css";
import "@fontsource/fira-code/latin-ext-600.css";
import "@fontsource/fira-code/latin-ext-700.css";

/* ---- Arabic + Latin ----------------------------------------------------- */

/* Cairo 400/500/600/700 */
import "@fontsource/cairo/arabic-400.css";
import "@fontsource/cairo/arabic-500.css";
import "@fontsource/cairo/arabic-600.css";
import "@fontsource/cairo/arabic-700.css";
import "@fontsource/cairo/latin-400.css";
import "@fontsource/cairo/latin-500.css";
import "@fontsource/cairo/latin-600.css";
import "@fontsource/cairo/latin-700.css";
import "@fontsource/cairo/latin-ext-400.css";
import "@fontsource/cairo/latin-ext-500.css";
import "@fontsource/cairo/latin-ext-600.css";
import "@fontsource/cairo/latin-ext-700.css";

/* Tajawal 400/500/700 */
import "@fontsource/tajawal/arabic-400.css";
import "@fontsource/tajawal/arabic-500.css";
import "@fontsource/tajawal/arabic-700.css";
import "@fontsource/tajawal/arabic-800.css";
import "@fontsource/tajawal/latin-400.css";
import "@fontsource/tajawal/latin-500.css";
import "@fontsource/tajawal/latin-700.css";
import "@fontsource/tajawal/latin-800.css";

/* Almarai 400/700 */
import "@fontsource/almarai/arabic-400.css";
import "@fontsource/almarai/arabic-700.css";
import "@fontsource/almarai/latin-400.css";
import "@fontsource/almarai/latin-700.css";

/* IBM Plex Sans Arabic 400/500/600/700 */
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-500.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-600.css";
import "@fontsource/ibm-plex-sans-arabic/arabic-700.css";
import "@fontsource/ibm-plex-sans-arabic/latin-400.css";
import "@fontsource/ibm-plex-sans-arabic/latin-500.css";
import "@fontsource/ibm-plex-sans-arabic/latin-600.css";
import "@fontsource/ibm-plex-sans-arabic/latin-700.css";
import "@fontsource/ibm-plex-sans-arabic/latin-ext-400.css";
import "@fontsource/ibm-plex-sans-arabic/latin-ext-500.css";
import "@fontsource/ibm-plex-sans-arabic/latin-ext-600.css";
import "@fontsource/ibm-plex-sans-arabic/latin-ext-700.css";

/* Alexandria 400/500/600/700 */
import "@fontsource/alexandria/arabic-400.css";
import "@fontsource/alexandria/arabic-500.css";
import "@fontsource/alexandria/arabic-600.css";
import "@fontsource/alexandria/arabic-700.css";
import "@fontsource/alexandria/latin-400.css";
import "@fontsource/alexandria/latin-500.css";
import "@fontsource/alexandria/latin-600.css";
import "@fontsource/alexandria/latin-700.css";
import "@fontsource/alexandria/latin-ext-400.css";
import "@fontsource/alexandria/latin-ext-500.css";
import "@fontsource/alexandria/latin-ext-600.css";
import "@fontsource/alexandria/latin-ext-700.css";

/* Noto Kufi Arabic 400/500/600/700 */
import "@fontsource/noto-kufi-arabic/arabic-400.css";
import "@fontsource/noto-kufi-arabic/arabic-500.css";
import "@fontsource/noto-kufi-arabic/arabic-600.css";
import "@fontsource/noto-kufi-arabic/arabic-700.css";
import "@fontsource/noto-kufi-arabic/latin-400.css";
import "@fontsource/noto-kufi-arabic/latin-500.css";
import "@fontsource/noto-kufi-arabic/latin-600.css";
import "@fontsource/noto-kufi-arabic/latin-700.css";
import "@fontsource/noto-kufi-arabic/latin-ext-400.css";
import "@fontsource/noto-kufi-arabic/latin-ext-500.css";
import "@fontsource/noto-kufi-arabic/latin-ext-600.css";
import "@fontsource/noto-kufi-arabic/latin-ext-700.css";

/* Readex Pro 400/500/600/700 */
import "@fontsource/readex-pro/arabic-400.css";
import "@fontsource/readex-pro/arabic-500.css";
import "@fontsource/readex-pro/arabic-600.css";
import "@fontsource/readex-pro/arabic-700.css";
import "@fontsource/readex-pro/latin-400.css";
import "@fontsource/readex-pro/latin-500.css";
import "@fontsource/readex-pro/latin-600.css";
import "@fontsource/readex-pro/latin-700.css";
import "@fontsource/readex-pro/latin-ext-400.css";
import "@fontsource/readex-pro/latin-ext-500.css";
import "@fontsource/readex-pro/latin-ext-600.css";
import "@fontsource/readex-pro/latin-ext-700.css";

/* ---- Chinese: Noto Sans SC ---------------------------------------------- */

import "@fontsource/noto-sans-sc/chinese-simplified-400.css";
import "@fontsource/noto-sans-sc/chinese-simplified-500.css";
import "@fontsource/noto-sans-sc/chinese-simplified-600.css";
import "@fontsource/noto-sans-sc/chinese-simplified-700.css";
