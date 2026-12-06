
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../../services/Supabase'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Palette,
  X,
  Check,
} from 'lucide-react'

// ==================================================
// TYPES
// ==================================================

type BaseColour = {
  id: number
  colourName: string
  hex: string
  role: string
}

type AIPaletteData = {
  paletteName: string
  description: string
  colours: {
    colour_name: string
    hex: string
    role_code: string
  }[]
}

// ==================================================
// CONSTANTS
// ==================================================

const ROLE_OPTIONS = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'supporting', label: 'Supporting' },
  { value: 'Additional', label: 'Additional' },
]

const MIN_COLOURS = 2
const MAX_COLOURS = 5

const VALID_HEX = /^#[0-9A-Fa-f]{6}$/

// ==================================================
// COLOUR UTILITY FUNCTIONS
// ==================================================

/**
 * Converts HEX into RGB values.
 */
function getRGB(hex: string) {
  if (!VALID_HEX.test(hex)) return null

  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  }
}

/**
 * Converts HEX into CMYK values.
 */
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

// ==================================================
// INITIAL COLOURS
// ==================================================

const INITIAL_COLOURS: BaseColour[] = [
  {
    id: 1,
    colourName: '',
    hex: '#8B5CF6',
    role: '',
  },
  {
    id: 2,
    colourName: '',
    hex: '#EC4899',
    role: '',
  },
]

// ==================================================
// MAIN COMPONENT
// ==================================================

