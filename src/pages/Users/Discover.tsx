
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Heart,
  Compass,
  Palette,
  X,
  ChevronDown,
  Check,
} from 'lucide-react'

import { supabase } from '../../services/Supabase'
import { useAuth } from '../../hooks/useAuth'

type CategoryType = 'colour_family' | 'industry' | 'mood' | 'style'

type DiscoverCategory = {
  id: string
  category_type: CategoryType
  code: string
  label: string
  is_active: boolean
}

type PaletteCategory = {
  discover_categories: DiscoverCategory | DiscoverCategory[] | null
}

type BaseColour = {
  id: string
  colour_name: string
  hex: string
}

type CuratedPalette = {
  id: string
  palette_name: string
  description: string | null
  suggested_use: string | null
  created_at: string
  published_at: string | null
  base_colours: BaseColour[]
  curated_palette_categories: PaletteCategory[]
}

type SelectedFilters = Record<CategoryType, string[]>

const CATEGORY_GROUPS: {
  type: CategoryType
  label: string
  shortLabel: string
}[] = [
    { type: 'colour_family', label: 'Colour Family', shortLabel: 'Family' },
    { type: 'industry', label: 'Industry', shortLabel: 'Industry' },
    { type: 'mood', label: 'Mood', shortLabel: 'Mood' },
    { type: 'style', label: 'Style', shortLabel: 'Style' },
  ]

const EMPTY_FILTERS: SelectedFilters = {
  colour_family: [],
  industry: [],
  mood: [],
  style: [],
}

const COLOUR_COUNTS = ['2', '3', '4', '5']

function getCategories(palette: CuratedPalette): DiscoverCategory[] {
  return (palette.curated_palette_categories ?? []).flatMap((item) => {
    const category = item.discover_categories

    if (!category) return []
    return Array.isArray(category) ? category : [category]
  })
}

