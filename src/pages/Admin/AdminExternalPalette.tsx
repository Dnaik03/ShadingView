
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Globe, Plus, Trash2, Download, Palette } from 'lucide-react'
import { supabase } from '../../services/Supabase'

type ExternalColour = {
  colour_name: string
  hex: string
  role_code: string
}

type ExternalPalette = {
  paletteName: string
  description: string
  colours: ExternalColour[]
  sourceName: string
  sourceUrl: string
  licenseName: string
  attributionText: string
}

function AdminExternalPalette() {
  const navigate = useNavigate()

  const [mode, setMode] = useState<'lospec' | 'manual'>('lospec')
  const [lospecUrl, setLospecUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [palette, setPalette] = useState<ExternalPalette>({
    paletteName: '',
    description: '',
    colours: [],
    sourceName: 'Lospec',
    sourceUrl: '',
    licenseName: '',
    attributionText: '',
  })

  const updatePalette = (key: keyof ExternalPalette, value: string) => {
    setPalette((prev) => ({ ...prev, [key]: value }))
  }

  const importLospec = async () => {
    if (!lospecUrl.trim()) {
      setError('Please enter a Lospec palette URL.')
      return
    }

    setLoading(true)
    setError('')
    setPalette((prev) => ({
      ...prev,
      colours: [],
    }))

    const { data, error: functionError } = await supabase.functions.invoke(
      'import-lospec-palette',
      {
        body: { url: lospecUrl.trim() },
      }
    )

    if (functionError) {
      let message = functionError.message

      if ('context' in functionError) {
        const context = (functionError as { context?: Response }).context

        if (context) {
          try {
            const details = await context.clone().json()
            message = details.error || details.message || message
          } catch {
            // Keep the original error message.
          }
        }
      }

      setError(message)
      setLoading(false)
      return
    }

    if (!data?.palette) {
      setError('Unable to read palette details from Lospec.')
      setLoading(false)
      return
    }

    const imported = data.palette

    setPalette({
      paletteName: imported.paletteName || '',
      description: '',
      colours: imported.colours || [],
      sourceName: imported.sourceName || 'Lospec',
      sourceUrl: imported.sourceUrl || lospecUrl.trim(),
      licenseName: '',
      attributionText: imported.author
        ? `Palette by ${imported.author}, sourced from Lospec.`
        : 'Palette sourced from Lospec.',
    })

    setLoading(false)
  }

  const addColour = () => {
    if (palette.colours.length >= 5) return

    setPalette((prev) => ({
      ...prev,
      colours: [
        ...prev.colours,
        {
          colour_name: `Colour ${prev.colours.length + 1}`,
          hex: '#000000',
          role_code:
            prev.colours.length === 0
              ? 'primary'
              : prev.colours.length === 1
                ? 'secondary'
                : prev.colours.length === 2
                  ? 'accent'
                  : 'supporting',
        },
      ],
    }))
  }

  const updateColour = (
    index: number,
    key: keyof ExternalColour,
    value: string
  ) => {
    setPalette((prev) => ({
      ...prev,
      colours: prev.colours.map((colour, i) =>
        i === index ? { ...colour, [key]: value } : colour
      ),
    }))
  }

  const removeColour = (index: number) => {
    setPalette((prev) => ({
      ...prev,
      colours: prev.colours.filter((_, i) => i !== index),
    }))
  }

  const continueToEditor = () => {
    setError('')

    if (!palette.paletteName.trim()) {
      setError('Please enter a palette name.')
      return
    }

    if (!palette.description.trim()) {
      setError('Please enter a short palette description.')
      return
    }

    if (palette.colours.length < 2 || palette.colours.length > 5) {
      setError('A palette must contain between 2 and 5 colours.')
      return
    }

    const normalisedHex = palette.colours.map((colour) =>
      colour.hex.trim().toUpperCase()
    )

    if (normalisedHex.some((hex) => !/^#[0-9A-F]{6}$/.test(hex))) {
      setError('Please enter valid HEX values, such as #AABBCC.')
      return
    }

    if (new Set(normalisedHex).size !== normalisedHex.length) {
      setError('Each colour must have a unique HEX value.')
      return
    }

    if (!palette.sourceUrl.trim()) {
      setError('Please enter the original source URL.')
      return
    }

    if (!palette.licenseName.trim()) {
      setError('Please enter the palette licence.')
      return
    }

    if (!palette.attributionText.trim()) {
      setError('Please enter the attribution details.')
      return
    }

    navigate('/admin-manual-palette', {
      state: {
        externalPalette: {
          ...palette,
          sourceUrl: palette.sourceUrl.trim(),
          colours: palette.colours.map((colour) => ({
            ...colour,
            hex: colour.hex.trim().toUpperCase(),
          })),
        },
      },
    })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        onClick={() => navigate('/admin-discover')}
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={16} />
        Back to Discover
      </button>

      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          External Palette Sources
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Import palettes from Lospec or add an external palette manually.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          onClick={() => {
            setMode('lospec')
            setError('')
          }}
          className={`rounded-xl border p-5 text-left ${mode === 'lospec'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
        >
          <Globe className="mb-3 text-blue-700" size={22} />
          <p className="font-medium text-gray-900">Import from Lospec</p>
          <p className="mt-1 text-xs text-gray-500">
            Fetch a palette using its Lospec URL.
          </p>
        </button>

        <button
          onClick={() => {
            setMode('manual')
            setError('')
            setPalette((prev) => ({
              ...prev,
              sourceName: '',
              sourceUrl: '',
              colours: [],
            }))
          }}
          className={`rounded-xl border p-5 text-left ${mode === 'manual'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white hover:bg-gray-50'
            }`}
        >
          <Plus className="mb-3 text-blue-700" size={22} />
          <p className="font-medium text-gray-900">Manual External Entry</p>
          <p className="mt-1 text-xs text-gray-500">
            Enter palette details and colours yourself.
          </p>
        </button>
      </div>

      {mode === 'lospec' && (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold text-gray-900">Lospec Palette URL</h2>
          <p className="mt-1 text-sm text-gray-500">
            Paste a URL such as https://lospec.com/palette-list/greyt-bit
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={lospecUrl}
              onChange={(e) => setLospecUrl(e.target.value)}
              placeholder="Paste Lospec palette URL..."
              className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />

            <button
              onClick={importLospec}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Download size={16} />
              {loading ? 'Importing...' : 'Import Palette'}
            </button>
          </div>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-900">Palette Details</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review the imported details or enter your palette information.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Palette Name
            </label>
            <input
              value={palette.paletteName}
              onChange={(e) => updatePalette('paletteName', e.target.value)}
              placeholder="Enter palette name"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Source Name
            </label>
            <input
              value={palette.sourceName}
              onChange={(e) => updatePalette('sourceName', e.target.value)}
              placeholder="e.g. Lospec, Adobe Color"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Description
            </label>
            <textarea
              value={palette.description}
              onChange={(e) => updatePalette('description', e.target.value)}
              rows={3}
              placeholder="Describe the palette..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Source URL
            </label>
            <input
              value={palette.sourceUrl}
              onChange={(e) => updatePalette('sourceUrl', e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Licence
            </label>
            <input
              value={palette.licenseName}
              onChange={(e) => updatePalette('licenseName', e.target.value)}
              placeholder="e.g. CC0, CC BY 4.0"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Attribution
            </label>
            <input
              value={palette.attributionText}
              onChange={(e) => updatePalette('attributionText', e.target.value)}
              placeholder="Author and attribution details"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Base Colours</h2>
            <p className="mt-1 text-sm text-gray-500">
              Add between 2 and 5 colours.
            </p>
          </div>

          <button
            onClick={addColour}
            disabled={palette.colours.length >= 5}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
          >
            <Plus size={16} />
            Add Colour
          </button>
        </div>

        {palette.colours.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
            <Palette className="mx-auto text-gray-300" size={28} />
            <p className="mt-2 text-sm text-gray-500">
              Import a Lospec palette or add colours manually.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {palette.colours.map((colour, index) => (
              <div
                key={index}
                className="grid items-center gap-3 rounded-lg border border-gray-100 p-3 sm:grid-cols-[48px_1fr_150px_40px]"
              >
                <input
                  type="color"
                  value={/^#[0-9A-Fa-f]{6}$/.test(colour.hex) ? colour.hex : '#000000'}
                  onChange={(e) => updateColour(index, 'hex', e.target.value.toUpperCase())}
                  className="h-10 w-12 cursor-pointer rounded border-0 bg-transparent"
                />

                <input
                  value={colour.colour_name}
                  onChange={(e) => updateColour(index, 'colour_name', e.target.value)}
                  placeholder="Colour name"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                />

                <input
                  value={colour.hex}
                  onChange={(e) => updateColour(index, 'hex', e.target.value.toUpperCase())}
                  placeholder="#000000"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 font-mono text-sm outline-none focus:border-blue-500"
                />

                <button
                  onClick={() => removeColour(index)}
                  title="Remove colour"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <button
          onClick={() => navigate('/admin-discover')}
          className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          onClick={continueToEditor}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Continue to Palette Editor
        </button>
      </div>
    </div>
  )
}

export default AdminExternalPalette
