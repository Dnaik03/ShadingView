
import { useEffect, useMemo, useState } from 'react'
import { converter, formatHex } from 'culori'
import {
  Sparkles,
  Pencil,
  Save,
  X,
  RotateCcw,
  Plus,
  Palette,
} from 'lucide-react'
import { supabase } from '../../services/Supabase'

type ShadeType = 'L' | 'D'

type Shade = {
  id: string
  shade_type: ShadeType
  level: number
  shade_name: string | null
  hex: string
}

type ShadeDraft = {
  shade_name: string
  hex: string
}

type ShadeCardData = {
  id: string
  algorithm_version: string | null
  generated_at: string | null
  is_customized: boolean
}

type Props = {
  baseColourId?: string
  baseHex: string
  colourName: string
}

const VALID_HEX = /^#[0-9A-Fa-f]{6}$/
const toOKLCH = converter('oklch')

const DEFAULT_SHADES = 4
const MAX_SHADES = 5

function generateSingleShade(
  baseHex: string,
  shadeType: ShadeType,
  level: number
) {
  if (!VALID_HEX.test(baseHex) || level < 1 || level > 6) {
    throw new Error('Invalid shade details.')
  }

  const base = toOKLCH(baseHex)

  if (!base) {
    throw new Error('Unable to convert this base colour.')
  }

  const progress = level * 0.18

  const hex = formatHex({
    mode: 'oklch',
    l:
      shadeType === 'L'
        ? base.l + (0.98 - base.l) * progress
        : base.l + (0.08 - base.l) * progress,
    c: (base.c ?? 0) * (1 - progress * 0.35),
    h: base.h ?? 0,
  }).toUpperCase()

  return {
    shade_type: shadeType,
    level,
    shade_name: `${shadeType}${level}`,
    hex,
  }
}

function generateShades(baseHex: string) {
  if (!VALID_HEX.test(baseHex)) {
    throw new Error('Enter a valid HEX colour.')
  }

  const shades = []

  for (let level = 1; level <= DEFAULT_SHADES; level++) {
    shades.push(generateSingleShade(baseHex, 'L', level))
    shades.push(generateSingleShade(baseHex, 'D', level))
  }

  const lightHexes = shades
    .filter((shade) => shade.shade_type === 'L')
    .map((shade) => shade.hex)

  const darkHexes = shades
    .filter((shade) => shade.shade_type === 'D')
    .map((shade) => shade.hex)

  if (
    shades.some((shade) => shade.hex === baseHex.toUpperCase()) ||
    new Set(lightHexes).size !== DEFAULT_SHADES ||
    new Set(darkHexes).size !== DEFAULT_SHADES
  ) {
    throw new Error(
      'This base colour is too close to an extreme to generate eight distinct shades. Try a different base colour.'
    )
  }

  return shades
}

