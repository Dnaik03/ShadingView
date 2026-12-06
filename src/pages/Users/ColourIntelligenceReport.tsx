
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sparkles,
  Lightbulb,
  Check,
  ShieldCheck,
  Palette,
  TrendingUp,
  Heart,
  Info,
  Layers3,
  ChevronDown,
} from 'lucide-react';

import { supabase } from '../../services/Supabase';


// ------------------------------------------
// TYPES
// ------------------------------------------

type BaseColour = {
  id: string;
  colourName: string;
  hex: string;
  roles: string[];
};

type ShadeColourRecord = {
  id: string;
  shade_type: 'L' | 'D';
  level: number;
  shade_name: string;
  hex: string;
  usage_role: string | null;
};

type ShadeCardRecord = {
  id: string;
  base_colour_id: string;
  is_customized: boolean;
  shade_colours: ShadeColourRecord[];
};

type PairingColour = {
  id: string;
  name: string;
  hex: string;
  role: string;
  source: string;
  baseColourId: string;
};

type GeneratedPairing = {
  id: string;
  colours: PairingColour[];
  contrastRatio: number;
  normalTextAA: boolean;
  largeTextAA: boolean;
};

function getRelativeLuminance(hex: string): number {
  const value = hex.replace('#', '');

  if (!/^[0-9A-Fa-f]{6}$/.test(value)) return 0;

  const channels = [
    parseInt(value.substring(0, 2), 16),
    parseInt(value.substring(2, 4), 16),
    parseInt(value.substring(4, 6), 16),
  ].map((channel) => {
    const normalized = channel / 255;

    return normalized <= 0.04045
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  });

  return (
    0.2126 * channels[0] +
    0.7152 * channels[1] +
    0.0722 * channels[2]
  );
}

