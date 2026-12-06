
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles, Loader2, Check } from 'lucide-react'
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

export default function AdminAIPalette() {
  const navigate = useNavigate()

  const [brief, setBrief] = useState('')
  const [alternatives, setAlternatives] = useState<PaletteAlternative[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
          body: { brief: brief.trim() },
        })

      if (functionError) {
        let message = functionError.message

        try {
          const details = await functionError.context.json()
          message = [
            details.error,
            details.status ? `HTTP ${details.status}` : '',
            details.details || '',
          ].filter(Boolean).join('\n')
        } catch {
          // Keep the original error message.
        }

        throw new Error(message)
      }

      if (
        !data?.alternatives ||
        !Array.isArray(data.alternatives) ||
        data.alternatives.length !== 3
      ) {
        throw new Error('The AI did not return three valid alternatives.')
      }

      setAlternatives(data.alternatives)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate palettes. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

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

    navigate('/admin-manual-palette', {
      state: {
        aiPalette: {
          paletteName: selectedPalette.paletteName,
          description: selectedPalette.description,
          colours: selectedPalette.colours.map((colour, index) => ({
            colour_name: colour.colourName,
            hex: colour.hex,
            role_code: roleOptions[index],
          })),
        },
      },
    })
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/admin-discover')}
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to Discover Management
        </button>

        <h1 className="text-2xl font-semibold text-gray-900">
          AI Palette Generation
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Describe your creative direction and generate three palette alternatives.
        </p>
      </div>

      {/* Creative Brief */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-800">
            <span className="text-red-500">*</span> Creative Brief
          </label>

          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Describe the brand, industry, mood, preferred colours or intended use..."
            className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {brief.length}/1000 characters
          </p>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={generatePalettes}
            disabled={loading || !brief.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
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

      {error && (
        <div className="whitespace-pre-wrap rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Generated Alternatives */}
      {alternatives.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Generated Alternatives
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Select one palette to continue editing.
              </p>
            </div>

            <span className="text-xs text-gray-500">
              {alternatives.length} alternatives
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {alternatives.map((palette, index) => {
              const selected = selectedIndex === index

              return (
                <div
                  key={index}
                  className={`flex h-full flex-col overflow-hidden rounded-xl border bg-white transition ${selected
                      ? 'border-blue-600 ring-2 ring-blue-100'
                      : 'border-gray-200'
                    }`}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Alternative {index + 1}
                      </span>

                      {selected && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700">
                          <Check size={14} />
                          Selected
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-semibold text-gray-900">
                      {palette.paletteName}
                    </h3>

                    <p className="mt-1 min-h-10 text-sm text-gray-500">
                      {palette.description}
                    </p>
                  </div>

                  {/* Colour Preview */}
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

                  {/* Colour Details */}
                  <div className="min-h-[240px] space-y-3 p-4">
                    {palette.colours.map((colour, colourIndex) => (
                      <div
                        key={colourIndex}
                        className="flex items-center gap-3"
                      >
                        <div
                          className="h-9 w-9 shrink-0 rounded-md border border-gray-200"
                          style={{ backgroundColor: colour.hex }}
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-800">
                            {colour.colourName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {colour.hex.toUpperCase()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto border-t border-gray-100 p-4">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(selected ? null : index)
                      }
                      className={`w-full rounded-lg px-4 py-2.5 text-sm font-medium ${selected
                          ? 'border border-blue-200 bg-blue-50 text-blue-700'
                          : 'border border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-700'
                        }`}
                    >
                      {selected ? 'Selected' : 'Select Palette'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={continueWithPalette}
              disabled={selectedIndex === null}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue to Palette Editor
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
