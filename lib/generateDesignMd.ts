import {
  BORDERS,
  BORDER_BY_KEY,
  BUTTON_SIZE_BY_KEY,
  BUTTON_STYLES,
  COLOR_MODES,
  COLOR_ROLES,
  COLOR_ROLE_DESCRIPTIONS,
  DIRECTIONS,
  FONT_BY_KEY,
  FONTS,
  GRID_BREAKPOINTS,
  GUTTER_PX,
  MOTION_BY_KEY,
  MOTION_OPTIONS,
  PALETTES,
  RADIUS_BY_KEY,
  SHADOW_BY_KEY,
  SHADOWS,
  SPACING_BY_KEY,
  TYPE_SCALE_BY_KEY,
  buildComponentSpecs,
  buildTypeSystem,
  formatPx,
} from "@/lib/presets";
import {
  buildContrastPairs,
  buildRoleTokens,
  currentColors,
  surfaceRows,
} from "@/lib/theme";
import {
  buildCssVariablesBlock,
  buildTailwindConfigBlock,
  buildOklchTokens,
} from "@/lib/exportBlocks";
import { contrastRatio, hexToOklch } from "@/lib/contrast";
import type { DesignState } from "@/types/design";

const circle = (pass: boolean) => (pass ? "✅" : "❌");

const escapeCell = (value: string) => value.replace(/\|/g, "\\|");