function calculateContrastRatio(hex1: string, hex2: string): number {
  const luminance1 = getRelativeLuminance(hex1);
  const luminance2 = getRelativeLuminance(hex2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

function generatePairings(
  colours: PairingColour[]
): GeneratedPairing[] {
  const sizes = [2, 3, 4, 5];

  // Randomly select unique colours for each card.
  function getRandomColours(size: number): PairingColour[] {
    const shuffled = [...colours].sort(() => Math.random() - 0.5);

    return shuffled.slice(0, size);
  }

  return sizes
    .filter((size) => colours.length >= size)
    .map((size, index) => {
      const selectedColours = getRandomColours(size);

      const contrastRatio = calculateContrastRatio(
        selectedColours[0].hex,
        selectedColours[1].hex
      );

      return {
        id: `combination-${size}-${index}-${selectedColours
          .map((colour) => colour.id)
          .join('-')}`,
        colours: selectedColours,
        contrastRatio,
        normalTextAA: contrastRatio >= 4.5,
        largeTextAA: contrastRatio >= 3,
      };
    });
}

type ShadeRecommendation = {
  suggestedUsageRole: string;
  reason: string;
};

type IntelligenceReport = {
  paletteId: string;
  paletteName: string;
  analysisVersion: string;
  analysedAt: string;

  personality?: {
    title: string;
    description: string;
    characteristics: string[];
  };

  summary: {
    totalBaseColours: number;
    totalShades: number;
    totalContrastPairs: number;
    accessibleNormalTextPairs: number;
    accessibleLargeTextPairs: number;
    accessibleAAAPairs?: number;
  };

  pairings?: {
    foreground: string;
    background: string;
    foregroundHex: string;
    backgroundHex: string;
    contrastRatio: number;
    normalTextAA: boolean;
    largeTextAA: boolean;
    suggestedUse: string;
    explanation: string;
  }[];

  shadeSuggestions?: unknown[];

  improvements?: {
    title: string;
    description: string;
    recommendation: string;
    affectedColourIds: string[];
    priority: string;
  }[];

  warnings: {
    code: string;
    severity: string;
    title: string;
    description: string;
    recommendation: string;
    affectedColourIds: string[];
  }[];
};

// ------------------------------------------
// HELPERS
// ------------------------------------------

function formatUsage(usage: string) {
  return usage
    .replaceAll('-', ' ')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getWarningStyle(severity: string) {
  const level = severity.toLowerCase();

  if (level === 'high' || level === 'critical') {
    return {
      label: 'Needs a little attention',
      background: 'from-rose-50 to-orange-50',
      border: 'border-rose-200',
      icon: 'text-rose-500',
    };
  }

  if (level === 'medium') {
    return {
      label: 'Worth exploring',
      background: 'from-amber-50 to-yellow-50',
      border: 'border-amber-200',
      icon: 'text-amber-600',
    };
  }

  return {
    label: 'A creative thought',
    background: 'from-violet-50 to-indigo-50',
    border: 'border-violet-200',
    icon: 'text-indigo-600',
  };
}

function getPriorityStyle(priority: string) {
  const level = priority.toLowerCase();

  if (level === 'high') return 'bg-rose-100 text-rose-700';
  if (level === 'medium') return 'bg-amber-100 text-amber-700';

  return 'bg-violet-100 text-violet-700';
}

function formatContrast(ratio: number) {
  return `${Number(ratio).toFixed(2)}:1`;
}

/**
 * Suggests a suitable role using the same lightness-based
 * classification used in PaletteDetails.tsx.
 *
 * This function does not generate or change HEX values.
 */
function getRecommendedUsageRole(hex: string): string {
  if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) {
    return 'Unclassified';
  }

  const value = hex.replace('#', '');

  const r = parseInt(value.substring(0, 2), 16) / 255;
  const g = parseInt(value.substring(2, 4), 16) / 255;
  const b = parseInt(value.substring(4, 6), 16) / 255;

  const linearize = (channel: number) =>
    channel <= 0.04045
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * linearize(r) +
    0.7152 * linearize(g) +
    0.0722 * linearize(b);

  // Convert relative luminance into an approximate lightness value.
  // This keeps the classification consistent with the existing
  // light/dark role guidance in PaletteDetails.
  const lightness = Math.cbrt(luminance);

  if (lightness >= 0.85) return 'Background';
  if (lightness >= 0.70) return 'Surface / Background';
  if (lightness >= 0.50) return 'Element / Icon';
  if (lightness >= 0.35) return 'Button / Element';

  return 'Text / Icon';
}

/**
 * Compares role names while allowing common equivalent labels.
 * For example, "Body Text" and "Text / Icon" are treated as
 * equivalent for this recommendation check.
 */
function normalizeRole(role: string | null | undefined) {
  if (!role) return '';

  const normalized = role
    .toLowerCase()
    .replace(/[^a-z]/g, '');

  const aliases: Record<string, string> = {
    bodytext: 'texticon',
    headingtext: 'texticon',
    text: 'texticon',
    icon: 'texticon',
    background: 'background',
    surfacebackground: 'surfacebackground',
    surface: 'surfacebackground',
    elementicon: 'elementicon',
    element: 'elementicon',
    button: 'buttonelement',
    buttonelement: 'buttonelement',
  };

  return aliases[normalized] ?? normalized;
}

function getShadeRecommendation(
  shade: ShadeColourRecord
): ShadeRecommendation | null {
  const suggestedRole = getRecommendedUsageRole(shade.hex);

  if (suggestedRole === 'Unclassified') {
    return null;
  }

  const currentRole = shade.usage_role;

  // If the shade already has a suitable role, do not recommend a change.
  if (
    currentRole &&
    normalizeRole(currentRole) === normalizeRole(suggestedRole)
  ) {
    return null;
  }

  const reason = currentRole
    ? `Based on its colour lightness, this shade may work better as ${suggestedRole.toLowerCase()} rather than ${currentRole.toLowerCase()}.`
    : `This shade does not have an assigned usage role. Its colour characteristics make it suitable for ${suggestedRole.toLowerCase()}.`;

  return {
    suggestedUsageRole: suggestedRole,
    reason,
  };
}

// ------------------------------------------
// MAIN COMPONENT
// ------------------------------------------
function getColourProperties(hex: string) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.slice(0, 2), 16) / 255;
  const g = parseInt(cleanHex.slice(2, 4), 16) / 255;
  const b = parseInt(cleanHex.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let hue = 0;

  if (delta !== 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6);
    else if (max === g) hue = 60 * ((b - r) / delta + 2);
    else hue = 60 * ((r - g) / delta + 4);
  }

  if (hue < 0) hue += 360;

  const lightness = (max + min) / 2;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));

  return { hue, lightness, saturation };
}