function Discover() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [palettes, setPalettes] = useState<CuratedPalette[]>([])
  const [categories, setCategories] = useState<DiscoverCategory[]>([])
  const [favourites, setFavourites] = useState<string[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<SelectedFilters>(EMPTY_FILTERS)
  const [colourCount, setColourCount] = useState('')
  const [favouriteBusy, setFavouriteBusy] = useState<string[]>([])

  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function fetchDiscoverData() {
      if (!user) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const [paletteResult, categoryResult, favouriteResult] =
        await Promise.all([
          supabase
            .from('curated_palettes')
            .select(`
              id,
              palette_name,
              description,
              suggested_use,
              created_at,
              published_at,
              base_colours:curated_base_colours (
                id,
                colour_name,
                hex
              ),
              curated_palette_categories (
                discover_categories (
                  id,
                  category_type,
                  code,
                  label,
                  is_active
                )
              )
            `)
            .eq('status', 'published')
            .order('published_at', { ascending: false }),

          supabase
            .from('discover_categories')
            .select('id, category_type, code, label, is_active')
            .eq('is_active', true)
            .order('label', { ascending: true }),

          supabase
            .from('favourites')
            .select('curated_palette_id')
            .eq('user_id', user.id),
        ])

      if (!active) return

      if (paletteResult.error) {
        console.error('Discover palettes error:', paletteResult.error)
        setError('Unable to load Discover palettes. Please try again.')
      } else {
        setPalettes((paletteResult.data ?? []) as CuratedPalette[])
      }

      if (categoryResult.error) {
        console.error('Discover categories error:', categoryResult.error)
      } else {
        setCategories((categoryResult.data ?? []) as DiscoverCategory[])
      }

      if (favouriteResult.error) {
        console.error('Favourites error:', favouriteResult.error)
      } else {
        setFavourites(
          (favouriteResult.data ?? []).map(
            (item) => item.curated_palette_id
          )
        )
      }

      setLoading(false)
    }

    fetchDiscoverData()

    return () => {
      active = false
    }
  }, [user])

  const filteredPalettes = useMemo(() => {
    return palettes.filter((palette) => {
      const searchValue = search.trim().toLowerCase()

      const matchesSearch =
        !searchValue ||
        palette.palette_name.toLowerCase().includes(searchValue) ||
        (palette.description ?? '').toLowerCase().includes(searchValue) ||
        (palette.suggested_use ?? '').toLowerCase().includes(searchValue)

      if (!matchesSearch) return false

      const matchesColourCount =
        !colourCount ||
        palette.base_colours.length === Number(colourCount)

      if (!matchesColourCount) return false

      const paletteCategories = getCategories(palette)

      const matchesCategories = CATEGORY_GROUPS.every(({ type }) => {
        const selected = filters[type]

        if (selected.length === 0) return true

        return paletteCategories.some(
          (category) =>
            category.category_type === type &&
            selected.includes(category.id)
        )
      })

      return matchesCategories
    })
  }, [palettes, search, filters, colourCount])

  function toggleFilter(type: CategoryType, categoryId: string) {
    setFilters((current) => {
      const selected = current[type]

      return {
        ...current,
        [type]: selected.includes(categoryId)
          ? selected.filter((id) => id !== categoryId)
          : [...selected, categoryId],
      }
    })
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
    setColourCount('')
    setSearch('')
    setOpenDropdown(null)
  }

  async function toggleFavourite(paletteId: string) {
    if (!user || favouriteBusy.includes(paletteId)) return

    setFavouriteBusy((current) => [...current, paletteId])
    setError('')

    const isFavourite = favourites.includes(paletteId)

    try {
      if (isFavourite) {
        const { error: deleteError } = await supabase
          .from('favourites')
          .delete()
          .eq('user_id', user.id)
          .eq('curated_palette_id', paletteId)

        if (deleteError) throw deleteError

        setFavourites((current) =>
          current.filter((id) => id !== paletteId)
        )
      } else {
        const { error: insertError } = await supabase
          .from('favourites')
          .insert({
            user_id: user.id,
            curated_palette_id: paletteId,
          })

        if (insertError) throw insertError

        setFavourites((current) => [...current, paletteId])
      }
    } catch (err) {
      console.error('Favourite update failed:', err)
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update favourite.'
      )
    } finally {
      setFavouriteBusy((current) =>
        current.filter((id) => id !== paletteId)
      )
    }
  }

  const activeFilterCount =
    Object.values(filters).reduce(
      (total, selected) => total + selected.length,
      0
    ) + (colourCount ? 1 : 0)

  const selectedCategoryCount = (type: CategoryType) =>
    filters[type].length

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-100 via-violet-50 to-purple-100 px-7 py-7 md:px-10">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-violet-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />

        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-700">
            <Compass size={14} />
            EXPLORE COLOUR INSPIRATION
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Discover Palettes
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Explore curated colour combinations, find inspiration
            for your next project and save the palettes you love.
          </p>
        </div>
      </section>

      {/* Search */}
      <section className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
        <Search size={19} className="shrink-0 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search palettes, moods or uses..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </section>

      {/* Individual Filter Dropdowns */}
      <section className="flex flex-wrap items-center gap-3">
        {/* Colours Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() =>
              setOpenDropdown((current) =>
                current === 'colours' ? null : 'colours'
              )
            }
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${openDropdown === 'colours' || colourCount
                ? 'border-violet-400 bg-violet-50 text-violet-700'
                : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
              }`}
          >
            Colours
            {colourCount && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] text-white">
                1
              </span>
            )}
            <ChevronDown
              size={15}
              className={`transition-transform ${openDropdown === 'colours' ? 'rotate-180' : ''
                }`}
            />
          </button>

          {openDropdown === 'colours' && (
            <div className="absolute left-0 top-full z-30 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Number of Colours
              </p>

              {COLOUR_COUNTS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() =>
                    setColourCount((current) =>
                      current === count ? '' : count
                    )
                  }
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-violet-50"
                >
                  {count} Colours
                  {colourCount === count && (
                    <Check size={16} className="text-violet-600" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Category Dropdowns */}
        {CATEGORY_GROUPS.map((group) => {
          const groupCategories = categories.filter(
            (category) => category.category_type === group.type
          )

          const isOpen = openDropdown === group.type
          const selectedCount = selectedCategoryCount(group.type)

          return (
            <div key={group.type} className="relative">
              <button
                type="button"
                onClick={() =>
                  setOpenDropdown((current) =>
                    current === group.type ? null : group.type
                  )
                }
                className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${isOpen || selectedCount > 0
                    ? 'border-violet-400 bg-violet-50 text-violet-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                  }`}
              >
                {group.shortLabel}

                {selectedCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] text-white">
                    {selectedCount}
                  </span>
                )}

                <ChevronDown
                  size={15}
                  className={`transition-transform ${isOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>

              {isOpen && (
                <div className="absolute left-0 top-full z-30 mt-2 max-h-72 w-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {group.label}
                    </p>

                    {selectedCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((current) => ({
                            ...current,
                            [group.type]: [],
                          }))
                        }
                        className="text-xs font-medium text-violet-600 hover:text-violet-800"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {groupCategories.map((category) => {
                    const isSelected = filters[group.type].includes(
                      category.id
                    )

                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() =>
                          toggleFilter(group.type, category.id)
                        }
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-violet-50"
                      >
                        {category.label}

                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded border ${isSelected
                              ? 'border-violet-600 bg-violet-600 text-white'
                              : 'border-slate-300'
                            }`}
                        >
                          {isSelected && <Check size={12} />}
                        </span>
                      </button>
                    )
                  })}

                  {groupCategories.length === 0 && (
                    <p className="px-3 py-4 text-sm text-slate-400">
                      No options available.
                    </p>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {/* Clear Filters */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={15} />
            Clear filters
          </button>
        )}
      </section>

      {/* Results Heading */}
      <section className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Explore Collections
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Find a colour combination that fits your vision.
          </p>
        </div>

        {!loading && (
          <span className="text-sm text-slate-500">
            {filteredPalettes.length}{' '}
            {filteredPalettes.length === 1 ? 'palette' : 'palettes'}
          </span>
        )}
      </section>

      {/* Loading */}
      {loading && (
        <section className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <p className="text-sm text-slate-500">
            Loading curated palettes...
          </p>
        </section>
      )}

      {/* Error */}
      {!loading && error && (
        <section className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </section>
      )}

      {/* Palette Cards */}
      {!loading && !error && filteredPalettes.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredPalettes.map((palette) => {
            const isFavourite = favourites.includes(palette.id)

            return (
              <article
                key={palette.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
              >
                {/* Colour Preview */}
                <div className="relative flex h-16 overflow-hidden rounded-t-xl">
                  {palette.base_colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="group/colour relative flex-1"
                      style={{ backgroundColor: colour.hex }}
                      title={`${colour.colour_name} — ${colour.hex}`}
                    >
                      <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 rounded-md bg-slate-900/80 px-2 py-1 text-[10px] font-medium text-white opacity-0 transition group-hover/colour:opacity-100">
                        {colour.hex.toUpperCase()}
                      </span>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => toggleFavourite(palette.id)}
                    disabled={favouriteBusy.includes(palette.id)}
                    aria-label={
                      isFavourite
                        ? 'Remove from favourites'
                        : 'Add to favourites'
                    }
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm transition hover:scale-105 hover:text-rose-600 disabled:opacity-50"
                  >
                    <Heart
                      size={16}
                      fill={isFavourite ? 'currentColor' : 'none'}
                      className={isFavourite ? 'text-rose-500' : ''}
                    />
                  </button>
                </div>

                {/* Palette Information */}
                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {palette.palette_name}
                    </h3>

                    <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                      {palette.description ||
                        'Explore this curated colour combination.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {getCategories(palette).slice(0, 4).map((category) => (
                      <span
                        key={category.id}
                        className="rounded-full bg-violet-50 px-2 py-1 text-[10px] font-medium text-violet-700"
                      >
                        {category.label}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">
                      {palette.base_colours.length}{' '}
                      {palette.base_colours.length === 1 ? 'colour' : 'colours'}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/discover/${palette.id}`, {
                          state: { from: '/discover' },
                        })
                      }
                      className="text-xs font-semibold text-violet-600 hover:text-violet-800"
                    >
                      View Palette →
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredPalettes.length === 0 && (
        <section className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Palette size={30} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900">
            {palettes.length === 0
              ? 'Something colourful is on its way!'
              : 'No matching palettes found'}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {palettes.length === 0
              ? 'Our curated palette collection is being prepared. Check back soon for fresh colour inspiration.'
              : 'Try changing your search or removing some filters to explore more palettes.'}
          </p>

          {palettes.length > 0 && activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Clear all filters
            </button>
          )}
        </section>
      )}
    </div>
  )
}

export default Discover
