
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import AdminShadeCard from './AdminShadeCard'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Palette,
  Send,
} from 'lucide-react'
import { converter, formatHex } from 'culori'
import { supabase } from '../../services/Supabase'

type Category = {
  id: string
  category_type: string
  code: string
  label: string
}

type ExternalPaletteData = {
  paletteName: string
  description: string
  colours: BaseColour[]
  sourceName: string
  sourceUrl: string
  licenseName: string
  attributionText: string
}

type BaseColour = {
  id?: string
  originalHex?: string
  colour_name: string
  hex: string
  role_code: string
}

const ROLE_OPTIONS = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'supporting', label: 'Supporting' },
]

const CATEGORY_GROUPS = [
  { value: 'colour_family', label: 'Colour Family' },
  { value: 'industry', label: 'Industry' },
  { value: 'mood', label: 'Mood' },
  { value: 'style', label: 'Style' },
]

const INITIAL_COLOURS: BaseColour[] = [
  { colour_name: '', hex: '#4169E1', role_code: 'primary' },
  { colour_name: '', hex: '#F4A261', role_code: 'secondary' },
]

const DEFAULT_SHADES = 4
const toOKLCH = converter('oklch')

function getColourValues(hex: string) {
  const cleanHex = hex.replace('#', '')

  if (!/^[0-9A-Fa-f]{6}$/.test(cleanHex)) {
    return { rgb: '—', cmyk: '—' }
  }

  const r = parseInt(cleanHex.slice(0, 2), 16)
  const g = parseInt(cleanHex.slice(2, 4), 16)
  const b = parseInt(cleanHex.slice(4, 6), 16)

  const red = r / 255
  const green = g / 255
  const blue = b / 255

  const k = 1 - Math.max(red, green, blue)

  let c = 0
  let m = 0
  let y = 0

  if (k !== 1) {
    c = ((1 - red - k) / (1 - k)) * 100
    m = ((1 - green - k) / (1 - k)) * 100
    y = ((1 - blue - k) / (1 - k)) * 100
  }

  return {
    rgb: `${r}, ${g}, ${b}`,
    cmyk: `${Math.round(c)}, ${Math.round(m)}, ${Math.round(y)}, ${Math.round(k * 100)}`,
  }
}

// Generate shades using the same OKLCH algorithm as Palette Details
function generateShades(hex: string) {
  const base = toOKLCH(hex)

  if (!base) {
    throw new Error('Unable to convert this base colour.')
  }

  const shades = []

  for (let level = 1; level <= DEFAULT_SHADES; level++) {
    const progress = level * 0.18

    for (const shadeType of ['L', 'D'] as const) {
      const shadeHex = formatHex({
        mode: 'oklch',
        l:
          shadeType === 'L'
            ? base.l + (0.98 - base.l) * progress
            : base.l + (0.08 - base.l) * progress,
        c: (base.c ?? 0) * (1 - progress * 0.35),
        h: base.h ?? 0,
      }).toUpperCase()

      shades.push({
        shade_type: shadeType,
        level,
        shade_name: `${shadeType}${level}`,
        hex: shadeHex,
      })
    }
  }

  const lightHexes = shades
    .filter((shade) => shade.shade_type === 'L')
    .map((shade) => shade.hex)

  const darkHexes = shades
    .filter((shade) => shade.shade_type === 'D')
    .map((shade) => shade.hex)

  if (
    shades.some((shade) => shade.hex === hex.toUpperCase()) ||
    new Set(lightHexes).size !== DEFAULT_SHADES ||
    new Set(darkHexes).size !== DEFAULT_SHADES
  ) {
    throw new Error(
      'This base colour is too close to an extreme to generate distinct shades. Try a different base colour.'
    )
  }

  return shades
}