function getPaletteMeta(baseHex: string) {
  const { hue, lightness, saturation } = getColourProperties(baseHex);

  let colourType = 'Balanced';
  let keywords: string[] = [];
  let note = '';

  if (saturation < 0.12) {
    colourType = 'Neutral';
    keywords = ['Minimal', 'Subtle', 'Versatile'];
    note = 'A quiet, adaptable colour that creates a clean and understated visual foundation.';
  } else if (saturation < 0.35) {
    colourType = 'Muted';
    keywords = ['Soft', 'Understated', 'Elegant'];
    note = 'A gentle colour with a refined presence, ideal for calm and balanced designs.';
  } else if (lightness > 0.75) {
    colourType = 'Pastel';
    keywords = ['Gentle', 'Airy', 'Light'];
    note = 'A light and delicate colour that brings freshness and softness to a design.';
  } else if (hue >= 35 && hue < 85) {
    colourType = 'Warm';
    keywords = ['Warm', 'Welcoming', 'Optimistic'];
    note = 'A naturally inviting colour that can bring warmth and energy to a visual identity.';
  } else if (hue >= 85 && hue < 190) {
    colourType = 'Nature-inspired';
    keywords = ['Fresh', 'Organic', 'Balanced'];
    note = 'A refreshing, nature-inspired colour that creates a sense of growth and balance.';
  } else if (hue >= 190 && hue < 260) {
    colourType = 'Cool';
    keywords = ['Calm', 'Clear', 'Trustworthy'];
    note = 'A composed colour that can communicate clarity, confidence and stability.';
  } else if (hue >= 260 && hue < 330) {
    colourType = 'Violet-toned';
    keywords = ['Creative', 'Expressive', 'Distinctive'];
    note = 'An expressive colour that adds individuality and a creative character to a palette.';
  } else {
    colourType = 'Bold';
    keywords = ['Energetic', 'Confident', 'Expressive'];
    note = 'A vivid colour that attracts attention and gives a design a confident presence.';
  }

  return { colourType, keywords, note };
}

function getPaletteHarmony(colours: BaseColour[]) {
  const validColours = colours.filter((colour) =>
    /^#[0-9A-Fa-f]{6}$/.test(colour.hex)
  );

  if (validColours.length < 2) {
    return {
      name: 'Single-colour palette',
      description: 'Add another base colour to explore colour relationships.',
    };
  }

  const hues = validColours.map(
    (colour) => getColourProperties(colour.hex).hue
  );

  const distances: number[] = [];

  for (let i = 0; i < hues.length; i++) {
    for (let j = i + 1; j < hues.length; j++) {
      const difference = Math.abs(hues[i] - hues[j]);
      distances.push(Math.min(difference, 360 - difference));
    }
  }

  const average = distances.reduce((sum, value) => sum + value, 0) /
    distances.length;

  if (average <= 35) {
    return {
      name: 'Analogous',
      description: 'Your colours sit close to one another on the colour wheel, creating a smooth and cohesive look.',
    };
  }

  if (average >= 145 && average <= 180) {
    return {
      name: 'Complementary direction',
      description: 'Your palette contains contrasting colour relationships that can create visual energy.',
    };
  }

  if (average >= 90 && average < 145) {
    return {
      name: 'Contrasting mix',
      description: 'Your colours offer noticeable variation and can help create visual distinction.',
    };
  }

  return {
    name: 'Balanced mix',
    description: 'Your palette combines different colour directions for a varied visual identity.',
  };
}

function getPaletteBalance(colours: BaseColour[]) {
  const validColours = colours.filter((colour) =>
    /^#[0-9A-Fa-f]{6}$/.test(colour.hex)
  );

  if (validColours.length === 0) {
    return {
      variety: 'Not available',
      saturation: 'Not available',
      accent: 'Add base colours',
      note: 'Add valid base colours to evaluate your palette.',
    };
  }

  const properties = validColours.map((colour) =>
    getColourProperties(colour.hex)
  );

  const saturationValues = properties.map((item) => item.saturation);
  const averageSaturation =
    saturationValues.reduce((sum, value) => sum + value, 0) /
    saturationValues.length;

  const hueGroups = new Set(
    properties
      .filter((item) => item.saturation >= 0.12)
      .map((item) => Math.round(item.hue / 30))
  );

  const variety =
    hueGroups.size >= 4
      ? 'Wide'
      : hueGroups.size >= 2
        ? 'Moderate'
        : 'Focused';

  const saturation =
    averageSaturation >= 0.6
      ? 'Vibrant'
      : averageSaturation >= 0.3
        ? 'Moderate'
        : 'Subtle';

  const accent =
    saturationValues.some((value) => value >= 0.55)
      ? 'Strong accent potential'
      : 'Consider a stronger accent';

  let note = 'Your palette has a focused colour direction.';

  if (variety === 'Wide') {
    note = 'Your palette offers a wide range of colour directions. Use dominant and accent roles to keep the design cohesive.';
  } else if (variety === 'Moderate') {
    note = 'Your palette has a mix of colour directions, giving you room to create hierarchy without losing cohesion.';
  }

  return { variety, saturation, accent, note };
}

