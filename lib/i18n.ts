import type { SectionId } from "@/lib/presets";
import { type Locale, interpolate } from "@/lib/locale";

export interface SectionMeta {
  title: string;
  description: string;
  /** One-line promise of the step, shown on the home cards. */
  summary: string;
  /** Label for the step's result sample. */
  sample: string;
}

export interface UiStrings {
  meta: {
    title: string;
    description: string;
    aboutTitle: string;
    aboutBody: string;
    featureList: readonly string[];
  };
  home: {
    start: string;
    startHint: string;
    howItWorksTitle: string;
    exampleTitle: string;
    exampleHint: string;
    previewLabel: string;
    /** Card action on home: open the results page for the current design. */
    openResult: string;
    /** Heading over the three-stage showcase on home. */
    showcaseTitle: string;
    /**
     * The two sides of the split panel. `stageDocument` is the markdown half,
     * `stageApplied` the interface half; both double as the switch labels.
     */
    stageDocument: string;
    stageApplied: string;
    /** One line under the split panel explaining the switch. */
    showcaseHint: string;
    /** Small label in the applied half's chrome bar. */
    appliedBadge: string;
    appliedHeading: string;
    appliedBody: string;
    appliedSecondary: string;
    /** Label over the specimen card in the applied layer. */
    appliedSample: string;
    resultHeading: string;
    resultBody: string;
    fileHeading: string;
    fileBody: string;
    badgeMinutes: string;
    badgeOffline: string;
    scrollHint: string;
    /** Interactive "try it" block on home. */
    playgroundTitle: string;
    playgroundBody: string;
    playgroundCta: string;
    playgroundFont: string;
    playgroundPalette: string;
    playgroundRadius: string;
    playgroundShadow: string;
    playgroundShape: string;
    playgroundSurprise: string;
    playgroundSampleCta: string;
    playgroundSampleOk: string;
    /** What design.md is, and what it is for. */
    explainTitle: string;
    explainLead: string;
    explainWhatTitle: string;
    explainWhatBody: string;
    explainAiTitle: string;
    explainAiBody: string;
    explainFixedTitle: string;
    explainFixedBody: string;
    explainHowTitle: string;
    explainHowBody: string;
  };
  skipToOptions: string;
  language: {
    label: string;
    switchTo: string;
  };
  header: {
    /** Two-word brand line in the flow header. */
    brand: string;
    badge: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    checks: readonly [string, string, string];
  };
  project: {
    label: string;
    hint: string;
    fileName: string;
    placeholder: string;
  };
  nav: {
    label: string;
    directLink: string;
  };
  sectionMeta: Record<SectionId, SectionMeta>;
  sections: {
    fonts: {
      familyLabel: string;
      familyHint: string;
      familyLegend: string;
      familyNote: string;
      scaleLabel: string;
      scaleHint: string;
      scaleLegend: string;
      adopted: string;
      supportsArabic: string;
      latinOnly: string;
      arabicGroup: string;
      chineseGroup: string;
      latinGroup: string;
      arabicNote: string;
      chineseNote: string;
      latinNote: string;
      arabicWarningTitle: string;
      arabicWarning: string;
      warningBadge: string;
    };
    colors: {
      paletteLabel: string;
      paletteHint: string;
      paletteLegend: string;
      custom: string;
      /** Shown in the role editor while the palette is hand-picked. */
      customActive: string;
      modeLabel: string;
      modeHint: string;
      modeLegend: string;
      light: string;
      dark: string;
      lightHint: string;
      darkHint: string;
      both: string;
      bothHint: string;
      /** Label of the switch that flips which half is previewed. */
      previewMode: string;
      /** Heading of the role picker block. */
      pickLabel: string;
      /** Explains the pickers before anything is hand-picked. */
      pickHint: string;
      rolesMode: string;
      contrastLabel: string;
      contrastAllPass: string;
      contrastFailing: string;
      passTitle: string;
      failTitle: string;
      passSr: string;
      failSr: string;
      pairs: {
        "text-background": string;
        "text-surface": string;
        "on-primary": string;
        "on-secondary": string;
        "on-accent": string;
        "muted-background": string;
      };
      paletteFilterAll: string;
      paletteFilterBrand: string;
      paletteFilterNeutral: string;
      tintLabel: string;
      tintHint: string;
      tintLegend: string;
      tintBlend: string;
      tintSolid: string;
      tintBlendHint: string;
      tintSolidHint: string;
      primaryColor: string;
      backgroundTintPreview: string;
      roleTab: string;
      hexFieldLabel: string;
      colorPickerLabel: string;
      colorPickerHint: string;
      presetsLabel: string;
      black: string;
      white: string;
    };
    shadows: {
      legend: string;
      token: string;
    };
    radii: {
      radiusLabel: string;
      radiusLegend: string;
      borderLabel: string;
      borderHint: string;
      borderLegend: string;
    };
    spacing: {
      legend: string;
      scaleLabel: string;
      scaleHint: string;
    };
    buttons: {
      styleLabel: string;
      styleLegend: string;
      sizeLabel: string;
      sizeHint: string;
      sizeLegend: string;
      sample: string;
    };
    motion: {
      legend: string;
      valuesLabel: string;
      duration: string;
      ease: string;
      gsap: string;
      stagger: string;
    };
    icons: {
      strokeLabel: string;
      strokeLegend: string;
      sizeLabel: string;
      sizeLegend: string;
    };
    layout: {
      directionLabel: string;
      directionLegend: string;
      containerLabel: string;
      containerLegend: string;
      columnsLabel: string;
      columnsLegend: string;
      rtlHint: string;
      ltrHint: string;
      columnUnit: string;
      siteDefault: string;
      siteDefaultHint: string;
      directionRule: string;
      directionSample: string;
      directionSampleHint: string;
    };
  };
  markdown: {
    formatted: string;
    source: string;
    showFormatted: string;
    showSource: string;
  };
  steps: {
    progressLabel: string;
    stepOf: string;
    previous: string;
    next: string;
    toResults: string;
    creating: string;
    creatingHint: string;
    backHome: string;
    keyboardHint: string;
    review: string;
    sampleFonts: string;
    sampleColors: string;
    sampleShadows: string;
    sampleRadii: string;
    sampleSpacing: string;
    sampleButtons: string;
    sampleMotion: string;
    sampleIcons: string;
    sampleLayout: string;
    sampleContrast: string;
    replay: string;
    examplesTitle: string;
    examplesHint: string;
  };
  preview: {
    ariaLabel: string;
    title: string;
    subtitle: string;
    collapse: string;
    expand: string;
    buttonsAria: string;
    cardAria: string;
    inputAria: string;
    email: string;
    emailPlaceholder: string;
    emailHint: string;
    gridAria: string;
    gridLabel: string;
    typeAria: string;
    headingSample: string;
    paragraphSample: string;
    primary: string;
    secondary: string;
    iconButton: string;
    badgeNew: string;
    cardTitle: string;
    cardBody: string;
    badgeDone: string;
    badgeError: string;
    openDialog: string;
    dialogTitle: string;
    dialogBody: string;
    dialogClose: string;
    cancel: string;
    confirm: string;
    /** Sample caption naming the single family in use: `{family}`. */
    fontsLine: string;
    liveLabel: string;
    footerLight: string;
    footerDark: string;
    footer: string;
    wcag: string;
  };
  downloadBar: {
    ariaLabel: string;
    download: string;
    copy: string;
    copied: string;
    exportJson: string;
    importJson: string;
    importAria: string;
    reset: string;
    confirmReset: string;
    cancel: string;
    localNote: string;
  };
  prompt: {
    title: string;
    body: string;
    copy: string;
    copied: string;
    /** Headline of the paste-ready instruction; {file} is the file name. */
    instruction: string;
  };
  toasts: {
    downloaded: string;
    copyOk: string;
    exportOk: string;
    resetOk: string;
    importOk: string;
    importInvalid: string;
    importReadError: string;
    downloadError: string;
    clipboardUnsupported: string;
    clipboardError: string;
    exportError: string;
    fileError: string;
  };
  md: {
    title: string;
    linesCount: string;
    copy: string;
    copied: string;
    preAria: string;
    note: string;
  };
  footer: {
    tagline: string;
    motionPrefix: string;
    easePrefix: string;
  };
}

export const dictionaries: Record<Locale, () => Promise<UiStrings>> = {
  ar: () => import("@/lib/dictionaries/ar").then((module) => module.ar),
  en: () => import("@/lib/dictionaries/en").then((module) => module.en),
};

export async function getDictionary(locale: Locale): Promise<UiStrings> {
  return dictionaries[locale]();
}

export { interpolate };
