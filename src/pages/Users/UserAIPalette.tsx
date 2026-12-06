
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Check,
} from 'lucide-react'
import { supabase } from '../../services/Supabase'

interface GeneratedColour {
  colourName: string
  hex: string
  explanation: string
}

interface PaletteAlternative {
  paletteName: string
  description: string
  colours: GeneratedColour[]
}

export default function UserAIPalette() {
  const navigate = useNavigate()

  const [brief, setBrief] = useState('')
  const [alternatives, setAlternatives] =
    useState<PaletteAlternative[]>([])

  const [selectedIndex, setSelectedIndex] =
    useState<number | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // --------------------------------------------------
  // GENERATE PALETTES
  // --------------------------------------------------

  const generatePalettes = async () => {
    if (!brief.trim()) {
      setError('Please enter a creative brief.')
      return
    }

    setLoading(true)
    setError('')
    setAlternatives([])
    setSelectedIndex(null)

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('generate-palette-ai', {
          body: {
            brief: brief.trim(),
          },
        })

      if (functionError) {
        let message = functionError.message

        try {
          const details = await functionError.context.json()

          message = [
            details.error,
            details.status ? `HTTP ${details.status}` : '',
            details.details || '',
          ]
            .filter(Boolean)
            .join('\n')
        } catch {
          // Retain the original error.
        }

        throw new Error(message)
      }

      if (
        !data?.alternatives ||
        !Array.isArray(data.alternatives) ||
        data.alternatives.length !== 3
      ) {
        throw new Error(
          'The AI did not return three valid alternatives.'
        )
      }

      setAlternatives(data.alternatives)
    } catch (err) {
      console.error('AI palette generation failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate palettes. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // --------------------------------------------------
  // CONTINUE TO PALETTE EDITOR
  // --------------------------------------------------

  const continueWithPalette = () => {
    if (selectedIndex === null) return

    const selectedPalette = alternatives[selectedIndex]

    const roleOptions = [
      'primary',
      'secondary',
      'accent',
      'supporting',
      'supporting',
    ]

    navigate('/create-palette', {
      state: {
        aiPalette: {
          paletteName: selectedPalette.paletteName,
          description: selectedPalette.description,

          colours: selectedPalette.colours.map(
            (colour, index) => ({
              colour_name: colour.colourName,
              hex: colour.hex,
              role_code: roleOptions[index],
            })
          ),
        },
      },
    })
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">

      {/* PAGE HEADING */}

      <div>
        <button
          type="button"
          onClick={() => navigate('/my-palettes')}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={17} />
          Back to My Palettes
        </button>

        <div className="rounded-3xl bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 px-7 py-7 md:px-9">

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Sparkles size={14} />
            AI POWERED CREATION
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            AI Palette Generation
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Describe your creative direction and let AI generate
            three unique colour palette alternatives for you.
          </p>

        </div>
      </div>

      {/* CREATIVE BRIEF */}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-800">
            <span className="text-rose-500">*</span> Creative Brief
          </label>

          <textarea
            value={brief}
            onChange={(event) => setBrief(event.target.value)}
            rows={5}
            maxLength={1000}
            placeholder="Describe your brand, industry, mood, preferred colours or intended use. For example: I need a warm and elegant colour palette for a luxury organic skincare brand..."
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {brief.length}/1000 characters
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={generatePalettes}
            disabled={loading || !brief.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Sparkles size={17} />
            )}

            {loading ? 'Generating...' : 'Generate Palettes'}
          </button>
        </div>

      </section>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="whitespace-pre-wrap rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* GENERATED ALTERNATIVES */}

      {alternatives.length > 0 && (
        <section className="space-y-5">

          <div className="flex flex-wrap items-center justify-between gap-2">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Generated Alternatives
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Choose the palette that best matches your creative direction.
              </p>
            </div>

            <span className="text-xs text-slate-500">
              {alternatives.length} alternatives
            </span>

          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {alternatives.map((palette, index) => {
              const selected = selectedIndex === index

              return (
                <article
                  key={index}
                  className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition ${selected
                      ? 'border-violet-500 ring-2 ring-violet-100'
                      : 'border-slate-200 hover:border-violet-200'
                    }`}
                >

                  {/* PALETTE INFORMATION */}

                  <div className="p-5">

                    <div className="flex items-center justify-between">

                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Alternative {index + 1}
                      </span>

                      {selected && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700">
                          <Check size={14} />
                          Selected
                        </span>
                      )}

                    </div>

                    <h3 className="mt-3 text-lg font-semibold text-slate-900">
                      {palette.paletteName}
                    </h3>

                    <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500">
                      {palette.description}
                    </p>

                  </div>

                  {/* COLOUR PREVIEW */}

                  <div className="flex h-20">
                    {palette.colours.map((colour, colourIndex) => (
                      <div
                        key={colourIndex}
                        className="flex-1"
                        style={{ backgroundColor: colour.hex }}
                        title={`${colour.colourName} · ${colour.hex}`}
                      />
                    ))}
                  </div>

                  {/* COLOUR DETAILS */}

                  <div className="min-h-[230px] flex-1 space-y-4 p-5">

                    {palette.colours.map((colour, colourIndex) => (
                      <div
                        key={colourIndex}
                        className="flex items-start gap-3"
                      >

                        <div
                          className="h-10 w-10 shrink-0 rounded-lg border border-slate-200"
                          style={{ backgroundColor: colour.hex }}
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-800">
                            {colour.colourName}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {colour.hex.toUpperCase()}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-slate-400">
                            {colour.explanation}
                          </p>
                        </div>

                      </div>
                    ))}

                  </div>

                  {/* SELECT BUTTON */}

                  <div className="mt-auto border-t border-slate-100 p-4">

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          selected ? null : index
                        )
                      }
                      className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${selected
                          ? 'border border-violet-200 bg-violet-50 text-violet-700'
                          : 'border border-slate-200 text-slate-700 hover:border-violet-400 hover:text-violet-700'
                        }`}
                    >
                      {selected ? 'Selected' : 'Select Palette'}
                    </button>

                  </div>

                </article>
              )
            })}

          </div>

          {/* CONTINUE */}

          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              onClick={generatePalettes}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Generate Again
            </button>

            <button
              type="button"
              onClick={continueWithPalette}
              disabled={selectedIndex === null}
              className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue to Palette Editor
            </button>

          </div>

        </section>
      )}

    </div>
  )
}