export default function ColourIntelligenceReport() {
  const { paletteId } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [baseColours, setBaseColours] = useState<BaseColour[]>([]);
  const [shadeCards, setShadeCards] = useState<ShadeCardRecord[]>([]);
  const [analysedAt, setAnalysedAt] = useState('');
  const [shadeLibraryOpen, setShadeLibraryOpen] = useState(false);
  const [shuffledPairings, setShuffledPairings] = useState<
    GeneratedPairing[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, ] = useState('');

  // ------------------------------------------
  // FETCH REPORT AND PALETTE DATA
  // ------------------------------------------

  useEffect(() => {
    fetchReport();
    setShuffledPairings(generatePairings(pairingColours));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteId]);

  async function fetchReport() {
    if (!paletteId) {
      setError('Palette ID is missing.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign in to view this report.');
      }

      const { data, error: fetchError } = await supabase
        .from('colour_intelligence_runs')
        .select('report_data, created_at, updated_at')
        .eq('brand_palette_id', paletteId)
        .eq('user_id', user.id)
        .single();

      if (fetchError || !data?.report_data) {
        throw new Error('No saved intelligence report was found.');
      }

      setReport(data.report_data as IntelligenceReport);
      setAnalysedAt(data.updated_at ?? data.created_at);

      // Fetch base colours and their assigned roles.
      const { data: colourData, error: colourError } = await supabase
        .from('base_colours')
        .select(`
          id,
          colour_name,
          hex,
          base_colour_role_assignments (
            role_code
          )
        `)
        .eq('brand_palette_id', paletteId);

      if (colourError) {
        console.error('Base colour fetch failed:', colourError);

        throw new Error(
          'Unable to load the original palette colours.'
        );
      }

      const formattedColours: BaseColour[] = (colourData ?? []).map(
        (colour: any) => ({
          id: colour.id,
          colourName: colour.colour_name,
          hex: colour.hex,
          roles: (colour.base_colour_role_assignments ?? []).map(
            (assignment: any) => assignment.role_code
          ),
        })
      );

      setBaseColours(formattedColours);

      // Fetch actual shade cards and their existing shade records.
      const baseColourIds = formattedColours.map((colour) => colour.id);

      if (baseColourIds.length > 0) {
        const { data: shadeCardData, error: shadeCardError } =
          await supabase
            .from('shade_cards')
            .select(`
              id,
              base_colour_id,
              is_customized,
              shade_colours (
                id,
                shade_type,
                level,
                shade_name,
                hex,
                usage_role
              )
            `)
            .in('base_colour_id', baseColourIds);

        if (shadeCardError) {
          console.error('Shade card fetch failed:', shadeCardError);
          throw new Error('Unable to load your generated shade cards.');
        }

        setShadeCards(
          (shadeCardData ?? []).map((card: any) => ({
            id: card.id,
            base_colour_id: card.base_colour_id,
            is_customized: card.is_customized,
            shade_colours: card.shade_colours ?? [],
          }))
        );
      } else {
        setShadeCards([]);
      }
    } catch (err) {
      console.error('Report fetch failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load the intelligence report.'
      );
    } finally {
      setLoading(false);
    }
  }

  // Generate the initial pairing selection when palette data loads.
  // Build the shade library once whenever its source data changes.
  const groupedShadeCards = useMemo(
    () =>
      baseColours.map((colour) => {
        const card = shadeCards.find(
          (item) => item.base_colour_id === colour.id
        );

        const shades = [...(card?.shade_colours ?? [])].sort(
          (a, b) =>
            (a.shade_type === b.shade_type
              ? 0
              : a.shade_type === 'L'
                ? -1
                : 1) || a.level - b.level
        );

        const recommendations = shades
          .map((shade) => ({
            shade,
            recommendation: getShadeRecommendation(shade),
          }))
          .filter(
            (
              item
            ): item is {
              shade: ShadeColourRecord;
              recommendation: ShadeRecommendation;
            } => item.recommendation !== null
          );

        const paletteMeta = getPaletteMeta(colour.hex);

        return {
          colour,
          card,
          shades,
          recommendations,
          pendingCount: recommendations.length,
          paletteMeta,
        };
      }),
    [baseColours, shadeCards]
  );

  // Include valid base colours and generated shades in the pairing pool.
  const pairingColours = useMemo<PairingColour[]>(() => {
    const colours: PairingColour[] = baseColours.map((colour) => ({
      id: `base-${colour.id}`,
      name: colour.colourName,
      hex: colour.hex,
      role: colour.roles?.join(', ') || 'Unassigned',
      source: 'Base Colour',
      baseColourId: colour.id,
    }));

    for (const group of groupedShadeCards) {
      for (const shade of group.shades) {
        colours.push({
          id: `shade-${shade.id}`,
          name: shade.shade_name,
          hex: shade.hex,
          role: shade.usage_role || 'Unassigned',
          source: `${shade.shade_type}${shade.level}`,
          baseColourId: group.colour.id,
        });
      }
    }

    // Remove invalid HEX values and duplicate colours.
    const seen = new Set<string>();

    return colours.filter((colour) => {
      const hex = colour.hex.toUpperCase();

      if (!/^#[0-9A-F]{6}$/.test(hex) || seen.has(hex)) {
        return false;
      }

      seen.add(hex);
      return true;
    });
  }, [baseColours, groupedShadeCards]);

  const paletteHarmony = useMemo(
    () => getPaletteHarmony(baseColours),
    [baseColours]
  );

  const paletteBalance = useMemo(
    () => getPaletteBalance(baseColours),
    [baseColours]
  );

  // Generate an initial selection and refresh it when palette data changes.
  useEffect(() => {
    setShuffledPairings(
      pairingColours.length >= 5
        ? generatePairings(pairingColours)
        : []
    );
  }, [pairingColours]);

  const shufflePairings = () => {
    setShuffledPairings(generatePairings(pairingColours));
  };

  // ------------------------------------------
  // LOADING AND ERROR STATES
  // ------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 size={30} className="animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 py-12 text-center">
        <AlertCircle className="mx-auto text-red-500" size={32} />

        <p className="text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => navigate('/colour-intelligence')}
          className="text-sm font-semibold text-indigo-600"
        >
          Back to Colour Intelligence
        </button>
      </div>
    );
  }

  if (!report) return null;

  // ------------------------------------------
  // REPORT DATA
  // ------------------------------------------

  const improvements = report.improvements ?? [];
  const warnings = report.warnings ?? [];
  const personality = report.personality;

  const normalAAPercentage =
    report.summary.totalContrastPairs > 0
      ? Math.round(
        (report.summary.accessibleNormalTextPairs /
          report.summary.totalContrastPairs) *
        100
      )
      : 0;

  // ------------------------------------------
  // UI
  // ------------------------------------------

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">

      {/* BACK NAVIGATION */}

      <button
        type="button"
        onClick={() => navigate('/colour-intelligence')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
      >
        <ArrowLeft size={17} />
        Back to Colour Intelligence
      </button>

      {/* REPORT HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#E8D5FF_0%,#EDE1FF_45%,#DCE0FF_100%)] px-7 py-8 md:px-10 md:py-9">
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-700">
            <Sparkles size={14} />
            COLOUR INTELLIGENCE REPORT
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {report.paletteName}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Every colour has a personality. Explore how your shades work
            together, discover new possibilities and give your palette even
            more character.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {analysedAt && (
              <span className="rounded-full bg-white/60 px-3 py-1.5">
                Last analysed: {new Date(analysedAt).toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* FEEDBACK */}
      {message && (
        <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <Check size={17} className="mt-0.5 shrink-0" />
          {message}
        </div>
      )}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="flex items-center gap-2">
        <Layers3 size={19} className="text-violet-600" />
        <h2 className="text-lg font-semibold text-slate-900">
          Overview
        </h2>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Base Colours',
            value: report.summary.totalBaseColours,
            description: 'Colours in your palette',
            icon: Palette,
            background: 'bg-violet-50',
            iconColor: 'text-violet-600',
          },
          {
            label: 'Total Shades',
            value: report.summary.totalShades,
            description: 'Generated shade variations',
            icon: Sparkles,
            background: 'bg-amber-50',
            iconColor: 'text-amber-600',
          },
          {
            label: 'Colour Combinations Checked',
            value: report.summary.totalContrastPairs,
            description: 'Unique pairs evaluated',
            icon: ShieldCheck,
            background: 'bg-blue-50',
            iconColor: 'text-blue-600',
          },
          {
            label: 'Creative Insights',
            value: improvements.length,
            description: 'Suggestions to strengthen your palette',
            icon: Lightbulb,
            background: 'bg-amber-50',
            iconColor: 'text-amber-600',
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                const sectionIds: Record<string, string> = {
                  'Base Colours': 'base-colours',
                  'Total Shades': 'shade-library',
                  'Colour Combinations Checked': 'colour-pairings',
                  'Creative Insights': 'creative-improvements',
                };

                document.getElementById(sectionIds[item.label])?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-300"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.background}`}
              >
                <Icon size={20} className={item.iconColor} />
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-900">
                {item.value}
              </p>

              <h3 className="mt-1 text-sm font-semibold text-slate-700">
                {item.label}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                {item.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* PALETTE PERSONALITY */}
      <div className="flex items-center gap-2">
        <Heart size={19} className="text-violet-600" />
        <h2 className="text-lg font-semibold text-slate-900">
          Your Palette Personality
        </h2>
      </div>
      {personality && (
        <section className="overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50 p-6 sm:p-7">
          <h3 className="text-2xl font-bold text-indigo-800">
            {personality.title}
          </h3>
          <p className="max-w-3xl text-sm leading-6 text-slate-600">
            {personality.description}
          </p>
          {personality.characteristics?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {personality.characteristics.map((characteristic, index) => (
                <span
                  key={`${characteristic}-${index}`}
                  className="rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-xs font-medium text-violet-700"
                >
                  {characteristic}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {/* BASE COLOUR OVERVIEW */}
      <section id="base-colours" className="scroll-mt-20 space-y-3">
        <div>
          <div className="flex items-center gap-2">
            <Palette size={20} className="text-violet-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Your Base Colours
            </h2>
          </div>
        </div>

        {baseColours.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
            <p className="text-sm text-slate-500">
              No base colours found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {baseColours.map((colour) => (
              <article
                key={colour.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div
                  className="flex h-25 flex-col items-center justify-center gap-2 p-3 text-center"
                  style={{ backgroundColor: colour.hex }}
                >
                  <span
                    className="max-w-full truncate text-sm font-bold"
                    style={{
                      color: '#FFFFFF',
                      textShadow: '0 1px 4px rgba(0,0,0,0.7)',
                    }}
                  >
                    {colour.colourName}
                  </span>

                  <span className="rounded-md bg-black/25 px-3 py-1 font-mono text-xs font-semibold text-white backdrop-blur-sm">
                    {colour.hex}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Colour Role
                  </p>

                  <div className="flex flex-wrap justify-end gap-1.5">
                    {colour.roles.length > 0 ? (
                      colour.roles.map((role) => (
                        <span
                          key={role}
                          className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-violet-700"
                        >
                          {formatUsage(role)}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">
                        Not assigned
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      
      {/* PALETTE HARMONY & BALANCE */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="overflow-hidden rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Palette Harmony
            </h2>
          </div>

          <div className="mt-4 flex items-center gap-2">
            {baseColours.slice(0, 8).map((colour) => (
              <span
                key={colour.id}
                className="h-8 w-8 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: colour.hex }}
                title={colour.colourName}
              />
            ))}
          </div>

          <h3 className="mt-4 text-xl font-bold text-violet-800">
            {paletteHarmony.name}
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            {paletteHarmony.description}
          </p>
        </article>

        <article className="overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">
              Palette Balance
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/80 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Colour variety
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {paletteBalance.variety}
              </p>
            </div>

            <div className="rounded-xl bg-white/80 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Overall intensity
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {paletteBalance.saturation}
              </p>
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-white/80 p-3">
            <p className="text-xs font-semibold text-emerald-700">
              {paletteBalance.accent}
            </p>
            <p className="mt-1 text-sm leading-5 text-slate-600">
              {paletteBalance.note}
            </p>
          </div>
        </article>
      </section>

      {/* ACCESSIBILITY SUMMARY */}

      <section className="space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={19} className="text-green-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Colour Readability
            </h2>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Everyday Text
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Normal Text (AA)
              </p>
            </div>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              Recommended
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-3xl font-bold text-slate-900">
                {report.summary.accessibleNormalTextPairs}

                <span className="text-base font-medium text-slate-400">
                  {' '}/ {report.summary.totalContrastPairs}
                </span>
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Combinations suitable for paragraphs and regular text
              </p>
            </div>

            <p className="text-xl font-bold text-green-600">
              {normalAAPercentage}%
            </p>
          </div>

          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${normalAAPercentage}%` }}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-800">
              Large Text & Headings
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Large Text (AA)
            </p>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {report.summary.accessibleLargeTextPairs}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Combinations suitable for larger headings and bold text.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-800">
              Extra-clear Text
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Normal Text (AAA)
            </p>

            <p className="mt-4 text-3xl font-bold text-slate-900">
              {report.summary.accessibleAAAPairs ?? 0}
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Combinations meeting a stricter readability standard.
            </p>
          </article>
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <div className="flex items-start gap-2">
            <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />

            <p className="text-xs leading-5 text-blue-800">
              These results measure the contrast between foreground and
              background colours. A combination meeting a stricter standard
              also meets the applicable lower standard. The counts overlap
              and should not be added together.
            </p>
          </div>
        </div>
      </section>


      {/* COLOUR PAIRINGS */}

      <section id="colour-pairings" className="scroll-mt-15 space-y-5">

        {/* SECTION HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
              <Palette size={19} className="text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-900">
                Colour Pairings
              </h2>
          </div>
          <button
            type="button"
            onClick={shufflePairings}
            disabled={pairingColours.length < 5}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:border-indigo-300 hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles size={16} />
            Shuffle
          </button>
        </div>

        {/* PAIRING CARDS */}

        {pairingColours.length < 5 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-7 text-center">
            <Info size={25} className="mx-auto text-slate-400" />

            <p className="mt-2 font-semibold text-slate-700">
              Not enough colours to create all combinations
            </p>

            <p className="mt-1 text-sm text-slate-500">
              At least five unique base colours and shades are required.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {shuffledPairings.map((pairing) => (
              <article
                key={pairing.id}
                className="flex h-[370px] min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                {/* CARD TITLE */}

                <div className="mb-3">
                  <h3 className="text-sm font-bold text-slate-800">
                    {pairing.colours.length}-Colour Combination
                  </h3>
                  <p className="text-xs text-slate-400">
                    {pairing.colours.length} selected colours
                  </p>
                </div>

                {/* DIVIDED COLOUR SWATCH */}

                <div
                  className="grid aspect-square w-full overflow-hidden rounded-xl border border-slate-200 shadow-sm"
                  style={{
                    gridTemplateColumns: `repeat(${pairing.colours.length}, minmax(0, 1fr))`,
                  }}
                >
                  {pairing.colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="flex min-w-0 items-start justify-center p-1"
                      style={{ backgroundColor: colour.hex }}
                      title={`${colour.name} · ${colour.hex}`}
                    >
                      <span
                        className="max-w-full truncate rounded bg-black/20 px-1 py-1 text-[9px] font-semibold text-white shadow-sm"
                      >
                        {colour.hex.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* COLOUR DETAILS */}

                <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto">
                  {pairing.colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="flex min-w-0 items-center justify-between gap-2 border-b border-slate-100 pb-1.5 last:border-0"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-sm border border-slate-200"
                          style={{ backgroundColor: colour.hex }}
                        />

                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {colour.name}
                          </p>
                          <p className="truncate text-[10px] text-slate-400">
                            {colour.role}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 font-mono text-[10px] text-slate-500">
                        {colour.hex.toUpperCase()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* CONTRAST AND ACCESSIBILITY */}

                <div className="mt-2 border-t border-slate-100 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500">
                      A / B Contrast
                    </span>

                    <span className="text-xs font-bold text-slate-800">
                      {formatContrast(pairing.contrastRatio)}
                    </span>
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    <span
                      className={`rounded-full px-2 py-1 text-[9px] font-semibold ${pairing.normalTextAA
                          ? 'bg-green-50 text-green-700'
                          : 'bg-rose-50 text-rose-700'
                        }`}
                    >
                      Normal AA {pairing.normalTextAA ? '✓' : '✕'}
                    </span>

                    <span
                      className={`rounded-full px-2 py-1 text-[9px] font-semibold ${pairing.largeTextAA
                          ? 'bg-green-50 text-green-700'
                          : 'bg-rose-50 text-rose-700'
                        }`}
                    >
                      Large AA {pairing.largeTextAA ? '✓' : '✕'}
                    </span>
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>

      {/* CREATIVE INSIGHTS */}
      <section id="creative-improvements" className="scroll-mt-15 space-y-5">
        <div className="flex items-center gap-2">
          <TrendingUp size={19} className="text-violet-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            Creative Insights
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">

          {/* IMPROVEMENTS */}
          {improvements.map((improvement, index) => (
            <div
              key={`improvement-${index}`}
              className="px-5 py-5 md:px-6"
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">
                        Improvement
                      </span>

                      <h3 className="mt-1 text-sm font-semibold text-gray-900">
                        {improvement.title}
                      </h3>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getPriorityStyle(
                        improvement.priority
                      )}`}
                    >
                      {improvement.priority} priority
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-gray-600">
                    {improvement.description}
                  </p>

                  {improvement.recommendation && (
                    <div className="mt-3 rounded-xl bg-amber-50/70 px-4 py-3">
                      <p className="text-xs font-semibold text-amber-800">
                        Try this
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-700">
                        {improvement.recommendation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* WARNINGS */}
          {warnings.map((warning, index) => {
            const style = getWarningStyle(warning.severity);

            return (
              <div
                key={`warning-${index}`}
                className="border-t border-gray-100 px-5 py-5 md:px-6"
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50">
                    <ShieldCheck className={`h-4 w-4 ${style.icon}`} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                          Palette observation
                        </span>

                        <h3 className="mt-1 text-sm font-semibold text-gray-900">
                          {warning.title}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border bg-gradient-to-r ${style.background} ${style.border} px-2.5 py-1 text-[10px] font-semibold text-gray-700`}
                      >
                        {style.label}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-gray-600">
                      {warning.description}
                    </p>

                    {warning.recommendation && (
                      <div className="mt-3 rounded-xl bg-indigo-50/70 px-4 py-3">
                        <p className="text-xs font-semibold text-indigo-800">
                          Consider this
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-gray-700">
                          {warning.recommendation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* EMPTY STATE */}
          {improvements.length === 0 && warnings.length === 0 && (
            <div className="flex items-center gap-3 px-5 py-6 md:px-6">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Looking lovely!
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  Your palette has no additional improvements or observations.
                </p>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* YOUR SHADE LIBRARY */}
      <section id="shade-library" className="scroll-mt-15 space-y-5">

        {/* COLLAPSIBLE HEADER */}
        <button
          type="button"
          onClick={() => setShadeLibraryOpen((current) => !current)}
          aria-expanded={shadeLibraryOpen}
          className="flex w-full items-center justify-between rounded-xl text-left"
        >
          <div className="flex items-center gap-2">
            <Layers3 size={19} className="text-violet-600" />

            <h2 className="text-lg font-semibold text-slate-900">
              Your Shade Library
            </h2>

            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
              {groupedShadeCards.length} cards
            </span>
          </div>

          <ChevronDown
            size={19}
            className={`shrink-0 text-slate-500 transition-transform duration-200 ${shadeLibraryOpen ? 'rotate-180' : ''
              }`}
          />
        </button>

        {/* SHADE LIBRARY CONTENT */}
        {shadeLibraryOpen && (
          <div className="space-y-5">

            {groupedShadeCards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                <Layers3 className="mx-auto text-slate-400" size={30} />
                <p className="mt-3 font-semibold text-slate-700">
                  No shade cards found
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Generate shade cards for your base colours to explore them here.
                </p>
              </div>
            ) : (
                groupedShadeCards.map(({ colour, card, shades, paletteMeta }) => {

                return (
                  <article
                    key={colour.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* BASE COLOUR HEADER */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="h-10 w-10 shrink-0 rounded-xl border border-black/10"
                          style={{ backgroundColor: colour.hex }}
                        />

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-slate-900">
                            {colour.colourName}
                          </h3>
                          <p className="font-mono text-xs text-slate-500">
                            {colour.hex.toUpperCase()} · {shades.length} shades
                          </p>
                        </div>
                      </div>

                      {card?.is_customized && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                          Customized
                        </span>
                      )}
                    </div>

                    {/* SHADE SWATCHES */}
                    {shades.length > 0 ? (
                      <div className="px-5 py-5">
                        <div className="flex gap-3 overflow-x-auto pb-2">
                          {shades.map((shade) => (
                            <div key={shade.id} className="w-28 shrink-0">
                              <div
                                className="flex h-20 items-end rounded-lg border border-black/5 p-2"
                                style={{ backgroundColor: shade.hex }}
                              >
                                <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                                  {shade.hex.toUpperCase()}
                                </span>
                              </div>

                              <p
                                className="mt-2 truncate text-center text-xs font-semibold text-slate-700"
                                title={shade.shade_name}
                              >
                                {shade.shade_name}
                              </p>

                              {shade.usage_role && (
                                <p className="mt-1 truncate text-center text-[10px] text-slate-400">
                                  {formatUsage(shade.usage_role)}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="m-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        No shades available for this base colour yet.
                      </p>
                    )}

                    {/* COLOUR PERSONALITY */}
                    {shades.length > 0 && (
                      <div className="border-t border-slate-100 bg-gradient-to-br from-violet-50/70 via-white to-sky-50/60 px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-semibold text-violet-700">
                            {paletteMeta.colourType}
                          </span>

                          {paletteMeta.keywords.map((keyword) => (
                            <span
                              key={keyword}
                              className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>

                        <div className="mt-3">
                          <p className="text-xs font-bold text-slate-800">NOTE </p>
                          <p className="mt-1 text-sm text-slate-600">
                            {paletteMeta.note}
                          </p>
                        </div>

                        {/* SHADE USAGE */}
                        <div className="mt-4">
                          <div className="mb-3 flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-800">
                              SUGGESTED USAGE
                            </h4>
                          </div>

                          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {shades.map((shade) => {
                              const recommendation = getShadeRecommendation(shade);

                              return (
                                <div
                                  key={shade.id}
                                  className="flex min-w-0 items-center gap-2 rounded-xl border border-white bg-white/90 p-2.5"
                                >
                                  <span
                                    className="h-8 w-8 shrink-0 rounded-lg border border-black/5"
                                    style={{ backgroundColor: shade.hex }}
                                  />

                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold text-slate-700">
                                      {shade.shade_name}
                                    </p>
                                    <p className="truncate text-[10px] text-slate-400">
                                      {shade.usage_role
                                        ? formatUsage(shade.usage_role)
                                        : 'No role assigned'}
                                    </p>
                                  </div>

                                  <span className="shrink-0 rounded-full bg-violet-50 px-2 py-1 text-[10px] font-semibold text-violet-700">
                                    {recommendation?.suggestedUsageRole ??
                                      (shade.usage_role
                                        ? formatUsage(shade.usage_role)
                                        : getRecommendedUsageRole(shade.hex))}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
        <p className="text-xs text-slate-400">
          Colour Intelligence · Analysis version {report.analysisVersion}
        </p>
        <button
          type="button"
          onClick={() => navigate('/colour-intelligence')}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={15} />
          Explore another palette
        </button>
      </div>
    </div>
  );
}