export default function AdminShadeCard({
  baseColourId,
  baseHex,
  colourName,
}: Props) {
  const [card, setCard] = useState<ShadeCardData | null>(null)
  const [shades, setShades] = useState<Shade[]>([])
  const [drafts, setDrafts] = useState<Record<string, ShadeDraft>>({})
  const [selectedShadeId, setSelectedShadeId] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const lightShades = useMemo(
    () =>
      shades
        .filter((shade) => shade.shade_type === 'L')
        .sort((a, b) => b.level - a.level),
    [shades]
  )

  const darkShades = useMemo(
    () =>
      shades
        .filter((shade) => shade.shade_type === 'D')
        .sort((a, b) => a.level - b.level),
    [shades]
  )

  const selectedShade = shades.find(
    (shade) => shade.id === selectedShadeId
  )

  const selectedDraft = selectedShade
    ? drafts[selectedShade.id] ?? {
      shade_name:
        selectedShade.shade_name ??
        `${selectedShade.shade_type}${selectedShade.level}`,
      hex: selectedShade.hex,
    }
    : null

  const fetchShadeCard = async () => {
    if (!baseColourId) return

    setLoading(true)
    setError('')

    const { data: shadeCard, error: cardError } = await supabase
      .from('curated_shade_cards')
      .select('id, algorithm_version, generated_at, is_customized')
      .eq('curated_base_colour_id', baseColourId)
      .maybeSingle()

    if (cardError) {
      setError(cardError.message)
      setLoading(false)
      return
    }

    if (!shadeCard) {
      setCard(null)
      setShades([])
      setLoading(false)
      return
    }

    const { data: shadeRows, error: shadesError } = await supabase
      .from('curated_shade_colours')
      .select('id, shade_type, level, shade_name, hex')
      .eq('curated_shade_card_id', shadeCard.id)
      .order('level')

    if (shadesError) {
      setError(shadesError.message)
    } else {
      setCard(shadeCard as ShadeCardData)
      setShades((shadeRows ?? []) as Shade[])
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchShadeCard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseColourId])

  const createShadeCard = async () => {
    if (!baseColourId) {
      throw new Error('Save the palette before generating its Shade Card.')
    }

    const generated = generateShades(baseHex)

    const { data: newCard, error: cardError } = await supabase
      .from('curated_shade_cards')
      .insert({
        curated_base_colour_id: baseColourId,
        algorithm_version: 'oklch-v1',
        generated_at: new Date().toISOString(),
        is_customized: false,
      })
      .select('id')
      .single()

    if (cardError) throw cardError

    const shadeRows = generated.map((shade) => ({
      curated_shade_card_id: newCard.id,
      ...shade,
    }))

    const { error: shadeError } = await supabase
      .from('curated_shade_colours')
      .insert(shadeRows)

    if (shadeError) {
      await supabase
        .from('curated_shade_cards')
        .delete()
        .eq('id', newCard.id)

      throw shadeError
    }

    await fetchShadeCard()
    setMessage('Shade Card generated successfully.')
  }

  const generateCard = async () => {
    setBusy(true)
    setError('')
    setMessage('')

    try {
      if (card) {
        const confirmed = window.confirm(
          'This will replace all current shade values and customisations. Continue?'
        )

        if (!confirmed) return

        await resetCard()
      } else {
        await createShadeCard()
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate Shade Card.'
      )
    } finally {
      setBusy(false)
    }
  }

  const updateShadeDraft = (
    shade: Shade,
    field: 'shade_name' | 'hex',
    value: string
  ) => {
    setDrafts((current) => ({
      ...current,
      [shade.id]: {
        shade_name:
          current[shade.id]?.shade_name ??
          shade.shade_name ??
          `${shade.shade_type}${shade.level}`,
        hex: current[shade.id]?.hex ?? shade.hex,
        [field]: value,
      },
    }))
  }

  const saveShadeChanges = async () => {
    if (!card) return

    setError('')
    setMessage('')

    for (const shade of shades) {
      const draft = drafts[shade.id]
      if (!draft) continue

      if (!draft.shade_name.trim()) {
        setError('Every shade needs a name.')
        return
      }

      if (!VALID_HEX.test(draft.hex)) {
        setError(`Enter a valid HEX code for ${draft.shade_name}.`)
        return
      }

      if (draft.hex.toUpperCase() === baseHex.toUpperCase()) {
        setError('A shade cannot have the same HEX as its base colour.')
        return
      }

      const oppositeType = shade.shade_type === 'L' ? 'D' : 'L'
      const duplicateOpposite = shades.some(
        (other) =>
          other.shade_type === oppositeType &&
          other.hex.toUpperCase() === draft.hex.toUpperCase()
      )

      if (duplicateOpposite) {
        setError('A lighter shade cannot have the same HEX as a darker shade.')
        return
      }
    }

    setBusy(true)

    try {
      for (const [shadeId, draft] of Object.entries(drafts)) {
        const { error: updateError } = await supabase
          .from('curated_shade_colours')
          .update({
            shade_name: draft.shade_name.trim(),
            hex: draft.hex.toUpperCase(),
          })
          .eq('id', shadeId)

        if (updateError) throw updateError
      }

      const { error: cardError } = await supabase
        .from('curated_shade_cards')
        .update({ is_customized: true })
        .eq('id', card.id)

      if (cardError) throw cardError

      setEditMode(false)
      setDrafts({})
      setSelectedShadeId('')
      await fetchShadeCard()
      setMessage('Shade changes saved successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save shade changes.'
      )
    } finally {
      setBusy(false)
    }
  }

  const resetCard = async () => {
    if (!card) return

    const generated = generateShades(baseHex)

    for (const shade of generated) {
      const existing = shades.find(
        (item) =>
          item.shade_type === shade.shade_type &&
          item.level === shade.level
      )

      if (existing) {
        const { error: updateError } = await supabase
          .from('curated_shade_colours')
          .update({
            shade_name: shade.shade_name,
            hex: shade.hex,
          })
          .eq('id', existing.id)

        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase
          .from('curated_shade_colours')
          .insert({
            curated_shade_card_id: card.id,
            ...shade,
          })

        if (insertError) throw insertError
      }
    }

    const extraShades = shades.filter(
      (shade) => shade.level > DEFAULT_SHADES
    )

    for (const shade of extraShades) {
      const { error: deleteError } = await supabase
        .from('curated_shade_colours')
        .delete()
        .eq('id', shade.id)

      if (deleteError) throw deleteError
    }

    const { error: cardError } = await supabase
      .from('curated_shade_cards')
      .update({
        algorithm_version: 'oklch-v1',
        generated_at: new Date().toISOString(),
        is_customized: false,
      })
      .eq('id', card.id)

    if (cardError) throw cardError

    setDrafts({})
    setSelectedShadeId('')
    setEditMode(false)
    await fetchShadeCard()
    setMessage('Shade Card reset to its generated values.')
  }

  const addShade = async (shadeType: ShadeType) => {
    if (!card) return

    const existing = shades.filter(
      (shade) => shade.shade_type === shadeType
    )

    if (existing.length >= MAX_SHADES) {
      setError(`Maximum ${MAX_SHADES} ${shadeType === 'L' ? 'lighter' : 'darker'} shades allowed.`)
      return
    }

    const usedLevels = new Set(existing.map((shade) => shade.level))
    const nextLevel = [1, 2, 3, 4, 5, 6].find(
      (level) => !usedLevels.has(level)
    )

    if (!nextLevel) {
      setError('No additional shade levels are available.')
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const generated = generateSingleShade(
        baseHex,
        shadeType,
        nextLevel
      )

      const oppositeType = shadeType === 'L' ? 'D' : 'L'

      if (
        generated.hex === baseHex.toUpperCase() ||
        shades.some(
          (shade) =>
            shade.shade_type === oppositeType &&
            shade.hex.toUpperCase() === generated.hex
        )
      ) {
        throw new Error('This shade duplicates the base colour or an opposite-side shade.')
      }

      const { error: insertError } = await supabase
        .from('curated_shade_colours')
        .insert({
          curated_shade_card_id: card.id,
          ...generated,
        })

      if (insertError) throw insertError

      const { error: cardError } = await supabase
        .from('curated_shade_cards')
        .update({ is_customized: true })
        .eq('id', card.id)

      if (cardError) throw cardError

      await fetchShadeCard()
      setMessage(`${generated.shade_name} added successfully.`)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to add shade.'
      )
    } finally {
      setBusy(false)
    }
  }

  const removeShade = async (shade: Shade) => {
    if (!card) return

    if (shade.level === 1) {
      setError('L1 and D1 are mandatory and cannot be removed.')
      return
    }

    if (!window.confirm(`Remove ${shade.shade_name ?? `${shade.shade_type}${shade.level}`}?`)) {
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const { error: deleteError } = await supabase
        .from('curated_shade_colours')
        .delete()
        .eq('id', shade.id)

      if (deleteError) throw deleteError

      const { error: cardError } = await supabase
        .from('curated_shade_cards')
        .update({ is_customized: true })
        .eq('id', card.id)

      if (cardError) throw cardError

      setDrafts((current) => {
        const updated = { ...current }
        delete updated[shade.id]
        return updated
      })

      if (selectedShadeId === shade.id) setSelectedShadeId('')

      await fetchShadeCard()
      setMessage('Shade removed successfully.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to remove shade.'
      )
    } finally {
      setBusy(false)
    }
  }

  if (!baseColourId) {
    return (
      <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-500">
        Save the palette first to generate and edit this colour's Shade Card.
      </div>
    )
  }

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
            <Palette size={16} />
            Shade Card
          </h4>
          <p className="mt-1 text-xs text-gray-500">
            {colourName} · {baseHex.toUpperCase()}
          </p>
        </div>

        {card && (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-medium ${card.is_customized
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
              }`}
          >
            {card.is_customized ? 'Customized' : 'Generated'}
          </span>
        )}
      </div>

      {message && (
        <p className="mt-3 rounded-lg bg-green-50 p-2.5 text-xs text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-center text-xs text-gray-500">
          Loading Shade Card...
        </p>
      ) : !card ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-300 bg-white p-5 text-center">
          <Sparkles size={22} className="mx-auto text-indigo-500" />
          <p className="mt-2 text-sm font-medium text-gray-800">
            No Shade Card generated
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Generate four lighter and four darker shades.
          </p>
          <button
            type="button"
            onClick={generateCard}
            disabled={busy}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Sparkles size={14} />
            {busy ? 'Generating...' : 'Generate Shade Card'}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-gray-500">
              Lighter: {lightShades.length}/{MAX_SHADES} · Darker: {darkShades.length}/{MAX_SHADES}
            </p>

            <div className="flex flex-wrap gap-2">
              {editMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditMode(false)
                      setDrafts({})
                      setSelectedShadeId('')
                    }}
                    disabled={busy}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={resetCard}
                    disabled={busy}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-600 disabled:opacity-50"
                  >
                    <RotateCcw size={13} />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={saveShadeChanges}
                    disabled={busy}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs text-white disabled:opacity-50"
                  >
                    <Save size={13} />
                    {busy ? 'Saving...' : 'Save'}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditMode(true)
                      setDrafts({})
                      setSelectedShadeId('')
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    <Pencil size={13} />
                    Edit Shades
                  </button>
                  <button
                    type="button"
                    onClick={generateCard}
                    disabled={busy}
                    title="Regenerate all shades"
                    className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Sparkles size={13} />
                    Regenerate
                  </button>
                </>
              )}
            </div>
          </div>

          {editMode && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addShade('L')}
                disabled={busy || lightShades.length >= MAX_SHADES}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 disabled:opacity-40"
              >
                <Plus size={12} className="mr-1 inline" /> Add Lighter
              </button>
              <button
                type="button"
                onClick={() => addShade('D')}
                disabled={busy || darkShades.length >= MAX_SHADES}
                className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 disabled:opacity-40"
              >
                <Plus size={12} className="mr-1 inline" /> Add Darker
              </button>
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
            {[...lightShades, null, ...darkShades].map((shade) => {
              if (!shade) {
                return (
                  <div key="base" className="min-w-0 text-center">
                    <div
                      className="h-14 rounded-lg border border-black/5"
                      style={{ backgroundColor: baseHex }}
                    />
                    <p className="mt-1 text-xs font-semibold text-gray-700">
                      BASE
                    </p>
                  </div>
                )
              }

              const draft = drafts[shade.id]
              const shadeName =
                draft?.shade_name ??
                shade.shade_name ??
                `${shade.shade_type}${shade.level}`
              const shadeHex = draft?.hex ?? shade.hex
              const selected = selectedShadeId === shade.id

              return (
                <div key={shade.id} className="relative min-w-0 text-center">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedShadeId(selected ? '' : shade.id)
                    }
                    className={`w-full rounded-lg ${selected ? 'ring-2 ring-indigo-400 ring-offset-2' : ''
                      }`}
                  >
                    <div
                      className="h-14 rounded-lg border border-black/5"
                      style={{ backgroundColor: shadeHex }}
                      title={shadeHex}
                    />
                    <p className="mt-1 truncate text-xs font-medium text-gray-700">
                      {shadeName}
                    </p>
                  </button>

                  {editMode && shade.level !== 1 && (
                    <button
                      type="button"
                      onClick={() => removeShade(shade)}
                      disabled={busy}
                      title={`Remove ${shadeName}`}
                      className="absolute -right-1 -top-1 rounded-full border border-gray-200 bg-white p-1 text-gray-500 shadow-sm hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                    >
                      <X size={11} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          {editMode && selectedShade && selectedDraft && (
            <div className="mt-4 grid gap-3 rounded-lg border border-gray-200 bg-white p-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  Shade Name
                </label>
                <input
                  value={selectedDraft.shade_name}
                  onChange={(event) =>
                    updateShadeDraft(
                      selectedShade,
                      'shade_name',
                      event.target.value
                    )
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-gray-600">
                  Shade HEX
                </label>
                <div className="flex gap-2">
                  <input
                    value={selectedDraft.hex}
                    onChange={(event) =>
                      updateShadeDraft(
                        selectedShade,
                        'hex',
                        event.target.value.toUpperCase()
                      )
                    }
                    maxLength={7}
                    className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-400"
                  />
                  <input
                    type="color"
                    value={
                      VALID_HEX.test(selectedDraft.hex)
                        ? selectedDraft.hex
                        : '#64748B'
                    }
                    onChange={(event) =>
                      updateShadeDraft(
                        selectedShade,
                        'hex',
                        event.target.value.toUpperCase()
                      )
                    }
                    className="h-10 w-12 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
