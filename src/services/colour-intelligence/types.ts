
export type RGB = {
  r: number;
  g: number;
  b: number;
};

export type HSL = {
  h: number;
  s: number;
  l: number;
};

export type ColourRole =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'supporting';

export type ShadeUsage =
  | 'background'
  | 'surface'
  | 'heading-text'
  | 'body-text'
  | 'button'
  | 'highlight'
  | 'hover'
  | 'border';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export type WarningSeverity = 'high' | 'medium' | 'low';

export interface PaletteShade {
  id: string;
  shadeName: string;
  hex: string;
  shadeType?: string;
  level?: number;
}

export interface PaletteColour {
  id: string;
  colourName: string;
  hex: string;
  roles: ColourRole[];
  shades: PaletteShade[];
}

export interface PaletteInput {
  paletteId: string;
  paletteName: string;
  colours: PaletteColour[];
}

export interface ContrastResult {
  foreground: string;
  background: string;
  ratio: number;
  normalTextAA: boolean;
  normalTextAAA: boolean;
  largeTextAA: boolean;
  largeTextAAA: boolean;
}

export interface ShadeUsageSuggestion {
  colourId: string;
  colourName: string;
  shadeId: string;
  shadeName: string;
  hex: string;
  suggestedUsage: ShadeUsage;
  reason: string;
  confidence: ConfidenceLevel;
}

export interface ColourPairing {
  foreground: string;
  background: string;
  foregroundHex: string;
  backgroundHex: string;
  contrastRatio: number;
  normalTextAA: boolean;
  largeTextAA: boolean;
  suggestedUse: string;
  explanation: string;
}

export interface PalettePersonality {
  title: string;
  description: string;
  characteristics: string[];
}

export interface CreativeImprovement {
  title: string;
  description: string;
  recommendation: string;
  affectedColourIds: string[];
  priority: WarningSeverity;
}

export interface IntelligenceWarning {
  code: string;
  severity: WarningSeverity;
  title: string;
  description: string;
  recommendation: string;
  affectedColourIds: string[];
}

export interface ColourIntelligenceSummary {
  totalBaseColours: number;
  totalShades: number;
  totalContrastPairs: number;
  accessibleNormalTextPairs: number;
  accessibleLargeTextPairs: number;
  accessibleAAAPairs: number;
}

export interface ColourIntelligenceReport {
  paletteId: string;
  paletteName: string;
  analysisVersion: string;
  analysedAt: string;

  personality: PalettePersonality;

  summary: ColourIntelligenceSummary;

  pairings: ColourPairing[];

  shadeSuggestions: ShadeUsageSuggestion[];

  improvements: CreativeImprovement[];

  warnings: IntelligenceWarning[];
}
