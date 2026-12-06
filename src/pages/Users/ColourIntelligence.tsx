
import { useEffect, useState } from 'react';
import {
  Sparkles,
  Palette,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Lightbulb,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/Supabase';
import { runPaletteAnalysis } from '../../services/colour-intelligence/colourIntelligencePaletteAnalysis';


type ShadeCardRecord = {
  id: string;
  shade_colours: { id: string }[];
};

type BaseColourRecord = {
  id: string;
  colour_name: string;
  hex: string;
  shade_cards: ShadeCardRecord[] | ShadeCardRecord | null;
};

type UserPalette = {
  id: string;
  palette_name: string;
  base_colours: BaseColourRecord[];
};

type AnalysisReport = {
  paletteId: string;
  paletteName: string;
  analysisVersion: string;
  summary: {
    totalBaseColours: number;
    totalShades: number;
    totalContrastPairs: number;
    accessibleNormalTextPairs: number;
    accessibleLargeTextPairs: number;
  };
  shadeSuggestions: {
    shadeId: string;
    shadeName: string;
    hex: string;
    suggestedUsage: string;
    reason: string;
    confidence: string;
  }[];
  warnings: {
    code: string;
    severity: string;
    title: string;
    description: string;
    recommendation: string;
  }[];
};

function getShadeCard(
  cards: ShadeCardRecord[] | ShadeCardRecord | null
): ShadeCardRecord | null {
  return Array.isArray(cards) ? cards[0] ?? null : cards;
}

function ColourIntelligenceTest() {
  const [palettes, setPalettes] = useState<UserPalette[]>([]);
  const [selectedPaletteId, setSelectedPaletteId] = useState('');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analysing, setAnalysing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPalettes();
  }, []);

  async function fetchPalettes() {
    setLoading(true);
    setError('');

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error('Please sign in to access Colour Intelligence.');
      }

      const { data, error: fetchError } = await supabase
        .from('brand_palettes')
        .select(`
          id,
          palette_name,
          base_colours (
            id,
            colour_name,
            hex,
            shade_cards (
              id,
              shade_colours (
                id
              )
            )
          )
        `)
        .eq('owner_user_id', user.id)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const formatted = (data ?? []) as unknown as UserPalette[];

      setPalettes(formatted);

      setSelectedPaletteId((current) =>
        current && formatted.some((palette) => palette.id === current)
          ? current
          : ''
      );
    } catch (err) {
      console.error('Fetching palettes failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your palettes.'
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedPalette =
    palettes.find((palette) => palette.id === selectedPaletteId) ?? null;

  const totalBaseColours =
    selectedPalette?.base_colours.length ?? 0;

  const generatedShadeCards =
    selectedPalette?.base_colours.filter(
      (colour) => getShadeCard(colour.shade_cards)
    ).length ?? 0;

  const totalShades =
    selectedPalette?.base_colours.reduce((total, colour) => {
      const card = getShadeCard(colour.shade_cards);
      return total + (card?.shade_colours?.length ?? 0);
    }, 0) ?? 0;

  const allCardsGenerated =
    !!selectedPalette &&
    totalBaseColours > 0 &&
    generatedShadeCards === totalBaseColours;

  function handlePaletteChange(paletteId: string) {
    setSelectedPaletteId(paletteId);
    setReport(null);
    setError('');
    setMessage('');
  }

  async function handleAnalysis() {
    if (!selectedPaletteId || !allCardsGenerated) return;

    setAnalysing(true);
    setError('');
    setMessage('');

    try {
      await runPaletteAnalysis(selectedPaletteId);

      navigate(
        `/colour-intelligence/report/${selectedPaletteId}`
      );
    } catch (err) {
      console.error('Palette analysis failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to analyse this palette.'
      );
    } finally {
      setAnalysing(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={30} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">

      {/* PAGE HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#E8D5FF_0%,#EDE1FF_45%,#DCE0FF_100%)] px-7 py-8 md:px-10 md:py-9">
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-700">
            <Sparkles size={14} />
            YOUR COLOUR INTELLIGENCE
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Colour Intelligence
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Understand your palette better. Discover shade usage suggestions,
            evaluate colour contrast and identify opportunities to improve
            your colour combinations.
          </p>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* PALETTE SELECTOR */}

      <div className="flex items-center gap-2">
        <Palette size={19} className="text-violet-600" />
        <h2 className="text-lg font-semibold text-slate-900">
          Select a Palette
        </h2>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="mt-1 text-sm text-slate-600">
          Choose one of your saved palettes to begin the analysis.
        </p>
        {palettes.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <Palette className="mx-auto text-slate-400" size={32} />

            <h3 className="mt-3 font-semibold text-slate-800">
              No palettes found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Create a palette in My Palettes before using Colour Intelligence.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">

            <div className="relative">

              <button type="button" onClick={() => setDropdownOpen((current) => !current)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              >
              <span className={selectedPalette ? 'text-slate-800' : 'text-slate-400'}>
                {selectedPalette?.palette_name ?? 'Choose a palette'}
              </span>

              <ChevronDown
                size={18}
                className={`text-slate-500 transition-transform ${dropdownOpen ? 'rotate-180' : ''
                }`}
                />
              </button>

                  {dropdownOpen && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                      {palettes.map((palette) => {
                        const isSelected = palette.id === selectedPaletteId;

                        return (
                          <button
                            key={palette.id}
                            type="button"
                            onClick={() => {
                              handlePaletteChange(palette.id);
                              setDropdownOpen(false);
                            }}
                            className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition ${isSelected
                                ? 'bg-indigo-50 text-indigo-700'
                                : 'text-slate-700 hover:bg-slate-50'
                              }`}
                          >
                            <span>{palette.palette_name}</span>
                            {isSelected && <Check size={17} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
              
            </div>

            {selectedPalette && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {selectedPalette.palette_name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {totalBaseColours} base colours · {totalShades} shades
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${allCardsGenerated
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                      }`}
                  >
                    {allCardsGenerated
                      ? 'Ready for analysis'
                      : 'Shade cards incomplete'}
                  </span>
                </div>

                {/* BASE COLOUR PREVIEW */}

                <div className="mt-4 flex flex-wrap gap-3">
                  {selectedPalette.base_colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="flex min-w-0 items-center gap-2"
                    >
                      <div
                        className="h-8 w-8 shrink-0 rounded-lg border border-black/10"
                        style={{ backgroundColor: colour.hex }}
                      />

                      <div className="min-w-0">
                        <p className="max-w-32 truncate text-xs font-medium text-slate-700">
                          {colour.colour_name}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {colour.hex}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {!allCardsGenerated && (
                  <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    Generate Shade Cards for all base colours in Palette Details
                    before running the analysis.
                    ({generatedShadeCards}/{totalBaseColours} generated)
                  </div>
                )}

              </div>
            )}

            {/* ANALYSIS ACTION */}

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleAnalysis}
                disabled={!selectedPalette || !allCardsGenerated || analysing}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {analysing ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Analysing Palette...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Analyse Selected Palette
                  </>
                )}
              </button>
            </div>

          </div>
        )}
      </section>
      {/* NO PALETTE SELECTED */}
      {!selectedPalette && palettes.length > 0 && (
        <section className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Sparkles size={27} />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Your colour insights await
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Select a saved brand palette above to explore its colour
            characteristics, understand its balance and discover meaningful
            usage recommendations.
          </p>
        </section>
      )}
      {/* SUCCESS MESSAGE */}

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* REPORT */}

      {report && (
        <section className="space-y-5">

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Analysis Report
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              {report.paletteName}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Analysis version {report.analysisVersion}
            </p>
          </div>

          {/* SUMMARY */}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                label: 'Base Colours',
                value: report.summary.totalBaseColours,
                icon: Palette,
              },
              {
                label: 'Total Shades',
                value: report.summary.totalShades,
                icon: Sparkles,
              },
              {
                label: 'Contrast Pairs',
                value: report.summary.totalContrastPairs,
                icon: ShieldCheck,
              },
              {
                label: 'AA Normal Text Pairs',
                value: report.summary.accessibleNormalTextPairs,
                icon: CheckCircle2,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <item.icon className="text-indigo-600" size={20} />
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {item.label}
                </p>
              </div>
            ))}

          </div>

          {/* SHADE SUGGESTIONS */}

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lightbulb className="text-amber-500" size={20} />
              <h3 className="text-lg font-semibold text-slate-900">
                Suggested Shade Usage
              </h3>
            </div>

            {report.shadeSuggestions.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No shade usage suggestions were generated.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {report.shadeSuggestions.map((suggestion, index) => (
                  <div
                    key={`${suggestion.shadeId}-${suggestion.suggestedUsage}-${index}`}
                    className="flex flex-wrap items-center gap-3 py-3"
                  >
                    <div
                      className="h-10 w-10 shrink-0 rounded-lg border border-black/10"
                      style={{ backgroundColor: suggestion.hex }}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        {suggestion.shadeName}
                        <span className="ml-2 font-normal text-indigo-600">
                          → {suggestion.suggestedUsage.replaceAll('-', ' ')}
                        </span>
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {suggestion.reason}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                      {suggestion.confidence}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* WARNINGS */}

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <AlertCircle className="text-amber-500" size={20} />
              <h3 className="text-lg font-semibold text-slate-900">
                Warnings & Recommendations
              </h3>
            </div>

            {report.warnings.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No warnings were identified by the current analysis rules.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {report.warnings.map((warning, index) => (
                  <div
                    key={`${warning.code}-${index}`}
                    className="rounded-lg border border-slate-200 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-800">
                        {warning.title}
                      </h4>

                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                        {warning.severity}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      {warning.description}
                    </p>

                    <p className="mt-2 text-sm text-indigo-700">
                      Recommendation: {warning.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </section>
      )}

    </div>
  );
}

export default ColourIntelligenceTest;
