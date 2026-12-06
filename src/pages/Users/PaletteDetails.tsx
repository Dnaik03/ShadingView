import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Palette,
  Sparkles,
  RotateCcw,
  Pencil,
  Save,
  X,
  Eye,
  Check,
  Plus,
  Trash2,
  Info,
} from 'lucide-react'
import { converter, formatHex } from 'culori'
import { supabase } from '../../services/Supabase'

type Role = 'primary' | 'secondary' | 'accent' | 'supporting' | ''

type ShadeColour = {
  id: string
  shade_type: 'L' | 'D'
  level: number
  shade_name: string | null
  hex: string
  usage_role: string | null
}

type ShadeCard = {
  id: string
  algorithm_version: string | null
  generated_at: string | null
  is_customized: boolean
  shade_colours: ShadeColour[]
}

type BaseColour = {
  id: string
  colour_name: string
  hex: string
  role: Role
  shade_cards: ShadeCard | ShadeCard[] | null
}

type PaletteData = {
  id: string
  palette_name: string
  brand_palette_purpose: string | null
  brand_palette_description: string | null
  created_at: string
  updated_at: string
  base_colours: BaseColour[]
}

type ShadeDraft = {
  shade_name: string
  hex: string
  usage_role: string
}

type BaseDraft = {
  colour_name: string
  hex: string
  role: Role
}

const VALID_HEX = /^#[0-9A-Fa-f]{6}$/
const MAX_SHADES = 5
const DEFAULT_SHADES = 4
const toOKLCH = converter('oklch')

const ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'supporting', label: 'Supporting' },
]

function getRGB(hex: string) {
  if (!VALID_HEX.test(hex)) return null

  const value = hex.replace('#', '')
  const number = parseInt(value, 16)

  return {
    r: (number >> 16) & 255,
    g: (number >> 8) & 255,
    b: number & 255,
  }
}