export function generateDesignMd(state: DesignState): string {
  const colors = currentColors(state);
  const type = buildTypeSystem(state.typeScale);
  const scale = TYPE_SCALE_BY_KEY[state.typeScale];
  const headingFont = FONT_BY_KEY[state.headlineFont];
  const bodyFont = FONT_BY_KEY[state.bodyFont];
  const shadow = SHADOW_BY_KEY[state.shadow];
  const radius = RADIUS_BY_KEY[state.radius];
  const border = BORDER_BY_KEY[state.borderWidth];
  const spacing = SPACING_BY_KEY[state.spacing];
  const motion = MOTION_BY_KEY[state.motion];
  const buttonSize = BUTTON_SIZE_BY_KEY[state.buttonSize];
  const buttonStyle = BUTTON_STYLES.find((s) => s.key === state.buttonStyle);
  const paletteLabel =
    state.paletteId === "custom"
      ? "مخصصة"
      : (PALETTES.find((p) => p.id === state.paletteId)?.name ?? "مخصصة");
  const directionLabel =
    DIRECTIONS.find((d) => d.key === state.direction)?.label ?? "RTL";
  const modeLabel =
    COLOR_MODES.find((m) => m.key === state.colorMode)?.label ?? "فاتح";
  const projectName = state.projectName.trim() || "مشروع بلا اسم";
  const contrastPairs = buildContrastPairs(colors);
  const mainContrast = contrastPairs[0];
  const components = buildComponentSpecs(state, shadow.value, border.value);

  const lines: string[] = [];
  const push = (line = "") => lines.push(line);

  push(`# ${projectName} — نظام التصميم`);
  push();
  push(
    `نظام تصميم جاهز للتسليم، مُولّد من Design MD Builder. يحدد الألوان والخطوط والمسافات والحواف والظلال ومكونات الواجهة والحركة والأيقونات والتخطيط بقيم نهائية.`,
  );
  push();
  push("## نظرة سريعة");
  push();
  push("| البند | القيمة |");
  push("| --- | --- |");
  push(`| وضع الألوان | ${modeLabel} (${state.colorMode}) |`);
  push(`| الباليتة | ${paletteLabel} |`);
  push(`| الاتجاه | ${directionLabel} (${state.direction}) |`);
  push(`| خط العناوين | ${headingFont.family} |`);
  push(`| خط النص | ${bodyFont.family} |`);
  push(`| مقياس الأحجام | ${scale.label} (${scale.ratio}) |`);
  push(`| الحاوية | ${state.container}px مع شبكة ${state.columns} أعمدة |`);
  push(`| الحركة | ${motion.label} (${motion.duration}ms) |`);
  push(
    `| التباين الأساسي | ${mainContrast.report.rounded}:1 ${circle(mainContrast.report.passesAA)} (WCAG AA) |`,
  );
  push();

  /* ------------------------------- Colors -------------------------------- */
  push("## الألوان");
  push();
  push("### جدول الأدوار");
  push();
  push("| الدور | الوصف | HEX | oklch |");
  push("| --- | --- | --- | --- |");
  for (const role of COLOR_ROLES) {
    push(
      `| \`${role}\` | ${COLOR_ROLE_DESCRIPTIONS[role]} | \`${colors[role].toUpperCase()}\` | \`${hexToOklch(colors[role])}\` |`,
    );
  }
  push();
  push(
    "أسماء الأدوار ثابتة في الكود: استخدم `primary` و`secondary` و`accent` و`background` و`surface` و`text` و`success` و`warning` و`error` كما هي.",
  );
  push();
  push("### الحالات المشتقة");
  push();
  push("| الحالة | القيمة |");
  push("| --- | --- |");
  const primaryTokens = buildRoleTokens(colors.primary, colors);
  const secondaryTokens = buildRoleTokens(colors.secondary, colors);
  const accentTokens = buildRoleTokens(colors.accent, colors);
  push(`| \`primary-hover\` | \`${primaryTokens.hover.toUpperCase()}\` |`);
  push(`| \`primary-active\` | \`${primaryTokens.active.toUpperCase()}\` |`);
  push(`| \`primary-soft\` | \`${primaryTokens.soft.toUpperCase()}\` |`);
  push(`| \`secondary-hover\` | \`${secondaryTokens.hover.toUpperCase()}\` |`);
  push(`| \`secondary-active\` | \`${secondaryTokens.active.toUpperCase()}\` |`);
  push(`| \`accent-hover\` | \`${accentTokens.hover.toUpperCase()}\` |`);
  for (const surface of surfaceRows(state)) {
    push(`| \`${surface.token}\` | \`${surface.value.toUpperCase()}\` — ${surface.usage} |`);
  }
  push();
  push("### تباين النص (WCAG 2.1)");
  push();
  push("| الزوج | النسبة | AA (4.5:1) | AA كبير (3:1) | AAA (7:1) |");
  push("| --- | --- | --- | --- | --- |");
  for (const pair of contrastPairs) {
    push(
      `| ${pair.label} | ${pair.report.rounded}:1 | ${circle(pair.report.passesAA)} | ${circle(pair.report.passesAALarge)} | ${circle(pair.report.passesAAA)} |`,
    );
  }
  push();
  push(
    `> **قاعدة إلزامية:** أي نص يحتاج تباينا لا يقل عن 4.5:1 مع خلفيته، والنصوص الكبيرة (18px+) لا تقل عن 3:1. المعيار المحقق حاليا: ${mainContrast.report.passesAA ? "AA" : "أقل من AA"} لنسبة النص/الخلفية (${mainContrast.report.rounded}:1).`,
  );
  push();
  push("### الوضع الداكن");
  push();
  push("| الدور | وضع فاتح | وضع داكن |");
  push("| --- | --- | --- |");
  for (const role of COLOR_ROLES) {
    push(`| \`${role}\` | \`${state.colors.light[role].toUpperCase()}\` | \`${state.colors.dark[role].toUpperCase()}\` |`);
  }
  push();
  push(
    "غير وضع الألوان عبر `data-theme=\"dark\"` أو class على عنصر `html`، واحتفظ بنفس الأسماء الدلالية في الوضعين.",
  );
  push();

  /* ------------------------------- Fonts --------------------------------- */
  push("## الخطوط");
  push();
  push("| الاستخدام | العائلة | القيم |");
  push("| --- | --- | --- |");
  push(`| العناوين | ${headingFont.family} | \`var(--font-heading)\` |`);
  push(`| النص | ${bodyFont.family} | \`var(--font-body)\` |`);
  push();
  push(
    `خط العناوين و${state.headlineFont === state.bodyFont ? "خط النص متطابقان" : "خط النص منفصلان"} في هذا النظام.`,
  );
  push();
  push("### التحميل عبر next/font");
  push();
  push("```tsx");
  push('import { /* Fonts */ } from "next/font/google";');
  push();
  for (const font of loadableFonts(state)) {
    const weights = font.weights.join(", ");
    push(`export const ${fontImportVar(font.key)} = ${font.importName}({`);
    push(`  subsets: [${font.subsets.map((s) => `"${s}"`).join(", ")}],`);
    push(`  weight: [${weights}],`);
    push(`  variable: "${font.cssVar}",`);
    push('  display: "swap",');
    push("});");
    push();
  }
  push("```");
  push();
  push("### مقياس الأحجام");
  push();
  push(
    `الأساس 16px، النسبة ${scale.ratio} (${scale.label})، وكل درجة مشتقة من الدرجة السابقة.`,
  );
  push();
  push("| Token | الحجم | الاستخدام |");
  push("| --- | --- | --- |");
  const usage: Record<string, string> = {
    xs: "شارات وتسميات دقيقة",
    sm: "نص مساعد وتوضيحي",
    base: "نص أساسي",
    lg: "فقرة بارزة",
    xl: "عنوان فرعي صغير",
    "2xl": "عنوان فرعي",
    "3xl": "عنوان قسم",
    "4xl": "عنوان رئيسي",
  };
  for (const size of type.sizes) {
    push(`| \`--text-${size.token}\` | ${formatPx(size.px)} | ${usage[size.token] ?? ""} |`);
  }
  push();
  push("### الأوزان");
  push();
  push("| Token | القيمة | الاستخدام |");
  push("| --- | --- | --- |");
  for (const weight of type.weights) {
    push(`| \`--font-weight-${weight.name}\` | ${weight.value} | ${weight.usage} |`);
  }
  push();
  push("### ارتفاع السطر وتتبع الأحرف");
  push();
  push("| Token | القيمة | الاستخدام |");
  push("| --- | --- | --- |");
  for (const lh of type.lineHeights) {
    push(`| \`--leading-${lh.name}\` | ${lh.value} | ${lh.usage} |`);
  }
  for (const tracking of type.letterSpacing) {
    push(`| \`--tracking-${tracking.name}\` | ${tracking.value} | ${tracking.usage} |`);
  }
  push();
  push(
    "> استخدم الأوزان 400 و500 و600 و700 فقط. لا تضف وزن 300 أو 800 دون تغيير هذا الملف.",
  );
  push();

  /* ------------------------------ Spacing -------------------------------- */
  push("## المسافات");
  push();
  push(
    `مقياس ثابت من 4 إلى 64 بكسل، والمستوى المعتمد **${spacing.label}**. استخدم دائما مضاعفات الشبكة (4px) ولا تكتب قيما عشوائية.`,
  );
  push();
  push("| Token | Tailwind | القيمة |");
  push("| --- | --- | --- |");
  for (const step of spacing.scale) {
    push(`| \`--space-${step.token}\` | \`p-${step.token}\` / \`gap-${step.token}\` | ${formatPx(step.px)} |`);
  }
  push();
  push("قواعد:");
  push();
  push(`- حشوة البطاقة: \`var(--space-6)\` وفراغ العناصر داخلها \`var(--space-3)\`.`);
  push(`- قسم الصفحة: حشوة رأسية \`var(--space-16)\` على الشاشات الكبيرة.`);
  push(`- الفجوة بين عناصر النموذج: \`var(--space-4)\`.`);
  push(`- الحد الأقصى للعرض: \`var(--container-width)\` مع حشوة أفقية \`var(--space-6)\`.`);
  push();

  /* --------------------------- Radius and borders ------------------------ */
  push("## الحواف والإطارات");
  push();
  push("| Token | القيمة | الاستخدام |");
  push("| --- | --- | --- |");
  push(`| \`--radius-xs\` | ${scaledRadius(state, 0.5)} | حقول صغيرة وشارات |`);
  push(`| \`--radius-sm\` | ${scaledRadius(state, 0.75)} | عناصر تحكم داخلية |`);
  push(`| \`--radius-base\` | ${radius.value} | الأزرار والحقول |`);
  push(`| \`--radius-lg\` | ${scaledRadius(state, 1.5)} | البطاقات |`);
  push(`| \`--radius-xl\` | ${scaledRadius(state, 2)} | النوافذ المنبثقة |`);
  push(`| \`--radius-pill\` | 9999px | الشارات والأفاتار |`);
  push();
  push(`الحواف المعتمدة: **${radius.label}** (\`${radius.value}\`).`);
  push();
  push("| سماكة الإطار | Token | القيمة |");
  push("| --- | --- | --- |");
  push(`| ${border.label} (المعتمد) | \`--border-width\` | ${border.value} |`);
  for (const option of BORDERS) {
    if (option.key === border.key) continue;
    push(`| ${option.label} | \`--border-width-${option.key}\` | ${option.value} |`);
  }
  push();
  push(
    border.px === 0
      ? "> بدون إطار: افصل العناصر بالمسافات أو السطح، وليس بخطوط."
      : "> كل حد مرئي يستخدم `var(--border-width)` و`var(--color-border)`. لا تستخدم 3px أو قيما بين المستويات.",
  );
  push();

  /* ------------------------------ Shadows -------------------------------- */
  push("## الظلال");
  push();
  push("| المستوى | CSS | الاستخدام |");
  push("| --- | --- | --- |");
  push(`| ${shadow.label} (المعتمد) | \`${shadow.value}\` | \`--shadow-card\` |`);
  for (const option of SHADOWS) {
    if (option.key === shadow.key) continue;
    push(`| ${option.label} | \`${option.value}\` | بديل غير مستخدم |`);
  }
  push();
  push("```css");
  push(":root {");
  push(`  --shadow-card: ${shadow.value};`);
  push(
    `  --shadow-dialog: ${shadow.key === "none" ? "0 10px 30px rgba(0, 0, 0, 0.25)" : shadow.value};`,
  );
  push("}");
  push("```");
  push();
  push(
    shadow.key === "none"
      ? "> بدون ظل على المحتوى الثابت. الطبقات العائمة (النوافذ) وحدها تستخدم ظلا خفيفا للفصل."
      : "> لا تجمع ظلين على نفس العنصر، ولا تضف ظلا لعنصر داخل بطاقة لها ظل.",
  );
  push();

  /* -------------------------- Buttons & components ----------------------- */
  push("## الأزرار والمكونات");
  push();
  push(`النمط المعتمد: **${buttonStyle?.latinLabel}** (${buttonStyle?.label}) بحجم **${buttonSize.label}** (${buttonSize.key}).`);
  push();
  push("| النمط | الوصف |");
  push("| --- | --- |");
  for (const style of BUTTON_STYLES) {
    push(`| \`${style.key}\` | ${style.description}${style.key === state.buttonStyle ? " — **المعتمد**" : ""} |`);
  }
  push();
  push("| الحجم | الارتفاع | حشوة أفقية | الخط | أيقونة |");
  push("| --- | --- | --- | --- | --- |");
  for (const size of [
    BUTTON_SIZE_BY_KEY.sm,
    BUTTON_SIZE_BY_KEY.md,
    BUTTON_SIZE_BY_KEY.lg,
  ]) {
    push(
      `| \`${size.key}\` | ${size.height}px | ${size.paddingInline}px | ${size.fontSize}px | ${size.iconSize}px${size.key === state.buttonSize ? " — **المعتمد**" : ""} |`,
    );
  }
  push();
  for (const component of components) {
    push(`### ${component.name} (${component.latinName})`);
    push();
    push(component.description);
    push();
    push("| الخاصية | القيمة |");
    push("| --- | --- |");
    for (const property of component.properties) {
      push(`| ${property.name} | ${escapeCell(property.value)} |`);
    }
    push();
  }
  push("### قواعد الاستخدام");
  push();
  push("- إجراء أساسي واحد (solid) في كل سياق.");
  push("- الأيقونة داخل الزر بحجم `36px` كحد أدنى للمس.");
  push("- لا تستخدم اللون وحده لنقل الحالة: أضف نصا أو أيقونة.");
  push("- كل عنصر تفاعلي له حالة تركيز مرئية `focus-visible` بإطار 2px.");
  push();

  /* ------------------------------- Motion -------------------------------- */
  push("## الحركة");
  push();
  push(
    `المستوى المعتمد **${motion.label}**: المدة ${motion.duration}ms والتسارع \`${motion.ease}\`.`,
  );
  push();
  push("| المستوى | المدة | التسارع | GSAP ease | الوصف |");
  push("| --- | --- | --- | --- | --- |");
  for (const option of MOTION_OPTIONS) {
    push(
      `| ${option.label}${option.key === state.motion ? " **(المعتمد)**" : ""} | ${option.duration}ms | \`${option.ease}\` | \`${option.gsapEase}\` | ${option.description} |`,
    );
  }
  push();
  push("```css");
  push(":root {");
  push(`  --duration: ${motion.duration}ms;`);
  push(`  --ease: ${motion.ease};`);
  push(`  --motion-stagger: ${motion.stagger}s;`);
  push("}");
  push("```");
  push();
  push("```ts");
  push(`// القيم الجاهزة لـ GSAP`);
  push(`export const motion = {`);
  push(`  duration: ${(motion.duration / 1000).toFixed(3)},`);
  push(`  ease: "${motion.gsapEase}",`);
  push(`  stagger: ${motion.stagger},`);
  push(`} as const;`);
  push("```");
  push();
  push(
    motion.key === "none"
      ? "> الحركة معطلة: كل تغيير يظهر فوريا. لا تضف انتقالات من عندك."
      : "> حرّك `transform` و`opacity` فقط. أوقف كل حركة عند `prefers-reduced-motion: reduce` باستخدام `gsap.matchMedia`.",
  );
  push();

  /* ------------------------------- Icons --------------------------------- */
  push("## الأيقونات");
  push();
  push("المكتبة: **Lucide** فقط، عبر \`lucide-react\`.");
  push();
  push("| الإعداد | القيمة |");
  push("| --- | --- |");
  push(`| السماكة | \`${state.iconStroke}\` (\`--icon-stroke\`) |`);
  push(`| الحجم الافتراضي | \`${state.iconSize}px\` (\`--icon-size\`) |`);
  push("| الأحجام المسموحة | 16، 20، 24 |");
  push("| السماكات المسموحة | 1، 1.5، 2 |");
  push("| الأحجام الكبيرة | 32px للأيقونات التمثيلية فقط |");
  push();
  push("```tsx");
  push(`import { Type } from "lucide-react";`);
  push();
  push(
    `<Type size={${state.iconSize}} strokeWidth={${state.iconStroke}} aria-hidden="true" />`,
  );
  push("```");
  push();
  push("- أيقونة وحدها داخل زر: أضف `aria-label` نصيا.");
  push("- الأيقونة الزخرفية: `aria-hidden=\"true\"`.");
  push("- لا تخلط بين مكتبات الأيقونات، ولا تعوّض أيقونة برمز نصي.");
  push();

  /* ------------------------------- Layout -------------------------------- */
  push("## التخطيط");
  push();
  push("| البند | القيمة |");
  push("| --- | --- |");
  push(`| اتجاه الصفحة | ${directionLabel} (\`dir="${state.direction}"\`) |`);
  push(`| عرض الحاوية | \`${state.container}px\` |`);
  push(`| أعمدة الشبكة | ${state.columns} |`);
  push(`| فجوة الشبكة | ${GUTTER_PX}px |`);
  push("| نقاط القطع | 640 / 768 / 1024 / 1280 |");
  push();
  push("| نقطة القطع | الأعمدة الفعلية |");
  push("| --- | --- |");
  for (const breakpoint of GRID_BREAKPOINTS) {
    push(
      `| \`${breakpoint.token}\` (${breakpoint.px}px) | ${Math.max(1, Math.round(state.columns * breakpoint.columnsFactor))} |`,
    );
  }
  push();
  push("```css");
  push(".container {");
  push(`  max-width: var(--container-width);`);
  push("  margin-inline: auto;");
  push("  padding-inline: var(--space-6);");
  push(`  display: grid;`);
  push(`  grid-template-columns: repeat(var(--grid-columns), minmax(0, 1fr));`);
  push(`  gap: var(--gutter);`);
  push("}");
  push("```");
  push();
  push(
    state.direction === "rtl"
      ? "> استخدم الخصائص المنطقية `margin-inline` و`padding-inline` و`inset-inline` و`text-align: start` بدلا من `left/right`."
      : "> الاتجاه LTR، ويُفضّل مع ذلك استخدام الخصائص المنطقية للتوافق مع أي ترجمة لاحقة.",
  );
  push();

  /* ----------------------------- CSS variables --------------------------- */
  push("## كتلة CSS variables جاهزة للنسخ");
  push();
  push("```css");
  push(buildCssVariablesBlock(state));
  push("```");
  push();

  /* ---------------------------- Tailwind config -------------------------- */
  push("## كتلة tailwind.config جاهزة للنسخ");
  push();
  push("```js");
  push(buildTailwindConfigBlock(state));
  push("```");
  push();
  push("بديل Tailwind CSS 4 داخل `globals.css`:");
  push();
  push("```css");
  push(buildOklchTokens(state));
  push("```");
  push();

  /* ------------------------------- AI rules ------------------------------ */
  push("## قواعد للذكاء الاصطناعي");
  push();
  push(
    "هذا الملف هو المصدر الوحيد للحقيقة. اقرأه كاملا قبل كتابة أي واجهة، ولا تستنتج قيما غير مكتوبة فيه.",
  );
  push();
  push("1. استخدم هذه القيم فقط ولا تخترع قيما جديدة.");
  push("2. لا تضف ألوانا خارج جدول الأدوار، ولا درجات مشتقة إلا عبر `color-mix`.");
  push("3. لا تستخدم خطا غير المذكورين في قسم الخطوط.");
  push("4. التزم بالمسافات من مقياس المسافات، والحواف من سلم الحواف.");
  push("5. الظل واحد فقط: القيمة المعتمدة في قسم الظلال.");
  push("6. اكتب الواجهة بالعربية افتراضيا مع `dir` المعتمد.");
  push("7. استخدم الخصائص المنطقية `ms/me/ps/pe/start/end` وليس `left/right`.");
  push("8. كل زر أيقونة يحتاج `aria-label`، وكل صورة `alt`.");
  push("9. حافظ على تباين 4.5:1 للنص العادي و3:1 للنص الكبير.");
  push("10. لا تضف مكتبات أو خطوط إضافية دون تحديث هذا الملف.");
  push("11. حرّك `transform` و`opacity` فقط، وأوقف الحركة مع `prefers-reduced-motion`.");
  push("12. لا تغيّر أسماء المتغيرات أو الأدوار؛ كود التوليد والتصدير يعتمد عليها.");
  push();
  push("إذا احتجت قيمة غير موجودة، أضفها إلى هذا الملف أولا ثم استخدمها.");
  push();

  push("---");
  push();
  push(
    "تم التوليد بواسطة Design MD Builder. كل القيم مشتقة من الاختيارات في لوحة الخيارات.",
  );
  push();

  return lines.join("\n");
}

function scaledRadius(state: DesignState, factor: number): string {
  const { px } = RADIUS_BY_KEY[state.radius];
  if (px === 0) return "0px";
  if (px === 9999) return "9999px";
  return `${Math.max(0, Math.round(px * factor * 100) / 100)}px`;
}

function fontImportVar(key: DesignState["headlineFont"]): string {
  return FONT_BY_KEY[key].importName
    .split("_")
    .map((part, index) =>
      index === 0 ? part.toLowerCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase(),
    )
    .join("");
}

function loadableFonts(state: DesignState) {
  const keys = new Set<DesignState["headlineFont"]>([state.headlineFont, state.bodyFont]);
  return FONTS.filter((font) => keys.has(font.key));
}

export function projectFileName(state: DesignState): string {
  const base = state.projectName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .toLowerCase();
  return `${base.length > 0 ? base.slice(0, 60) : "design"}.md`;
}

export { contrastRatio };