function CreatePalette() {
    const navigate = useNavigate()
    const location = useLocation()

    const aiPalette = location.state?.aiPalette as
      | AIPaletteData
      | undefined

    // PALETTE INFORMATION

    const [paletteName, setPaletteName] = useState(
      aiPalette?.paletteName ?? ''
    )

    const [purpose, setPurpose] = useState('')

    const [description, setDescription] = useState(
      aiPalette?.description ?? ''
    )

    // BASE COLOURS

    const [colours, setColours] = useState<BaseColour[]>(
      aiPalette
        ? aiPalette.colours.map((colour, index) => ({
          id: index + 1,
          colourName: colour.colour_name,
          hex: colour.hex,
          role: colour.role_code,
        }))
        : INITIAL_COLOURS
    )

  // ----------------------------------------------
  // FORM STATUS
  // ----------------------------------------------

  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  // ==================================================
  // BASE COLOUR HANDLERS
  // ==================================================

  /**
   * Adds a new base colour.
   */
  function addColour() {
    if (colours.length >= MAX_COLOURS) return

    setColours((current) => [
      ...current,
      {
        id: Date.now(),
        colourName: '',
        hex: '#64748B',
        role: '',
      },
    ])
  }

  /**
   * Removes a base colour.
   * At least two colours must remain.
   */
  function removeColour(id: number) {
    if (colours.length <= MIN_COLOURS) return

    setColours((current) =>
      current.filter((colour) => colour.id !== id)
    )
  }

  /**
   * Updates an individual colour field.
   */
  function updateColour(
    id: number,
    field: keyof BaseColour,
    value: string
  ) {
    setColours((current) =>
      current.map((colour) =>
        colour.id === id
          ? { ...colour, [field]: value }
          : colour
      )
    )
  }

  // ==================================================
  // FORM VALIDATION
  // ==================================================

  function validateForm() {
    if (!paletteName.trim()) {
      return 'Please enter a palette name.'
    }

    if (colours.some((colour) => !colour.colourName.trim())) {
      return 'Please enter a name for every base colour.'
    }

    if (colours.some((colour) => !colour.role)) {
      return 'Please assign a role to every base colour.'
    }

    if (colours.some((colour) => !VALID_HEX.test(colour.hex))) {
      return 'Please select a valid colour for every base colour.'
    }

    const hexValues = colours.map((colour) =>
      colour.hex.toUpperCase()
    )

    if (new Set(hexValues).size !== hexValues.length) {
      return 'Duplicate HEX values are not allowed in one palette.'
    }

    return null
  }

  // ==================================================
  // SAVE PALETTE
  // ==================================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const validationError = validateForm()

    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)

    try {
      // ----------------------------------------------
      // STEP 1: SAVE PALETTE AND BASE COLOURS
      // ----------------------------------------------

      const { data: paletteId, error: saveError } =
        await supabase.rpc('create_user_palette', {
          p_palette_name: paletteName.trim(),
          p_purpose: purpose.trim(),
          p_description: description.trim(),
          p_creation_source: aiPalette ? 'ai' : 'manual',
          p_colours: colours.map((colour) => ({
            colourName: colour.colourName.trim(),
            hex: colour.hex.toUpperCase(),
          })),
        })

      if (saveError) throw saveError

      if (!paletteId) {
        throw new Error(
          'Palette was saved, but its ID was not returned.'
        )
      }

      // ----------------------------------------------
      // STEP 2: RETRIEVE SAVED BASE COLOUR IDs
      // ----------------------------------------------

      const { data: savedColours, error: fetchError } =
        await supabase
          .from('base_colours')
          .select('id, hex')
          .eq('brand_palette_id', paletteId)

      if (fetchError) throw fetchError

      if (!savedColours || savedColours.length !== colours.length) {
        throw new Error(
          'Unable to retrieve all saved base colours.'
        )
      }

      // ----------------------------------------------
      // STEP 3: SAVE COLOUR ROLE ASSIGNMENTS
      // ----------------------------------------------

      const roleAssignments = colours.map((colour) => {
        const savedColour = savedColours.find(
          (item) =>
            item.hex.trim().toUpperCase() ===
            colour.hex.toUpperCase()
        )

        if (!savedColour) {
          throw new Error(
            `Could not find the saved colour ${colour.colourName}.`
          )
        }

        return {
          base_colour_id: savedColour.id,
          role_code: colour.role,
        }
      })

      const { error: roleError } = await supabase
        .from('base_colour_role_assignments')
        .insert(roleAssignments)

      if (roleError) throw roleError

      // ----------------------------------------------
      // STEP 4: SUCCESS
      // ----------------------------------------------

      setSuccess('Your palette has been saved successfully!')

      setTimeout(() => {
        navigate('/my-palettes')
      }, 1200)

    } catch (err) {
      console.error('Palette save failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save your palette. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">

      {/* ==============================================
          PAGE HEADING
      ============================================== */}

      <section>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <div className="rounded-3xl bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 px-7 py-7 md:px-9">

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Palette size={14} />
            BUILD YOUR COLLECTION
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Create a Palette
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Bring your colour ideas together. Add your favourite shades
            and create a palette of your own.
          </p>

        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ==============================================
            PALETTE DETAILS
        ============================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Palette Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Give your palette a name and tell us a little about it.
            </p>
          </div>

          <div className="space-y-5">

            {/* Palette Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                <span className="text-rose-500">*</span> Palette Name 
              </label>

              <input
                type="text"
                value={paletteName}
                onChange={(event) => setPaletteName(event.target.value)}
                placeholder="e.g. Sunset Dreams"
                maxLength={100}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {paletteName.length}/100
              </p>
            </div>

            {/* Purpose */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Purpose
                <span className="ml-2 font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <input
                type="text"
                value={purpose}
                onChange={(event) => setPurpose(event.target.value)}
                placeholder="e.g. Website branding, Interior design"
                maxLength={100}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {purpose.length}/100
              </p>
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
                <span className="ml-2 font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the inspiration behind your palette..."
                rows={3}
                maxLength={500}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {description.length}/500
              </p>
            </div>

          </div>
        </section>

        {/* ==============================================
            PALETTE PREVIEW
        ============================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

          <h2 className="text-lg font-semibold text-slate-900">
            Palette Preview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your colour combination updates as you make changes.
          </p>

          <div className="mt-5 flex h-24 overflow-hidden rounded-xl">
            {colours.map((colour) => (
              <div
                key={colour.id}
                className="flex-1 transition-colors duration-200"
                style={{
                  backgroundColor: VALID_HEX.test(colour.hex)
                    ? colour.hex
                    : '#E2E8F0',
                }}
                title={colour.hex}
              />
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-3">
            {colours.map((colour) => (
              <div
                key={colour.id}
                className="flex items-center gap-2 text-xs text-slate-500"
              >
                <span
                  className="h-3 w-3 rounded-full border border-slate-200"
                  style={{ backgroundColor: colour.hex }}
                />
                {colour.colourName || colour.hex}
              </div>
            ))}
          </div>

        </section>

        {/* ==============================================
            BASE COLOURS
        ============================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

          {/* Section Heading */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Base Colours
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select 2–5 colours and assign a role to each.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {colours.length}/{MAX_COLOURS} colours
            </span>

          </div>

          {/* Individual Colour Cards */}
          <div className="space-y-5">

            {colours.map((colour, index) => {
              const rgb = getRGB(colour.hex)
              const cmyk = getCMYK(colour.hex)

              return (
                <div
                  key={colour.id}
                  className="rounded-xl border border-slate-200 p-4 md:p-5"
                >

                  {/* --------------------------------------
                      COLOUR INPUTS
                  -------------------------------------- */}

                  <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-[76px_minmax(0,1fr)_minmax(180px,225px)_44px]">

                    {/* Colour Picker */}
                    <div>
                      <label
                        htmlFor={`colour-picker-${colour.id}`}
                        className="mb-2 block text-xs font-medium text-slate-600"
                      >
                        Colour
                      </label>

                      <div className="flex h-[54px] items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                        <input
                          id={`colour-picker-${colour.id}`}
                          type="color"
                          value={VALID_HEX.test(colour.hex)
                            ? colour.hex
                            : '#64748B'}
                          onChange={(event) =>
                            updateColour(
                              colour.id,
                              'hex',
                              event.target.value.toUpperCase()
                            )
                          }
                          className="h-full w-full cursor-pointer rounded-md border-0 bg-transparent p-0"
                          title="Choose a colour"
                        />
                      </div>
                    </div>

                    {/* Colour Name */}
                    <div>
                      <label
                        htmlFor={`colour-name-${colour.id}`}
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        <span className="text-rose-500">*</span> Colour Name
                      </label>

                      <input
                        id={`colour-name-${colour.id}`}
                        type="text"
                        value={colour.colourName}
                        onChange={(event) =>
                          updateColour(
                            colour.id,
                            'colourName',
                            event.target.value
                          )
                        }
                        placeholder={`Colour ${index + 1}`}
                        maxLength={60}
                        required
                        className="h-[54px] w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                      />
                    </div>

                    {/* Colour Role */}
                    <div>
                      <label
                        htmlFor={`colour-role-${colour.id}`}
                        className="mb-2 block text-sm font-medium text-slate-700"
                      >
                        <span className="text-rose-500">*</span> Colour Role
                      </label>

                      <select
                        id={`colour-role-${colour.id}`}
                        value={colour.role}
                        onChange={(event) =>
                          updateColour(
                            colour.id,
                            'role',
                            event.target.value
                          )
                        }
                        required
                        className="h-[54px] w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                      >
                        <option value="" disabled>
                          Select a role
                        </option>

                        {ROLE_OPTIONS.map((role) => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Remove Colour */}
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => removeColour(colour.id)}
                        disabled={colours.length <= MIN_COLOURS}
                        aria-label={`Remove Colour ${index + 1}`}
                        title={
                          colours.length <= MIN_COLOURS
                            ? 'At least two colours are required'
                            : 'Remove colour'
                        }
                        className="flex h-[46px] w-11 items-center justify-center rounded-xl border border-transparent text-slate-300 transition hover:border-rose-100 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                  </div>

                  {/* --------------------------------------
                      AUTOMATIC COLOUR VALUES
                  -------------------------------------- */}

                  <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">

                    {/* HEX */}
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        HEX
                      </p>

                      <p className="mt-1 font-mono text-sm font-semibold text-slate-800">
                        {VALID_HEX.test(colour.hex)
                          ? colour.hex.toUpperCase()
                          : '—'}
                      </p>
                    </div>

                    {/* RGB */}
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        RGB
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {rgb
                          ? `${rgb.r}, ${rgb.g}, ${rgb.b}`
                          : '—'}
                      </p>
                    </div>

                    {/* CMYK */}
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        CMYK
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {cmyk
                          ? `${cmyk.c}, ${cmyk.m}, ${cmyk.y}, ${cmyk.k}`
                          : '—'}
                      </p>
                    </div>

                  </div>

                  {/* --------------------------------------
                      SHADE CARD INFORMATION
                  -------------------------------------- */}

                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-5">

                    <p className="text-sm leading-6 text-slate-500">
                      Save the palette first to generate and edit this colour's Shade Card.
                    </p>

                  </div>

                </div>
              )
            })}

          </div>

          {/* Add Another Colour */}
          <button
            type="button"
            onClick={addColour}
            disabled={colours.length >= MAX_COLOURS}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-dashed border-violet-300 px-4 py-3 text-sm font-semibold text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={17} />
            Add another colour
          </button>

        </section>

        {/* ==============================================
            FORM FEEDBACK
        ============================================== */}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            <X size={17} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <Check size={17} />
            {success}
          </div>
        )}

        {/* ==============================================
            FORM ACTIONS
        ============================================== */}

        <div className="flex flex-wrap justify-end gap-3">

          <button
            type="button"
            onClick={() => window.history.back()}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={17} />
            {saving ? 'Saving...' : 'Save Palette'}
          </button>

        </div>

      </form>
    </div>
  )
}

export default CreatePalette