function AdminManualPalette() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  const isEditMode = Boolean(id)

  const [paletteName, setPaletteName] = useState('')
  const [description, setDescription] = useState('')
  const [suggestedUse, setSuggestedUse] = useState('')

  const [colours, setColours] = useState<BaseColour[]>(INITIAL_COLOURS)
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingPalette, setLoadingPalette] = useState(isEditMode)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  const location = useLocation()

  const aiPalette = location.state?.aiPalette as {
    paletteName: string
    description: string
    colours: BaseColour[]
  } | undefined

  const externalPalette = location.state?.externalPalette as
    | ExternalPaletteData
    | undefined

  const sourceType = externalPalette
    ? 'external'
    : aiPalette
      ? 'admin_ai'
      : 'admin_manual'

  const [sourceName, setSourceName] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')
  const [licenseName, setLicenseName] = useState('')
  const [attributionText, setAttributionText] = useState('')

  // Load Discover categories
  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error: categoryError } = await supabase
        .from('discover_categories')
        .select('id, category_type, code, label')
        .eq('is_active', true)
        .order('label')

      if (categoryError) {
        setError(true)
        setMessage(`Unable to load Discover categories: ${categoryError.message}`)
      } else {
        const cleanCategories = (data ?? []).filter((category) => {
          const normalisedLabel = category.label
            .toLowerCase()
            .replace(/[\s/_-]+/g, '')

          return normalisedLabel !== 'neutralmonochromatic'
        })

        setCategories(cleanCategories)
      }

      setLoadingCategories(false)
    }

    fetchCategories()
  }, [])

  // Prefill the editor for AI-generated or external palettes
  useEffect(() => {
    if (id) return

    if (externalPalette) {
      setPaletteName(externalPalette.paletteName)
      setDescription(externalPalette.description || '')
      setSuggestedUse('')

      setColours(
        externalPalette.colours.map((colour) => ({
          ...colour,
          hex: colour.hex.toUpperCase(),
        }))
      )

      setSourceName(externalPalette.sourceName || '')
      setSourceUrl(externalPalette.sourceUrl || '')
      setLicenseName(externalPalette.licenseName || '')
      setAttributionText(externalPalette.attributionText || '')

      return
    }

    if (aiPalette) {
      setPaletteName(aiPalette.paletteName)
      setDescription(aiPalette.description)
      setSuggestedUse('')

      setColours(
        aiPalette.colours.map((colour) => ({
          ...colour,
          hex: colour.hex.toUpperCase(),
        }))
      )
    }
  }, [id, location.key])

  // Load existing palette in Edit mode
  useEffect(() => {
    if (!id) return

    const fetchPalette = async () => {
      setLoadingPalette(true)
      setError(false)
      setMessage('')

      try {
        const { data: palette, error: paletteError } = await supabase
          .from('curated_palettes')
          .select('id, palette_name, description, suggested_use, status')
          .eq('id', id)
          .single()

        if (paletteError) throw paletteError

        if (!['draft', 'published'].includes(palette.status)) {
          throw new Error('Only Draft and Published palettes can be edited.')
        }

        setPaletteName(palette.palette_name)
        setDescription(palette.description ?? '')
        setSuggestedUse(palette.suggested_use ?? '')

        const { data: baseColours, error: baseError } = await supabase
          .from('curated_base_colours')
          .select('id, colour_name, hex')
          .eq('curated_palette_id', id)
          .order('created_at')

        if (baseError) throw baseError

        const loadedColours: BaseColour[] = []

        for (const colour of baseColours ?? []) {
          const { data: roles, error: roleError } = await supabase
            .from('curated_base_colour_roles')
            .select('role_code')
            .eq('curated_base_colour_id', colour.id)

          if (roleError) throw roleError

          loadedColours.push({
            id: colour.id,
            originalHex: colour.hex,
            colour_name: colour.colour_name,
            hex: colour.hex,
            role_code: roles?.[0]?.role_code ?? 'supporting',
          })
        }

        if (loadedColours.length < 2) {
          throw new Error(
            'This palette has fewer than two base colours. Please check its database records.'
          )
        }

        setColours(loadedColours)

        const { data: categoryRows, error: categoryError } = await supabase
          .from('curated_palette_categories')
          .select('discover_category_id')
          .eq('curated_palette_id', id)

        if (categoryError) throw categoryError

        setSelectedCategories(
          (categoryRows ?? []).map((row) => row.discover_category_id)
        )
      } catch (err) {
        setError(true)
        setMessage(
          err instanceof Error ? err.message : 'Unable to load palette.'
        )
      } finally {
        setLoadingPalette(false)
      }
    }

    fetchPalette()
  }, [id])

  const updateColour = (
    index: number,
    field: keyof BaseColour,
    value: string
  ) => {
    setColours((current) =>
      current.map((colour, i) =>
        i === index ? { ...colour, [field]: value } : colour
      )
    )
  }

  const addColour = () => {
    if (colours.length >= 5) return

    setColours((current) => [
      ...current,
      {
        colour_name: '',
        hex: '#808080',
        role_code: 'supporting',
      },
    ])
  }

  const removeColour = (index: number) => {
    if (colours.length <= 2) return

    setColours((current) => current.filter((_, i) => i !== index))
  }

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((item) => item !== categoryId)
        : [...current, categoryId]
    )
  }

  // Save palette and related records
  const savePalette = async () => {
    if (!paletteName.trim()) {
      throw new Error('Please enter a palette name.')
    }

    if (!description.trim()) {
      throw new Error('Please enter a palette description.')
    }

    if (colours.length < 2 || colours.length > 5) {
      throw new Error('A palette must have between 2 and 5 base colours.')
    }

    if (selectedCategories.length === 0) {
      throw new Error('Select at least one Discover category.')
    }

    const invalidColour = colours.some(
      (colour) =>
        !colour.colour_name.trim() ||
        !/^#[0-9A-Fa-f]{6}$/.test(colour.hex)
    )

    if (invalidColour) {
      throw new Error('Enter a name and valid colour for every base colour.')
    }

    const normalisedHexes = colours.map((colour) => colour.hex.toUpperCase())

    if (new Set(normalisedHexes).size !== normalisedHexes.length) {
      throw new Error('Each base colour must have a unique HEX value.')
    }

    if (sourceType === 'external') {
      if (!sourceName.trim()) {
        throw new Error('Please enter the external source name.')
      }

      if (!sourceUrl.trim()) {
        throw new Error('Please enter the original source URL.')
      }

      if (!licenseName.trim()) {
        throw new Error('Please enter the palette licence.')
      }

      if (!attributionText.trim()) {
        throw new Error('Please enter the attribution details.')
      }
    }
    // Validate that shades can be generated before saving anything
    for (const colour of colours) {
      generateShades(colour.hex.toUpperCase())
    }

    let paletteId = id
   

    if (!isEditMode) {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error('Your session could not be verified. Please log in again.')
      }

      const { data: newPalette, error: insertError } = await supabase
        .from('curated_palettes')
        .insert({
          palette_name: paletteName.trim(),
          description: description.trim(),
          suggested_use: suggestedUse.trim() || null,
          status: 'draft',
          source_type: sourceType,
          created_by: user.id,

          source_name: sourceType === 'external' ? sourceName.trim() : null,
          source_url: sourceType === 'external' ? sourceUrl.trim() : null,
          license_name: sourceType === 'external' ? licenseName.trim() : null,
          attribution_text:
            sourceType === 'external' ? attributionText.trim() : null,
        })
        .select('id')
        .single()

      if (insertError) throw insertError

      paletteId = newPalette.id
    
    } else {
      const { error: updateError } = await supabase
        .from('curated_palettes')
        .update({
          palette_name: paletteName.trim(),
          description: description.trim(),
          suggested_use: suggestedUse.trim() || null,
        })
        .eq('id', paletteId)

      if (updateError) throw updateError
    }

    if (!paletteId) {
      throw new Error('Palette ID could not be identified.')
    }

    // Update category assignments
    const { error: deleteCategoriesError } = await supabase
      .from('curated_palette_categories')
      .delete()
      .eq('curated_palette_id', paletteId)

    if (deleteCategoriesError) throw deleteCategoriesError

    const categoryRows = selectedCategories.map((categoryId) => ({
      curated_palette_id: paletteId,
      discover_category_id: categoryId,
    }))

    const { error: insertCategoriesError } = await supabase
      .from('curated_palette_categories')
      .insert(categoryRows)

    if (insertCategoriesError) throw insertCategoriesError

    // Remove base colours deleted in the editor
    if (isEditMode) {
      const { data: existingColours, error: existingError } = await supabase
        .from('curated_base_colours')
        .select('id')
        .eq('curated_palette_id', paletteId)

      if (existingError) throw existingError

      const retainedIds = colours
        .map((colour) => colour.id)
        .filter((colourId): colourId is string => Boolean(colourId))

      const removedIds = (existingColours ?? [])
        .map((colour) => colour.id)
        .filter((colourId) => !retainedIds.includes(colourId))

      if (removedIds.length > 0) {
        const { error: removeError } = await supabase
          .from('curated_base_colours')
          .delete()
          .in('id', removedIds)

        if (removeError) throw removeError
      }
    }

    // Save each base colour
    for (const colour of colours) {
      let baseColourId = colour.id
      const cleanHex = colour.hex.toUpperCase()

      if (baseColourId) {
        const { error: updateColourError } = await supabase
          .from('curated_base_colours')
          .update({
            colour_name: colour.colour_name.trim(),
            hex: cleanHex,
          })
          .eq('id', baseColourId)

        if (updateColourError) throw updateColourError

        // Replace existing role assignments
        const { error: deleteRoleError } = await supabase
          .from('curated_base_colour_roles')
          .delete()
          .eq('curated_base_colour_id', baseColourId)

        if (deleteRoleError) throw deleteRoleError

        const { error: insertRoleError } = await supabase
          .from('curated_base_colour_roles')
          .insert({
            curated_base_colour_id: baseColourId,
            role_code: colour.role_code,
          })

        if (insertRoleError) throw insertRoleError

        // Keep existing Shade Card if the base HEX has not changed
        if (colour.originalHex?.toUpperCase() === cleanHex) {
          continue
        }

        // Delete old Shade Card if base HEX has changed
        const { error: deleteCardError } = await supabase
          .from('curated_shade_cards')
          .delete()
          .eq('curated_base_colour_id', baseColourId)

        if (deleteCardError) throw deleteCardError
      } else {
        const { data: newColour, error: insertColourError } = await supabase
          .from('curated_base_colours')
          .insert({
            curated_palette_id: paletteId,
            colour_name: colour.colour_name.trim(),
            hex: cleanHex,
          })
          .select('id')
          .single()

        if (insertColourError) throw insertColourError

        baseColourId = newColour.id

        const { error: insertRoleError } = await supabase
          .from('curated_base_colour_roles')
          .insert({
            curated_base_colour_id: baseColourId,
            role_code: colour.role_code,
          })

        if (insertRoleError) throw insertRoleError
      }

      if (!baseColourId) {
        throw new Error('Unable to identify a base colour.')
      }

      // Create a new Shade Card using OKLCH shades
      const { data: shadeCard, error: shadeCardError } = await supabase
        .from('curated_shade_cards')
        .insert({
          curated_base_colour_id: baseColourId,
          algorithm_version: 'oklch-v1',
          generated_at: new Date().toISOString(),
          is_customized: false,
        })
        .select('id')
        .single()

      if (shadeCardError) throw shadeCardError

      const shadeRows = generateShades(cleanHex).map((shade) => ({
        curated_shade_card_id: shadeCard.id,
        ...shade,
      }))

      const { error: shadesError } = await supabase
        .from('curated_shade_colours')
        .insert(shadeRows)

      if (shadesError) throw shadesError
    }

    return paletteId
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError(false)
    setSaving(true)

    try {
      const paletteId = await savePalette()

      if (isEditMode) {
        navigate('/admin-discover')
      } else {
        navigate(`/admin-edit-palette/${paletteId}`)
      }
    } catch (err) {
      setError(true)
      setMessage(
        `Unable to save palette: ${err instanceof Error ? err.message : 'Something went wrong.'
        } Check the palette records before retrying, as some changes may already have been saved.`
      )
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!id) return

    setMessage('')
    setError(false)
    setPublishing(true)

    try {
      await savePalette()

      const { error: publishError } = await supabase.rpc(
        'publish_curated_palette',
        { target_palette_id: id }
      )

      if (publishError) throw publishError

      navigate('/admin-discover')
    } catch (err) {
      setError(true)
      setMessage(
        `Unable to publish palette: ${err instanceof Error ? err.message : 'Something went wrong.'
        }`
      )
    } finally {
      setPublishing(false)
    }
  }

  if (loadingPalette || loadingCategories) {
    return (
      <div className="mx-auto max-w-5xl py-16 text-center text-sm text-gray-500">
        Loading palette...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/admin-discover')}
          className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to Discover Management
        </button>
        <h1 className="text-2xl font-semibold text-gray-900">
          {isEditMode ? 'Edit Curated Palette' : 'Manual Palette Creation'}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {isEditMode
            ? 'Update the palette details, colours and Discover categories.'
            : sourceType === 'admin_ai'
              ? 'Review your AI-generated palette, edit the colours and organise it.'
              : 'Add your colours and organise your palette.'}
        </p>
      </div>
      {/* Shade Generation Information */}
      <section className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Palette size={21} className="mt-0.5 shrink-0 text-blue-600" />
        <div>
          <h3 className="text-sm font-semibold text-blue-900">
            Automatic Shade Generation
          </h3>
          <p className="mt-1 text-sm text-blue-800">
            Each base colour receives four lighter and four darker shades.
            You can edit, add, remove or reset shades in its Shade Card.
          </p>
        </div>
      </section>
      <form onSubmit={handleSave} className="space-y-6">
        {/* Palette Details */}
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-gray-900">Palette Details</h2>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Palette Name 
            </label>
            <input
              required
              value={paletteName}
              onChange={(e) => setPaletteName(e.target.value)}
              placeholder="e.g. Ocean Breeze"
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              <span className="text-red-500">*</span> Description
            </label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe the palette..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Suggested Use
            </label>
            <input
              value={suggestedUse}
              onChange={(e) => setSuggestedUse(e.target.value)}
              placeholder="e.g. Websites, branding, interiors..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </section>

        {/* Base Colours */}
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-gray-900">Base Colours</h2>
              <p className="mt-1 text-sm text-gray-500">
                Select 2–5 colours and assign a role to each.
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              {colours.length}/5 colours
            </span>
          </div>

          <div className="space-y-4">
            {colours.map((colour, index) => {
              const values = getColourValues(colour.hex)

              return (
                <div
                  key={colour.id ?? `new-${index}`}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="grid gap-4 sm:grid-cols-[auto_1fr_180px_auto] sm:items-end">
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-gray-600">
                        Colour
                      </label>
                      <input
                        type="color"
                        value={colour.hex}
                        onChange={(e) =>
                          updateColour(index, 'hex', e.target.value.toUpperCase())
                        }
                        title="Select colour"
                        className="h-11 w-14 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-gray-600">
                        <span className="text-red-500">*</span> Colour Name 
                      </label>
                      <input
                        required
                        value={colour.colour_name}
                        onChange={(e) =>
                          updateColour(index, 'colour_name', e.target.value)
                        }
                        placeholder={`Colour ${index + 1}`}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-gray-600">
                        <span className="text-red-500">*</span> Colour Role
                      </label>
                      <select
                        value={colour.role_code}
                        onChange={(e) =>
                          updateColour(index, 'role_code', e.target.value)
                        }
                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeColour(index)}
                      disabled={colours.length <= 2}
                      title="Remove colour"
                      className="rounded-lg border border-gray-200 p-2.5 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 rounded-lg bg-gray-50 p-3">
                    <div>
                      <p className="text-xs text-gray-500">HEX</p>
                      <p className="mt-1 text-sm font-semibold uppercase text-gray-800">
                        {colour.hex}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">RGB</p>
                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {values.rgb}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">CMYK</p>
                      <p className="mt-1 text-sm font-semibold text-gray-800">
                        {values.cmyk}
                      </p>
                    </div>
                  </div>

                  {/* Shade Card for this base colour */}
                  <AdminShadeCard
                    baseColourId={colour.id}
                    baseHex={colour.hex}
                    colourName={colour.colour_name}
                  />
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={addColour}
            disabled={colours.length >= 5}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:border-blue-400 hover:text-blue-600 disabled:opacity-40"
          >
            <Plus size={16} />
            Add Base Colour
          </button>
        </section>

        {/* Discover Categories */}
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <h2 className="font-semibold text-gray-900">Discover Categories</h2>
            <p className="mt-1 text-sm text-gray-500">
              Select one or more categories for this palette.
            </p>
          </div>

          <div className="space-y-5">
            {CATEGORY_GROUPS.map((group) => {
              const groupCategories = categories.filter(
                (category) => category.category_type === group.value
              )

              return (
                <div key={group.value}>
                  <h3 className="mb-2 text-sm font-medium text-gray-700">
                    <span className="text-red-500">*</span> {group.label}
                  </h3>

                  <div className="flex flex-wrap gap-2">
                    {groupCategories.map((category) => {
                      const selected = selectedCategories.includes(category.id)

                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${selected
                            ? 'border-blue-600 bg-blue-50 text-blue-700'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-400'
                            }`}
                        >
                          {category.label}
                        </button>
                      )
                    })}

                    {groupCategories.length === 0 && (
                      <p className="text-xs text-gray-400">
                        No active categories available.
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Validation and Status Message */}
        {message && (
          <div
            className={`rounded-lg border px-4 py-3 text-sm ${error
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-green-200 bg-green-50 text-green-700'
              }`}
          >
            {message}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin-discover')}
            className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || publishing}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <Save size={16} />
            {saving
              ? 'Saving...'
              : isEditMode
                ? 'Save Changes'
                : 'Save as Draft'}
          </button>

          {isEditMode && (
            <button
              type="button"
              onClick={handlePublish}
              disabled={saving || publishing}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={16} />
              {publishing ? 'Publishing...' : 'Save & Publish'}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default AdminManualPalette
