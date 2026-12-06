
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Palette, CalendarDays } from 'lucide-react'
import { supabase } from '../../services/Supabase'

type ShadeColour = {
  id: string
  shade_type: 'L' | 'D'
  level: number
  shade_name: string | null
  hex: string
  curated_shade_purposes: {
    purpose_code: string
  }[]
}

type ShadeCard = {
  id: string
  algorithm_version: string | null
  generated_at: string | null
  is_customized: boolean
  curated_shade_colours: ShadeColour[]
}

type BaseColour = {
  id: string
  colour_name: string
  hex: string
  curated_base_colour_roles: {
    role_code: string
  }[]
  curated_shade_cards: ShadeCard | ShadeCard[] | null
}

type PaletteData = {
  id: string
  palette_name: string
  description: string | null
  suggested_use: string | null
  published_at: string | null
  base_colours: BaseColour[]
}

function getShadeCard(colour: BaseColour) {
  const cards = colour.curated_shade_cards

  return Array.isArray(cards) ? cards[0] ?? null : cards
}

function CuratedPaletteDetails() {
  const { id } = useParams()
  const location = useLocation()

  const backPath = location.state?.from || '/discover'

  const backLabel =
    backPath === '/favourites'
      ? 'Back to Favourites'
      : 'Back to Discover'
  const [palette, setPalette] = useState<PaletteData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchPalette() {
      if (!id) {
        setError('Palette not found.')
        setLoading(false)
        return
      }

      const { data, error: fetchError } = await supabase
        .from('curated_palettes')
        .select(`
          id,
          palette_name,
          description,
          suggested_use,
          published_at,
          base_colours:curated_base_colours (
            id,
            colour_name,
            hex,
            curated_base_colour_roles (
              role_code
            ),
            curated_shade_cards (
              id,
              algorithm_version,
              generated_at,
              is_customized,
              curated_shade_colours (
                id,
                shade_type,
                level,
                shade_name,
                hex,
                curated_shade_purposes (
                  purpose_code
                )
              )
            )
          )
        `)
        .eq('id', id)
        .eq('status', 'published')
        .single()

      if (!active) return

      if (fetchError || !data) {
        console.error('Curated palette fetch error:', fetchError)
        setError('Unable to find this published palette.')
      } else {
        setPalette(data as unknown as PaletteData)
      }

      setLoading(false)
    }

    fetchPalette()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading curated palette...
      </div>
    )
  }

  if (error || !palette) {
    return (
      <div className="space-y-4 py-12 text-center">
        <p className="text-slate-600">
          {error || 'Palette not found.'}
        </p>

        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-sm font-medium text-violet-600"
        >
          <ArrowLeft size={16} />
          Back to Discover
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Link
        to={backPath}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-violet-600"
      >
        <ArrowLeft size={16} />
        {backLabel}
      </Link>


      {/* CURATED PALETTE HEADER */}

      <section className="rounded-2xl bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-100 p-6 sm:p-8">

        <div className="min-w-0">

          <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-purple-700">
            <Palette size={15} />
            Curated Collection
          </div>

          <h1 className="mt-4 break-words text-3xl font-bold text-slate-900">
            {palette.palette_name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">

            {palette.published_at && (
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                Published {new Date(palette.published_at).toLocaleDateString()}
              </span>
            )}

            <span>
              {palette.base_colours.length} base colours
            </span>

          </div>

        </div>

        {/* PURPOSE AND DESCRIPTION */}

        <div className="mt-6 grid gap-4 border-t border-purple-200/70 pt-5 sm:grid-cols-2">

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Purpose
            </label>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {palette.suggested_use || 'Not specified'}
            </p>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Description
            </label>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {palette.description || 'Not specified'}
            </p>
          </div>

        </div>

      </section>

      {/* Base Colours */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Base Colours
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Explore each colour and its generated shade variations.
          </p>
        </div>

        {palette.base_colours.map((colour) => {
          const role =
            colour.curated_base_colour_roles?.[0]?.role_code

          const card = getShadeCard(colour)

          const shades = [...(card?.curated_shade_colours ?? [])].sort(
            (a, b) => {
              if (a.shade_type !== b.shade_type) {
                return a.shade_type === 'L' ? -1 : 1
              }
              return a.level - b.level
            }
          )

          return (
            <article
              key={colour.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* Base Colour Header */}
              <div className="flex flex-wrap items-center gap-4 p-5">
                <div
                  className="h-20 w-20 shrink-0 rounded-xl border border-black/5"
                  style={{ backgroundColor: colour.hex }}
                />

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">
                    {colour.colour_name}
                  </h3>

                  <p className="mt-1 font-mono text-sm text-slate-500">
                    {colour.hex.toUpperCase()}
                  </p>

                  {role && (
                    <span className="mt-2 inline-block rounded-full bg-violet-50 px-3 py-1 text-xs font-medium capitalize text-violet-700">
                      {role}
                    </span>
                  )}
                </div>
              </div>

              {/* Shade Card */}
              <div className="border-t border-slate-100 p-5">
                <h4 className="mb-4 text-sm font-semibold text-slate-700">
                  Shade Variations
                </h4>

                {shades.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8">
                    {shades.map((shade) => (
                      <div key={shade.id} className="min-w-0">
                        <div
                          className="h-16 rounded-lg border border-black/5"
                          style={{ backgroundColor: shade.hex }}
                          title={shade.hex}
                        />

                        <p className="mt-2 truncate text-xs font-semibold text-slate-700">
                          {shade.shade_name ||
                            `${shade.shade_type}${shade.level}`}
                        </p>

                        <p className="truncate font-mono text-[10px] text-slate-400">
                          {shade.hex.toUpperCase()}
                        </p>

                        {shade.curated_shade_purposes?.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {shade.curated_shade_purposes.map((purpose) => (
                              <span
                                key={purpose.purpose_code}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500"
                              >
                                {purpose.purpose_code.replace(/_/g, ' ')}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">
                    No shade variations available.
                  </p>
                )}
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}

export default CuratedPaletteDetails