function getCMYK(hex: string) {
  const rgb = getRGB(hex)
  if (!rgb) return null

  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const k = 1 - Math.max(r, g, b)

  if (k === 1) {
    return { c: 0, m: 0, y: 0, k: 100 }
  }

  return {
    c: Math.round(((1 - r - k) / (1 - k)) * 100),
    m: Math.round(((1 - g - k) / (1 - k)) * 100),
    y: Math.round(((1 - b - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  }
}

function generateSingleShade(
  baseHex: string,
  shadeType: 'L' | 'D',
  level: number
) {
  if (!VALID_HEX.test(baseHex) || level < 1 || level > MAX_SHADES) {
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

function getShadeCard(colour: BaseColour): ShadeCard | null {
  return Array.isArray(colour.shade_cards)
    ? colour.shade_cards[0] ?? null
    : colour.shade_cards
}

function getRoleLabel(role: Role) {
  return ROLE_OPTIONS.find((item) => item.value === role)?.label ?? 'No role assigned'
}

function getBaseDraft(colour: BaseColour): BaseDraft {
  return {
    colour_name: colour.colour_name,
    hex: colour.hex,
    role: colour.role,
  }
}

function StatusMessage({
  type,
  children,
}: {
  type: 'success' | 'error' | 'info'
  children: React.ReactNode
}) {
  const styles = {
    success: 'border-green-200 bg-green-50 text-green-700',
    error: 'border-red-200 bg-red-50 text-red-700',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  }

  return (
    <div className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${styles[type]}`}>
      {type === 'success' ? (
        <Check size={17} className="mt-0.5 shrink-0" />
      ) : (
        <Info size={17} className="mt-0.5 shrink-0" />
      )}
      <div>{children}</div>
    </div>
  )
}

function ColourValue({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1.5 break-all font-mono text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  )
}

function getShadeUsageRole(hex: string): string {
  if (!VALID_HEX.test(hex)) return 'Unclassified'

  const colour = toOKLCH(hex)
  if (!colour) return 'Unclassified'

  const lightness = colour.l ?? 0

  if (lightness >= 0.85) return 'Background'
  if (lightness >= 0.70) return 'Surface / Background'
  if (lightness >= 0.50) return 'Element / Icon'
  if (lightness >= 0.35) return 'Button / Element'

  return 'Text / Icon'
}

function PaletteDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [palette, setPalette] = useState<PaletteData | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [selectedColourId, setSelectedColourId] = useState('')
  const [selectedShadeId, setSelectedShadeId] = useState('')

  const [editMode, setEditMode] = useState(false)
  const [shadeEditMode, setShadeEditMode] = useState(false)

  const [paletteName, setPaletteName] = useState('')
  const [purpose, setPurpose] = useState('')
  const [description, setDescription] = useState('')

  const [baseDrafts, setBaseDrafts] = useState<Record<string, BaseDraft>>({})
  const [shadeDrafts, setShadeDrafts] = useState<Record<string, ShadeDraft>>({})

  const selectedColour = useMemo(
    () =>
      palette?.base_colours.find(
        (colour) => colour.id === selectedColourId
      ) ?? palette?.base_colours[0] ?? null,
    [palette, selectedColourId]
  )

  const selectedShadeCard = selectedColour
    ? getShadeCard(selectedColour)
    : null

  const selectedBase = selectedColour
    ? editMode
      ? baseDrafts[selectedColour.id] ?? getBaseDraft(selectedColour)
      : getBaseDraft(selectedColour)
    : null

  const lightShades =
    selectedShadeCard?.shade_colours
      .filter((shade) => shade.shade_type === 'L')
      .sort((a, b) => b.level - a.level) ?? []

  const darkShades =
    selectedShadeCard?.shade_colours
      .filter((shade) => shade.shade_type === 'D')
      .sort((a, b) => a.level - b.level) ?? []

  const orderedShades = [...lightShades, null, ...darkShades]

  const selectedShade = selectedShadeId
    ? selectedShadeCard?.shade_colours.find(
      (shade) => shade.id === selectedShadeId
    ) ?? null
    : null

  const selectedDisplay = selectedShade
    ? {
      name:
        shadeDrafts[selectedShade.id]?.shade_name ??
        selectedShade.shade_name ??
        `${selectedShade.shade_type}${selectedShade.level}`,
      hex: shadeDrafts[selectedShade.id]?.hex ?? selectedShade.hex,
    }
    : selectedBase
      ? {
        name: selectedBase.colour_name,
        hex: selectedBase.hex,
      }
      : null

  const generatedCount =
    palette?.base_colours.filter((colour) => getShadeCard(colour)).length ?? 0

  const missingCount =
    (palette?.base_colours.length ?? 0) - generatedCount

  const allCardsGenerated =
    !!palette &&
    palette.base_colours.length > 0 &&
    missingCount === 0

  const allShadeCardIds =
    palette?.base_colours
      .map((colour) => getShadeCard(colour)?.id)
      .filter((cardId): cardId is string => Boolean(cardId)) ?? []

  const selectedRGB = selectedDisplay ? getRGB(selectedDisplay.hex) : null
  const selectedCMYK = selectedDisplay ? getCMYK(selectedDisplay.hex) : null

  async function fetchPalette() {
    if (!id) {
      setError('Palette not found.')
      setLoading(false)
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Please sign in to view this palette.')
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('brand_palettes')
      .select(`
        id,
        palette_name,
        brand_palette_purpose,
        brand_palette_description,
        created_at,
        updated_at,
        base_colours (
          id,
          colour_name,
          hex,
          shade_cards (
            id,
            algorithm_version,
            generated_at,
            is_customized,
            shade_colours (
              id,
              shade_type,
              level,
              shade_name,
              hex,
              usage_role
            )
          ),
          base_colour_role_assignments (
            role_code
          )
        )
      `)
      .eq('id', id)
      .eq('owner_user_id', user.id)
      .single()

    if (fetchError || !data) {
      console.error('Palette fetch failed:', fetchError)
      setError('Unable to find this palette.')
      setLoading(false)
      return
    }

    const formatted = {
      ...data,
      base_colours: (data.base_colours ?? []).map((colour: any) => ({
        ...colour,
        role: colour.base_colour_role_assignments?.[0]?.role_code ?? '',
      })),
    } as PaletteData

    setPalette(formatted)
    setPaletteName(formatted.palette_name)
    setPurpose(formatted.brand_palette_purpose ?? '')
    setDescription(formatted.brand_palette_description ?? '')

    setBaseDrafts(
      Object.fromEntries(
        formatted.base_colours.map((colour) => [
          colour.id,
          getBaseDraft(colour),
        ])
      )
    )

    setSelectedColourId((current) =>
      current && formatted.base_colours.some((colour) => colour.id === current)
        ? current
        : formatted.base_colours[0]?.id ?? ''
    )

    setLoading(false)
  }

  useEffect(() => {
    fetchPalette()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function reloadPalette() {
    await fetchPalette()
  }

  function updateBaseDraft(
    colourId: string,
    field: keyof BaseDraft,
    value: string
  ) {
    setBaseDrafts((current) => ({
      ...current,
      [colourId]: {
        ...current[colourId],
        [field]: value,
      },
    }))
  }

  function updateShadeDraft(
    shade: ShadeColour,
    field: keyof ShadeDraft,
    value: string
  ) {
    setShadeDrafts((current) => ({
      ...current,
      [shade.id]: {
        shade_name:
          current[shade.id]?.shade_name ??
          shade.shade_name ??
          `${shade.shade_type}${shade.level}`,

        hex: current[shade.id]?.hex ?? shade.hex,

        usage_role:
          current[shade.id]?.usage_role ??
          shade.usage_role ??
          getShadeUsageRole(shade.hex),

        [field]: value,
      },
    }))
  }

  function startEditing() {
    if (!palette) return

    setPaletteName(palette.palette_name)
    setPurpose(palette.brand_palette_purpose ?? '')
    setDescription(palette.brand_palette_description ?? '')

    setBaseDrafts(
      Object.fromEntries(
        palette.base_colours.map((colour) => [
          colour.id,
          getBaseDraft(colour),
        ])
      )
    )

    setError('')
    setMessage('')
    setEditMode(true)
  }

  function cancelEditing() {
    if (!palette) return

    setPaletteName(palette.palette_name)
    setPurpose(palette.brand_palette_purpose ?? '')
    setDescription(palette.brand_palette_description ?? '')

    setBaseDrafts(
      Object.fromEntries(
        palette.base_colours.map((colour) => [
          colour.id,
          getBaseDraft(colour),
        ])
      )
    )

    setEditMode(false)
    setError('')
    setMessage('')
  }

  async function saveChanges() {
    if (!palette) return

    setError('')
    setMessage('')

    if (!paletteName.trim()) {
      setError('Please enter a palette name.')
      return
    }

    if (paletteName.trim().length > 50) {
      setError('Palette name cannot exceed 50 characters.')
      return
    }

    if (purpose.trim().length > 150) {
      setError('Purpose cannot exceed 150 characters.')
      return
    }

    if (description.trim().length > 300) {
      setError('Description cannot exceed 300 characters.')
      return
    }

    for (const colour of palette.base_colours) {
      const draft = baseDrafts[colour.id]

      if (!draft?.colour_name.trim()) {
        setError('Every base colour needs a name.')
        return
      }

      if (!draft.role) {
        setError(`Please assign a role to ${draft.colour_name}.`)
        return
      }

      if (!VALID_HEX.test(draft.hex)) {
        setError(`Select a valid colour for ${draft.colour_name}.`)
        return
      }
    }

    const hexValues = palette.base_colours.map(
      (colour) => baseDrafts[colour.id].hex.toUpperCase()
    )

    if (new Set(hexValues).size !== hexValues.length) {
      setError('Duplicate base colour HEX values are not allowed.')
      return
    }

    const baseHexChanged = palette.base_colours.some(
      (colour) =>
        baseDrafts[colour.id].hex.toUpperCase() !==
        colour.hex.toUpperCase()
    )

    const hasExistingShades = palette.base_colours.some(
      (colour) => getShadeCard(colour)
    )

    const regenerateChangedBaseShades =
      baseHexChanged &&
      hasExistingShades &&
      window.confirm(
        'One or more base colours have changed. Press OK to regenerate their existing shade cards. Press Cancel to keep the current shade values.'
      )

    setBusy(true)

    try {
      const { error: paletteError } = await supabase
        .from('brand_palettes')
        .update({
          palette_name: paletteName.trim(),
          brand_palette_purpose: purpose.trim() || null,
          brand_palette_description: description.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', palette.id)

      if (paletteError) throw paletteError

      for (const colour of palette.base_colours) {
        const draft = baseDrafts[colour.id]

        const { error: colourError } = await supabase
          .from('base_colours')
          .update({
            colour_name: draft.colour_name.trim(),
            hex: draft.hex.toUpperCase(),
          })
          .eq('id', colour.id)

        if (colourError) throw colourError

        const { error: deleteRoleError } = await supabase
          .from('base_colour_role_assignments')
          .delete()
          .eq('base_colour_id', colour.id)

        if (deleteRoleError) throw deleteRoleError

        const { error: roleError } = await supabase
          .from('base_colour_role_assignments')
          .insert({
            base_colour_id: colour.id,
            role_code: draft.role,
          })

        if (roleError) throw roleError
      }

      if (regenerateChangedBaseShades) {
        for (const colour of palette.base_colours) {
          const oldHex = colour.hex.toUpperCase()
          const newHex = baseDrafts[colour.id].hex.toUpperCase()

          if (oldHex === newHex) continue

          const card = getShadeCard(colour)
          if (card) await writeGeneratedShades(card, newHex)
        }
      }

      setEditMode(false)
      await reloadPalette()
      setMessage('Your palette has been updated successfully.')
    } catch (err) {
      console.error('Palette update failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your changes.'
      )
    } finally {
      setBusy(false)
    }
  }

  function startShadeEditing() {
    if (!selectedShadeCard) return

    setShadeDrafts({})
    setSelectedShadeId('')
    setShadeEditMode(true)
    setError('')
    setMessage('')
  }

  function cancelShadeEditing() {
    setShadeDrafts({})
    setSelectedShadeId('')
    setShadeEditMode(false)
    setError('')
    setMessage('')
  }

  async function saveShadeChanges() {
    if (!selectedShadeCard || !selectedColour) return

    setError('')
    setMessage('')

    for (const shade of selectedShadeCard.shade_colours) {
      const draft = shadeDrafts[shade.id]
      if (!draft) continue

      if (!draft.usage_role.trim()) {
        setError('Every shade needs a usage role.')
        return
      }

      if (!VALID_HEX.test(draft.hex)) {
        setError(`Enter a valid HEX code for ${draft.shade_name}.`)
        return
      }

      const normalizedHex = draft.hex.toUpperCase()

      if (normalizedHex === selectedColour.hex.toUpperCase()) {
        setError('A shade cannot have the same HEX as its base colour.')
        return
      }

      const oppositeType = shade.shade_type === 'L' ? 'D' : 'L'

      const oppositeMatch = selectedShadeCard.shade_colours.some(
        (other) =>
          other.shade_type === oppositeType &&
          other.hex.toUpperCase() === normalizedHex
      )

      if (oppositeMatch) {
        setError(
          'A lighter shade cannot have the same HEX as a darker shade, and vice versa.'
        )
        return
      }
    }

    setBusy(true)

    try {
      for (const [shadeId, draft] of Object.entries(shadeDrafts)) {
        const { error: shadeError } = await supabase
          .from('shade_colours')
          .update({
            shade_name: draft.shade_name.trim(),
            hex: draft.hex.toUpperCase(),
            usage_role: draft.usage_role.trim(),
          })
          .eq('id', shadeId)

        if (shadeError) throw shadeError
      }

      const { error: cardError } = await supabase
        .from('shade_cards')
        .update({ is_customized: true })
        .eq('id', selectedShadeCard.id)

      if (cardError) throw cardError

      setShadeEditMode(false)
      setShadeDrafts({})
      setSelectedShadeId('')

      await reloadPalette()
      setMessage('Shade changes saved successfully.')
    } catch (err) {
      console.error('Shade update failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save shade changes.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function writeGeneratedShades(
    card: ShadeCard,
    baseHex: string
  ) {
    const generated = generateShades(baseHex)

    for (const shade of generated) {
      const existing = card.shade_colours.find(
        (item) =>
          item.shade_type === shade.shade_type &&
          item.level === shade.level
      )

      if (existing) {
        const { error: updateError } = await supabase
          .from('shade_colours')
          .update({
            shade_name: shade.shade_name,
            hex: shade.hex,
          })
          .eq('id', existing.id)

        if (updateError) throw updateError
      } else {
        const { error: insertError } = await supabase
          .from('shade_colours')
          .insert({
            shade_card_id: card.id,
            shade_type: shade.shade_type,
            level: shade.level,
            shade_name: shade.shade_name,
            hex: shade.hex,
          })

        if (insertError) throw insertError
      }
    }

    const extraShades = card.shade_colours.filter(
      (shade) => shade.level > DEFAULT_SHADES
    )

    for (const shade of extraShades) {
      const { error: deleteError } = await supabase
        .from('shade_colours')
        .delete()
        .eq('id', shade.id)

      if (deleteError) throw deleteError
    }

    const { error: cardError } = await supabase
      .from('shade_cards')
      .update({
        algorithm_version: 'oklch-v1',
        generated_at: new Date().toISOString(),
        is_customized: false,
      })
      .eq('id', card.id)

    if (cardError) throw cardError
  }

  async function generateAllShadeCards() {
    if (!palette || palette.base_colours.length === 0) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const coloursWithoutCards = palette.base_colours.filter(
        (colour) => !getShadeCard(colour)
      )

      if (coloursWithoutCards.length === 0) {
        setMessage('Shade cards are already available for all base colours.')
        return
      }

      let generatedCount = 0

      for (const colour of coloursWithoutCards) {
        const shades = generateShades(colour.hex)

        const { error: saveError } = await supabase.rpc(
          'generate_user_shade_card',
          {
            p_base_colour_id: colour.id,
            p_shades: shades,
          }
        )

        if (saveError) {
          throw new Error(
            `Unable to generate shades for ${colour.colour_name}: ${saveError.message}`
          )
        }

        generatedCount++
      }

      await reloadPalette()

      setMessage(
        `Shade cards generated successfully for ${generatedCount} base colour${generatedCount === 1 ? '' : 's'}.`
      )
    } catch (err) {
      console.error('Bulk shade generation failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate shade cards.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function removeAllShadeCards() {
    if (!palette || allShadeCardIds.length === 0) return

    const confirmed = window.confirm(
      `Remove all ${allShadeCardIds.length} Shade Card${allShadeCardIds.length === 1 ? '' : 's'} from "${palette.palette_name}"? This will permanently delete every lighter and darker shade belonging to this palette. Your palette and base colours will remain.`
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const { data: deletedCards, error: deleteError } = await supabase
        .from('shade_cards')
        .delete()
        .in('id', allShadeCardIds)
        .select('id')

      if (deleteError) throw deleteError

      const deletedCount = deletedCards?.length ?? 0

      if (deletedCount !== allShadeCardIds.length) {
        throw new Error(
          `Only ${deletedCount} of ${allShadeCardIds.length} Shade Cards were removed. Check your Supabase DELETE permissions and Row Level Security policies.`
        )
      }

      setShadeDrafts({})
      setSelectedShadeId('')
      setShadeEditMode(false)

      await reloadPalette()

      setMessage(
        `All ${deletedCount} Shade Card${deletedCount === 1 ? '' : 's'} and their shade variations have been removed successfully.`
      )
    } catch (err) {
      console.error('Remove all shade cards failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove the Shade Cards.'
      )

      await reloadPalette()
    } finally {
      setBusy(false)
    }
  }

  async function resetSelectedShades() {
    if (!selectedColour || !selectedShadeCard) return

    const confirmed = window.confirm(
      'Reset this shade card to its original generated colours and names? Your custom shade edits and additional shades will be lost.'
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      await writeGeneratedShades(
        selectedShadeCard,
        selectedColour.hex
      )

      setShadeDrafts({})
      setSelectedShadeId('')
      setShadeEditMode(false)

      await reloadPalette()
      setMessage('Shade card restored to its generated values.')
    } catch (err) {
      console.error('Shade reset failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reset this shade card.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function addShade(shadeType: 'L' | 'D') {
    if (!selectedColour || !selectedShadeCard) return

    const existingShades = selectedShadeCard.shade_colours.filter(
      (shade) => shade.shade_type === shadeType
    )

    if (existingShades.length >= MAX_SHADES) {
      setError(
        `You can have a maximum of ${MAX_SHADES} ${shadeType === 'L' ? 'lighter' : 'darker'} shades.`
      )
      return
    }

    const usedLevels = new Set(
      existingShades.map((shade) => shade.level)
    )

    const nextLevel = Array.from(
      { length: MAX_SHADES },
      (_, index) => index + 1
    ).find((level) => !usedLevels.has(level))

    if (!nextLevel) {
      setError('No additional shade levels are available.')
      return
    }

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const newShade = generateSingleShade(
        selectedColour.hex,
        shadeType,
        nextLevel
      )

      const oppositeType = shadeType === 'L' ? 'D' : 'L'

      if (
        newShade.hex === selectedColour.hex.toUpperCase() ||
        selectedShadeCard.shade_colours.some(
          (shade) =>
            shade.shade_type === oppositeType &&
            shade.hex.toUpperCase() === newShade.hex
        )
      ) {
        throw new Error(
          'This shade would duplicate the base colour or an opposite-side shade. Try another base colour.'
        )
      }

      const { error: insertError } = await supabase
        .from('shade_colours')
        .insert({
          shade_card_id: selectedShadeCard.id,
          shade_type: shadeType,
          level: nextLevel,
          shade_name: newShade.shade_name,
          hex: newShade.hex,
        })

      if (insertError) throw insertError

      const { error: cardError } = await supabase
        .from('shade_cards')
        .update({ is_customized: true })
        .eq('id', selectedShadeCard.id)

      if (cardError) throw cardError

      await reloadPalette()
      setMessage(`${newShade.shade_name} added successfully.`)
    } catch (err) {
      console.error('Add shade failed:', err)

      setError(
        err instanceof Error ? err.message : 'Unable to add shade.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function removeShade(shade: ShadeColour) {
    if (!selectedShadeCard) return

    if (shade.level === 1) {
      setError('L1 and D1 are mandatory and cannot be removed.')
      return
    }

    const confirmed = window.confirm(
      `Remove ${shade.shade_name ?? `${shade.shade_type}${shade.level}`}?`
    )

    if (!confirmed) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const { error: deleteError } = await supabase
        .from('shade_colours')
        .delete()
        .eq('id', shade.id)

      if (deleteError) throw deleteError

      const { error: cardError } = await supabase
        .from('shade_cards')
        .update({ is_customized: true })
        .eq('id', selectedShadeCard.id)

      if (cardError) throw cardError

      setShadeDrafts((current) => {
        const updated = { ...current }
        delete updated[shade.id]
        return updated
      })

      if (selectedShadeId === shade.id) {
        setSelectedShadeId('')
      }

      await reloadPalette()

      setMessage(
        `${shade.shade_name ?? `${shade.shade_type}${shade.level}`} removed successfully.`
      )
    } catch (err) {
      console.error('Remove shade failed:', err)

      setError(
        err instanceof Error ? err.message : 'Unable to remove shade.'
      )
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl py-16 text-center text-sm text-slate-500">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
        <p className="mt-4">Loading your palette...</p>
      </div>
    )
  }

  if (error && !palette) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 py-12 text-center">
        <p className="text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={() => navigate('/my-palettes')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to My Palettes
        </button>
      </div>
    )
  }

  if (!palette || !selectedColour || !selectedBase || !selectedDisplay) {
    return null
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">

      {/* BACK NAVIGATION */}

      <button
        type="button"
        onClick={() => navigate('/my-palettes')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft size={17} />
        Back to My Palettes
      </button>

      {/* MY BRAND PALETTE HEADER */}

      <section className="rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 p-6 sm:p-8">

        <div className="flex flex-wrap items-start justify-between gap-5">

          <div className="min-w-0 flex-1">

            <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-purple-700">
              <Palette size={15} />
              My Brand Palette
            </div>

            {editMode ? (
              <div className="mt-4 max-w-xl">
                <input
                  value={paletteName}
                  onChange={(event) => setPaletteName(event.target.value)}
                  maxLength={50}
                  placeholder="Enter palette name"
                  className="w-full rounded-xl border border-white/80 bg-white/80 px-4 py-3 text-2xl font-bold text-slate-900 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {paletteName.length}/50
                </p>
              </div>
            ) : (
              <h1 className="mt-4 break-words text-3xl font-bold text-slate-900">
                {palette.palette_name}
              </h1>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                Updated {new Date(palette.updated_at).toLocaleDateString()}
              </span>
            </div>

          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">

            {!editMode ? (
              <button
                type="button"
                onClick={startEditing}
                disabled={shadeEditMode || busy}
                className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-white disabled:opacity-50"
              >
                <Pencil size={15} />
                Edit Palette
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={cancelEditing}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/70 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-white disabled:opacity-50"
                >
                  <X size={15} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={saveChanges}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-50"
                >
                  <Save size={15} />
                  {busy ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}

          </div>

        </div>

        {/* PURPOSE AND DESCRIPTION */}

        <div className="mt-6 grid gap-4 border-t border-purple-200/70 pt-5 sm:grid-cols-2">

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Purpose
            </label>

            {editMode ? (
              <>
                <input
                  value={purpose}
                  onChange={(event) => setPurpose(event.target.value)}
                  maxLength={150}
                  placeholder="e.g. Website branding, Interior design"
                  className="mt-2 w-full rounded-xl border border-white/80 bg-white/80 px-3 py-4.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {purpose.length}/150
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {palette.brand_palette_purpose || 'Not specified'}
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Description
            </label>

            {editMode ? (
              <>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={300}
                  rows={2}
                  placeholder="Add a short description of your palette"
                  className="mt-2 w-full resize-y rounded-xl border border-white/80 bg-white/80 px-3 py-2.5 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                />

                <p className="mt-1 text-right text-xs text-slate-500">
                  {description.length}/300
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {palette.brand_palette_description || 'Not specified'}
              </p>
            )}
          </div>

        </div>
      </section>

      {/* BASE COLOURS */}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-semibold text-xl text-slate-900">
              Base Colours
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Select a colour to view its details and shade card.
            </p>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {palette.base_colours.length} colours
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {palette.base_colours.map((colour) => {
            const draft = baseDrafts[colour.id]
            const hex = editMode ? draft?.hex ?? colour.hex : colour.hex
            const name = editMode
              ? draft?.colour_name ?? colour.colour_name
              : colour.colour_name
            const role = editMode
              ? draft?.role ?? colour.role
              : colour.role

            const isSelected = selectedColour.id === colour.id

            return (
              <button
                key={colour.id}
                type="button"
                onClick={() => {
                  setSelectedColourId(colour.id)
                  setSelectedShadeId('')
                  setShadeDrafts({})
                  setShadeEditMode(false)
                  setError('')
                  setMessage('')
                }}
                className={`min-w-0 rounded-lg border p-3 text-left transition ${isSelected
                    ? 'border-indigo-400 bg-indigo-50/50 ring-1 ring-indigo-200'
                    : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {name}
                  </p>

                  {isSelected && (
                    <Check size={15} className="shrink-0 text-indigo-600" />
                  )}
                </div>

                <div
                  className="mt-3 h-16 rounded-lg"
                  style={{
                    backgroundColor: VALID_HEX.test(hex) ? hex : '#E2E8F0',
                  }}
                />

                <p className="mt-3 text-xs text-slate-500">
                  {getRoleLabel(role)}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* EDIT BASE COLOUR */}

      {editMode && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

          <div>
            <h2 className="font-semibold text-xl text-slate-900">
              Edit Base Colour
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {/* COLOUR SWATCH */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Colour Swatch <span className="text-red-500">*</span>
              </label>

              <input
                type="color"
                value={
                  VALID_HEX.test(selectedBase.hex)
                    ? selectedBase.hex
                    : '#64748B'
                }
                onChange={(event) =>
                  updateBaseDraft(
                    selectedColour.id,
                    'hex',
                    event.target.value.toUpperCase()
                  )
                }
                className="h-[42px] w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
              />
            </div>

            {/* COLOUR NAME */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Colour Name <span className="text-red-500">*</span>
              </label>

              <input
                value={selectedBase.colour_name}
                onChange={(event) =>
                  updateBaseDraft(
                    selectedColour.id,
                    'colour_name',
                    event.target.value
                  )
                }
                maxLength={60}
                placeholder="Enter colour name"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              />
            </div>

            {/* COLOUR ROLE */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Colour Role <span className="text-red-500">*</span>
              </label>

              <select
                value={selectedBase.role}
                onChange={(event) =>
                  updateBaseDraft(
                    selectedColour.id,
                    'role',
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
              >
                <option value="">Select a role</option>
                {ROLE_OPTIONS.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            {/* AUTO-GENERATED HEX */}

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                HEX Code
              </label>

              <div className="flex min-h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <span className="font-mono text-sm font-medium text-slate-700">
                  {selectedBase.hex.toUpperCase()}
                </span>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* SHADE CARD STUDIO */}

      <section className="space-y-4">

        <div>
          <h2 className="font-semibold text-xl text-slate-900">
            Shade Card Studio
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore and customise lighter and darker variations of your base colours.
          </p>
        </div>

        {/* PROGRESS */}

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-medium text-slate-700">
              Progress
            </p>
            <span className="text-xs font-medium text-slate-500">
              {generatedCount}/{palette.base_colours.length} generated
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{
                width: `${palette.base_colours.length > 0
                    ? (generatedCount / palette.base_colours.length) * 100
                    : 0
                  }%`,
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {missingCount > 0
                ? `${missingCount} base colour${missingCount === 1 ? '' : 's'} still need a Shade Card.`
                : 'All base colours have generated Shade Cards.'}
            </p>

            <div className="flex flex-wrap gap-2">
              {allShadeCardIds.length > 0 && (
                <button
                  type="button"
                  onClick={removeAllShadeCards}
                  disabled={busy || editMode || shadeEditMode}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} />
                  Remove All Shade Cards
                </button>
              )}

              {!allCardsGenerated && (
                <button
                  type="button"
                  onClick={generateAllShadeCards}
                  disabled={busy || editMode || shadeEditMode}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles size={15} />
                  {busy ? 'Generating...' : 'Generate All Shade Cards'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* FEEDBACK */}

        {message && (
          <StatusMessage type="success">{message}</StatusMessage>
        )}

        {error && (
          <StatusMessage type="error">{error}</StatusMessage>
        )}

        {/* SELECTED COLOUR SHADE CARD */}
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

          {/* SELECTED COLOUR HEADER */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-4 sm:p-5">

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-semibold text-slate-900">
                Selected Colour
              </h3>

              <div className="mt-3 flex items-center gap-3">

                {/* COLOUR SWATCH */}

                <div
                  className="h-12 w-12 shrink-0 rounded-lg border border-black/10"
                  style={{
                    backgroundColor: VALID_HEX.test(selectedDisplay.hex)
                      ? selectedDisplay.hex
                      : '#E2E8F0',
                  }}
                />

                {/* COLOUR DETAILS */}

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {selectedDisplay.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {getRoleLabel(selectedColour.role)}
                  </p>
                </div>

              </div>
            </div>

            {/* STATUS / RESET ACTION */}

            {selectedShadeCard && !shadeEditMode && (
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${selectedShadeCard.is_customized
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-green-50 text-green-700'
                  }`}
              >
                {selectedShadeCard.is_customized ? 'Customized' : 'Generated'}
              </span>
            )}

            {selectedShadeCard && shadeEditMode && (
              <button
                type="button"
                onClick={resetSelectedShades}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={14} />
                Reset Shades
              </button>
            )}

          </div>

          {/* COLOUR VALUES */}

          <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-3 sm:p-5">
            <ColourValue
              label="HEX"
              value={selectedDisplay.hex.toUpperCase()}
            />

            <ColourValue
              label="RGB"
              value={
                selectedRGB
                  ? `${selectedRGB.r}, ${selectedRGB.g}, ${selectedRGB.b}`
                  : 'Invalid colour'
              }
            />

            <ColourValue
              label="CMYK"
              value={
                selectedCMYK
                  ? `${selectedCMYK.c}, ${selectedCMYK.m}, ${selectedCMYK.y}, ${selectedCMYK.k}`
                  : 'Invalid colour'
              }
            />
          </div>

          {/* SHADE CARD CONTENT */}

          {selectedShadeCard ? (
            <div className="space-y-5 p-4 sm:p-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Shade Variations
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {lightShades.length} lighter · {darkShades.length} darker
                    {' '}· Maximum {MAX_SHADES} on each side
                  </p>
                </div>

                <span className="text-xs text-slate-400">
                  Lighter ← Base → Darker
                </span>
              </div>

              {/* ADD SHADE CONTROLS */}

              {shadeEditMode && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => addShade('L')}
                    disabled={busy || lightShades.length >= MAX_SHADES}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus size={14} />
                    Add Lighter
                  </button>

                  <button
                    type="button"
                    onClick={() => addShade('D')}
                    disabled={busy || darkShades.length >= MAX_SHADES}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus size={14} />
                    Add Darker
                  </button>
                </div>
              )}

              {/* SHADE SWATCHES */}

              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">

                {orderedShades.map((shade) => {
                  if (!shade) {
                    const isSelected = !selectedShadeId

                    return (
                      <button
                        key={`base-${selectedColour.id}`}
                        type="button"
                        onClick={() => setSelectedShadeId('')}
                        className={`min-w-0 rounded-lg p-1 text-center ${isSelected
                            ? 'bg-indigo-50 ring-2 ring-indigo-300'
                            : 'hover:bg-slate-50'
                          }`}
                      >
                        <div
                          className="h-16 rounded-lg border border-black/5"
                          style={{ backgroundColor: selectedBase.hex }}
                        />

                        <p className="mt-2 text-xs font-semibold text-slate-700">
                          BASE
                        </p>

                        <p className="mt-0.5 text-[10px] text-slate-500">
                          Brand Element
                        </p>
                      </button>
                    )
                  }

                  const draft = shadeDrafts[shade.id]

                  const shadeName =
                    draft?.shade_name ??
                    shade.shade_name ??
                    `${shade.shade_type}${shade.level}`

                  const shadeHex = draft?.hex ?? shade.hex
                  const isSelected = selectedShadeId === shade.id

                  return (
                    <div
                      key={shade.id}
                      className={`relative min-w-0 rounded-lg p-1 text-center ${isSelected
                          ? 'bg-indigo-50 ring-2 ring-indigo-300'
                          : ''
                        }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedShadeId(shade.id)}
                        className="w-full min-w-0 rounded-lg"
                      >
                        <div
                          className="h-16 rounded-lg border border-black/5"
                          style={{
                            backgroundColor: VALID_HEX.test(shadeHex)
                              ? shadeHex
                              : '#E2E8F0',
                          }}
                        />

                        <p className="mt-2 truncate px-1 text-xs font-semibold text-slate-700">
                          {shadeName}
                        </p>

                        <p className="mt-0.5 truncate px-1 text-[10px] text-slate-500">
                          {shadeDrafts[shade.id]?.usage_role ??
                            shade.usage_role ??
                            getShadeUsageRole(shadeHex)}
                        </p>
                      </button>

                      {shadeEditMode && shade.level !== 1 && (
                        <button
                          type="button"
                          title={`Remove ${shadeName}`}
                          aria-label={`Remove ${shadeName}`}
                          onClick={() => removeShade(shade)}
                          disabled={busy}
                          className="absolute -right-1 -top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  )
                })}

              </div>

              {/* SELECTED SHADE EDITING */}

              {shadeEditMode && selectedShade && (
                <div className="grid gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Shade Name
                    </label>

                    <input
                      value={
                        shadeDrafts[selectedShade.id]?.shade_name ??
                        selectedShade.shade_name ??
                        `${selectedShade.shade_type}${selectedShade.level}`
                      }
                      onChange={(event) =>
                        updateShadeDraft(
                          selectedShade,
                          'shade_name',
                          event.target.value
                        )
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Shade HEX
                    </label>

                    <input
                      value={
                        shadeDrafts[selectedShade.id]?.hex ??
                        selectedShade.hex
                      }
                      onChange={(event) =>
                        updateShadeDraft(
                          selectedShade,
                          'hex',
                          event.target.value.toUpperCase()
                        )
                      }
                      maxLength={7}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-mono text-sm uppercase outline-none focus:border-indigo-400"
                    />

                    <input
                      type="color"
                      value={
                        VALID_HEX.test(selectedDisplay.hex)
                          ? selectedDisplay.hex
                          : '#64748B'
                      }
                      onChange={(event) =>
                        updateShadeDraft(
                          selectedShade,
                          'hex',
                          event.target.value.toUpperCase()
                        )
                      }
                      className="mt-2 h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Usage Role
                    </label>

                    <input
                      value={
                        shadeDrafts[selectedShade.id]?.usage_role ??
                        selectedShade.usage_role ??
                        getShadeUsageRole(selectedShade.hex)
                      }
                      onChange={(event) =>
                        updateShadeDraft(
                          selectedShade,
                          'usage_role',
                          event.target.value
                        )
                      }
                      placeholder="e.g. Background, Text, Icon"
                      maxLength={50}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400"
                    />

                    <p className="mt-1 text-xs text-slate-500">
                      Describe where this shade should be used.
                    </p>
                  </div>
                </div>
              )}

              {shadeEditMode && !selectedShade && (
                <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
                  Select a shade above to edit its name and HEX value. Use the remove icon to delete a shade.
                </p>
              )}

              {/* SHADE CARD ACTIONS */}

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">

                {!shadeEditMode ? (
                  <button
                    type="button"
                    onClick={startShadeEditing}
                    disabled={busy || editMode}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Pencil size={15} />
                    Edit Shades
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={cancelShadeEditing}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                      <X size={15} />
                      Cancel Editing
                    </button>

                    <button
                      type="button"
                      onClick={saveShadeChanges}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Save size={15} />
                      {busy ? 'Saving...' : 'Save Shade Changes'}
                    </button>
                  </>
                )}

              </div>
            </div>
          ) : (
            <div className="p-5">
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">

                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Palette size={22} />
                </div>

                <h3 className="mt-3 text-xl font-semibold text-slate-900">
                  No Shade Card generated yet
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  This base colour does not have a Shade Card yet. Use Generate All Shade Cards above to create shade variations for all remaining base colours.
                </p>

              </div>
            </div>
          )}

        </article>
      </section>

      {/* PLAYGROUND ACTION */}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            navigate(`/playground?palette=${encodeURIComponent(palette.id)}`)
          }
          disabled={!allCardsGenerated || shadeEditMode || editMode || busy}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40"
          title={
            allCardsGenerated
              ? 'Preview this palette in Playground'
              : 'Generate all Shade Cards before opening the Playground'
          }
        >
          <Eye size={16} />
          Try Playground
        </button>
      </div>

    </div>
  )
}

export default PaletteDetails