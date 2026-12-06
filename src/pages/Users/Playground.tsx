
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  FlaskConical,
  Palette,
  Sparkles,
  Layers3,
  AlertCircle,
} from 'lucide-react'
import { ChevronDown } from 'lucide-react';

import { supabase } from '../../services/Supabase'
import { useAuth } from '../../hooks/useAuth'
import ColourCombinationStudio from '../../components/ColourCombinationStudio'

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type ShadeColourRecord = {
  id: string
  shade_type: 'L' | 'D'
  level: number
  shade_name: string | null
  hex: string
  usage_role: string | null
}

type ShadeCardRecord = {
  id: string
  base_colour_id: string
  is_customized: boolean
  shade_colours: ShadeColourRecord[]
}

type BaseColourRecord = {
  id: string
  colour_name: string
  hex: string
  base_colour_role_assignments: {
    role_code: string
  }[]
  shade_cards: ShadeCardRecord[] | ShadeCardRecord | null
}

type PaletteRecord = {
  id: string
  palette_name: string
  base_colours: BaseColourRecord[]
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

function Playground() {
  const { user } = useAuth()
  const [shadeLibraryOpen, setShadeLibraryOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams()

  const [palettes, setPalettes] = useState<PaletteRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const selectedPaletteId = searchParams.get('palette') || ''

  // --------------------------------------------------
  // FETCH USER PALETTES WITH SHADE CARDS
  // --------------------------------------------------

  useEffect(() => {
    let active = true

    async function fetchPalettes() {
      if (!user) {
        setPalettes([])
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const { data, error: fetchError } = await supabase
        .from('brand_palettes')
        .select(`
          id,
          palette_name,
          base_colours (
              id,
              colour_name,
              hex,
              base_colour_role_assignments (
                role_code
          ),
          shade_cards (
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
            )
          )
        `)
        .eq('owner_user_id', user.id)
        .order('created_at', { ascending: false })

      if (!active) return

      if (fetchError) {
        console.error('Unable to fetch Playground palettes:', fetchError.message)
        setError('Unable to load your palettes. Please try again.')
      } else {
        setPalettes((data ?? []) as PaletteRecord[])
      }

      setLoading(false)
    }

    fetchPalettes()

    return () => {
      active = false
    }
  }, [user])

  // --------------------------------------------------
  // SELECTED PALETTE
  // --------------------------------------------------
  const selectedPalette = useMemo(
    () => palettes.find((palette) => palette.id === selectedPaletteId) ?? null,
    [palettes, selectedPaletteId]
  )

  // --------------------------------------------------
  // NORMALISE SHADE CARD DATA
  // --------------------------------------------------
  const baseColours = useMemo(() => {
    if (!selectedPalette) return []

    return selectedPalette.base_colours.map((colour) => ({
      id: colour.id,
      colourName: colour.colour_name,
      hex: colour.hex,
      roles: colour.base_colour_role_assignments?.map(
        (assignment) => assignment.role_code
      ) ?? [],
    }))
  }, [selectedPalette])

  const shadeCards = useMemo((): ShadeCardRecord[] => {
    if (!selectedPalette) return []
    return selectedPalette.base_colours.flatMap((colour) => {
      const cards = colour.shade_cards

      if (!cards) return []

      return Array.isArray(cards) ? cards : [cards]
    })
  }, [selectedPalette])

  // --------------------------------------------------
  // PALETTE SELECTION
  // --------------------------------------------------
  function handlePaletteChange(paletteId: string) {
    if (paletteId) {
      setSearchParams({ palette: paletteId })
    } else {
      setSearchParams({})
    }
  }

  // --------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------
  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">
          Preparing your Playground...
        </p>
      </div>
    )
  }

  // --------------------------------------------------
  // ERROR STATE
  // --------------------------------------------------
  if (error) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <AlertCircle size={20} />
        {error}
      </div>
    )
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="space-y-7">

      {/* PAGE HEADING */}
      <section className="relative overflow-hidden rounded-3xl bg-[linear-gradient(110deg,#E8D5FF_0%,#EDE1FF_45%,#DCE0FF_100%)] px-7 py-8 md:px-10 md:py-9">
        <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-700">
            <FlaskConical size={14} />
            YOUR CREATIVE SPACE
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Colour Playground
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Experiment with your brand colours, explore your generated shades
            and discover combinations for different design applications.
          </p>
        </div>
      </section>

      {/* PALETTE SELECTOR */}
      <div className="flex items-center gap-2">
        <Palette size={19} className="text-violet-600" />
        <h2 className="text-lg font-semibold text-slate-900">
          Choose a Brand Palette
        </h2>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="mt-1 text-sm text-slate-600">
          Select a palette to explore its colours and generated shades.
        </p>
        <select
          value={selectedPaletteId}
          onChange={(event) => handlePaletteChange(event.target.value)}
          className="mt-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100 sm:max-w-lg"
        >
          <option value="">
            Select a palette
          </option>
          {palettes.map((palette) => (
            <option key={palette.id} value={palette.id}>
              {palette.palette_name}
            </option>
          ))}
        </select>
        {palettes.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            You haven't created any palettes yet.
          </p>
        )}
      </section>

      {/* NO PALETTE SELECTED */}
      {!selectedPalette && (
        <section className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Sparkles size={27} />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Your creative space awaits
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Choose a brand palette above to view its colours, explore your
            shade library and create colour combinations.
          </p>
        </section>
      )}

      {/* SELECTED PALETTE CONTENT */}
      {selectedPalette && (
        <>

          {/* PALETTE OVERVIEW */}
          <section className="space-y-4">
            {/* SECTION HEADING */}
            <div className="flex items-center gap-2">
              <FlaskConical size={19} className="text-violet-600" />

              <h2 className="text-lg font-semibold text-slate-900">
                Your Base Colours
              </h2>

              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {baseColours.length} colours
              </span>
            </div>

            {/* PALETTE OVERVIEW CARD */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">
                  {selectedPalette.palette_name}
                </h2>

                <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                  Selected Palette
                </span>
              </div>

              {baseColours.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                  <p className="text-sm text-slate-500">
                    No base colours found.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {baseColours.map((colour) => (
                    <article
                      key={colour.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                    >
                      {/* COLOUR PREVIEW */}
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
                          {colour.hex.toUpperCase()}
                        </span>
                      </div>

                      {/* COLOUR ROLES */}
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
                                {role.replace(/[-_]/g, ' ')}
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
          </section>

          {/* SHADE CARDS */}
          <section className="space-y-6">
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
                  {shadeCards.length} cards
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
              <div className="space-y-6">
                {baseColours.map((colour) => {
                  const card = shadeCards.find(
                    (item) => item.base_colour_id === colour.id
                  );

                  const shades = [...(card?.shade_colours ?? [])].sort(
                    (a, b) => {
                      if (a.shade_type !== b.shade_type) {
                        return a.shade_type === 'L' ? -1 : 1;
                      }

                      return a.level - b.level;
                    }
                  );

                  return (
                    <article
                      key={colour.id}
                      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="h-9 w-9 shrink-0 rounded-lg border border-black/10"
                            style={{ backgroundColor: colour.hex }}
                          />

                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-slate-900">
                              {colour.colourName}
                            </h3>

                            <p className="text-xs text-slate-500">
                              {shades.length} shades
                            </p>
                          </div>
                        </div>

                        {card?.is_customized && (
                          <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                            Customized
                          </span>
                        )}
                      </div>

                      {shades.length > 0 ? (
                        <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
                          {shades.map((shade) => (
                            <div key={shade.id} className="w-29 shrink-0">
                              <div
                                className="flex h-16 items-end rounded-lg border border-black/5 p-2"
                                style={{ backgroundColor: shade.hex }}
                              >
                                <span className="rounded bg-black/20 px-1.5 py-0.5 font-mono text-[10px] text-white">
                                  {shade.hex.toUpperCase()}
                                </span>
                              </div>

                              <p className="mt-2 truncate text-center text-xs font-medium text-slate-700">
                                {shade.shade_name}
                              </p>

                              {shade.usage_role && (
                                <p className="mt-0.5 truncate text-[10px] text-slate-400">
                                  {shade.usage_role}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                          No shade card has been generated for this colour yet.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* COLOUR COMBINATION STUDIO */}

          <div className="border-t border-slate-200 pt-7">

            <ColourCombinationStudio
              baseColours={baseColours}
              shadeCards={shadeCards}
              paletteId={selectedPalette.id}
            />

          </div>

        </>
      )}

    </div>
  )
}

export default Playground
