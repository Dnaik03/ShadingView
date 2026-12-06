
import { supabase } from '../Supabase';
import type { ColourIntelligenceReport } from './types';

// ------------------------------------------
// CONFIGURATION
// ------------------------------------------

export const ANALYSIS_VERSION = '1.0.0';

// ------------------------------------------
// RUN PALETTE ANALYSIS
// Calls the Supabase Edge Function
// ------------------------------------------

export async function runPaletteAnalysis(
  paletteId: string
): Promise<ColourIntelligenceReport> {

  if (!paletteId?.trim()) {
    throw new Error('A valid palette ID is required.');
  }

  const { data, error } = await supabase.functions.invoke(
    'analyse-colour-palette',
    {
      body: { paletteId },
    }
  );

  if (error) {
    console.error('Colour Intelligence failed:', error);

    throw new Error(
      error.message || 'Unable to analyse this palette.'
    );
  }

  if (!data?.report) {
    throw new Error(
      data?.error || 'The analysis did not return a valid report.'
    );
  }

  return data.report as ColourIntelligenceReport;
}
