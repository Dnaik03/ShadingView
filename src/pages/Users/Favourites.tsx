
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Heart,
  Compass,
  ArrowRight,
  Copy,
  Trash2,
  Loader2,
  X,
  Check,
} from 'lucide-react'

import { supabase } from '../../services/Supabase'
import { useAuth } from '../../hooks/useAuth'

// ==================================================
// TYPES
// ==================================================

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
  published_at: string | null
  base_colours: BaseColour[]
}

type FavouriteRecord = {
  curated_palette_id: string
  curated_palettes: CuratedPalette | CuratedPalette[] | null
}

// ==================================================
// MAIN COMPONENT
// ==================================================

function Favourites() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [palettes, setPalettes] = useState<CuratedPalette[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyIds, setBusyIds] = useState<string[]>([])
  const [success, setSuccess] = useState('')

  // ==================================================
  // FETCH FAVOURITES
  // ==================================================

  const fetchFavourites = useCallback(async () => {
    if (!user) {
      setPalettes([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    const { data, error: fetchError } = await supabase
      .from('favourites')
      .select(`
        curated_palette_id,
        curated_palettes (
          id,
          palette_name,
          description,
          suggested_use,
          published_at,
          base_colours:curated_base_colours (
            id,
            colour_name,
            hex
          )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (fetchError) {
      console.error('Favourites fetch error:', fetchError)
      setError('Unable to load your favourites. Please try again.')
      setLoading(false)
      return
    }

    const favouritePalettes = (data ?? [])
      .map((record) => {
        const paletteRecord =
          (record as unknown as FavouriteRecord).curated_palettes

        return Array.isArray(paletteRecord)
          ? paletteRecord[0]
          : paletteRecord
      })
      .filter(
        (palette): palette is CuratedPalette =>
          palette !== null && palette !== undefined
      )

    setPalettes(favouritePalettes)
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchFavourites()
  }, [fetchFavourites])

  // ==================================================
  // REMOVE FAVOURITE
  // ==================================================

  async function removeFavourite(paletteId: string) {
    if (!user || busyIds.includes(paletteId)) return

    setBusyIds((current) => [...current, paletteId])
    setError('')
    setSuccess('')

    try {
      const { error: deleteError } = await supabase
        .from('favourites')
        .delete()
        .eq('user_id', user.id)
        .eq('curated_palette_id', paletteId)

      if (deleteError) throw deleteError

      // Record removal event

      setPalettes((current) =>
        current.filter((palette) => palette.id !== paletteId)
      )

      setSuccess('Palette removed from your favourites.')
    } catch (err) {
      console.error('Remove favourite failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove this favourite.'
      )
    } finally {
      setBusyIds((current) =>
        current.filter((id) => id !== paletteId)
      )
    }
  }

  // ==================================================
  // COPY CURATED PALETTE
  // ==================================================

  async function usePalette(paletteId: string) {
    if (!user || busyIds.includes(paletteId)) return

    setBusyIds((current) => [...current, paletteId])
    setError('')
    setSuccess('')

    try {
      const { data: newPaletteId, error: copyError } =
        await supabase.rpc('copy_curated_palette_to_user', {
          p_curated_palette_id: paletteId,
        })

      if (copyError) throw copyError

      if (!newPaletteId) {
        throw new Error('The copied palette ID was not returned.')
      }

      setSuccess('Palette added to My Palettes successfully!')

      navigate('/my-palettes', {
        state: {
          copiedPaletteId: newPaletteId,
        },
      })
    } catch (err) {
      console.error('Palette copy failed:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to copy this palette. Please try again.'
      )
    } finally {
      setBusyIds((current) =>
        current.filter((id) => id !== paletteId)
      )
    }
  }

  // ==================================================
  // RENDER
  // ==================================================

  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-100 via-pink-50 to-violet-100 px-7 py-7 md:px-10">

        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-rose-300/30 blur-3xl" />

        <div className="relative z-10">

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-rose-700">
            <Heart size={14} fill="currentColor" />
            YOUR PERSONAL COLLECTION
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
            Favourite Palettes
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 md:text-base">
            Keep your favourite colour inspirations close.
            Explore them again or make an editable copy for your
            own collection.
          </p>

        </div>
      </section>

      {/* FEEDBACK */}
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

      {/* RESULTS HEADING */}
      <section className="flex flex-wrap items-center justify-between gap-2">

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Saved Collections
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Palettes you've saved from Discover.
          </p>
        </div>

        {!loading && (
          <span className="text-sm text-slate-500">
            {palettes.length}{' '}
            {palettes.length === 1 ? 'palette' : 'palettes'}
          </span>
        )}

      </section>

      {/* LOADING */}
      {loading && (
        <section className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <Loader2 size={19} className="animate-spin" />
            Loading your favourites...
          </div>
        </section>
      )}

      {/* PALETTE CARDS */}
      {!loading && palettes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {palettes.map((palette) => {
            const isBusy = busyIds.includes(palette.id)

            return (
              <article
                key={palette.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
              >

                {/* COLOUR PREVIEW */}
                <div className="relative flex h-32 overflow-hidden">

                  {palette.base_colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="group/colour relative flex-1"
                      style={{ backgroundColor: colour.hex }}
                      title={`${colour.colour_name} — ${colour.hex}`}
                    >
                      <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-md bg-slate-900/80 px-2 py-1 text-[10px] font-medium text-white opacity-0 transition group-hover/colour:opacity-100">
                        {colour.hex.toUpperCase()}
                      </span>
                    </div>
                  ))}

                  {/* REMOVE FAVOURITE */}
                  <button
                    type="button"
                    onClick={() => removeFavourite(palette.id)}
                    disabled={isBusy}
                    aria-label="Remove from favourites"
                    title="Remove favourite"
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-sm transition hover:scale-105 hover:bg-white disabled:opacity-50"
                  >
                    {isBusy ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <Heart size={18} fill="currentColor" />
                    )}
                  </button>

                </div>

                {/* PALETTE INFORMATION */}
                <div className="space-y-3 p-4">

                  <div>
                    <h3 className="truncate font-semibold text-slate-900">
                      {palette.palette_name}
                    </h3>

                    <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                      {palette.description ||
                        'Explore this curated colour combination.'}
                    </p>
                  </div>

                  {palette.suggested_use && (
                    <p className="text-xs text-violet-600">
                      Purpose: {palette.suggested_use}
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">

                    <span className="text-xs text-slate-400">
                      {palette.base_colours.length} colours
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/discover/${palette.id}`, {
                          state: { from: '/favourites' },
                        })
                      }
                      className="text-xs font-semibold text-violet-600 hover:text-violet-800"
                    >
                      View Palette
                      <ArrowRight
                        size={13}
                        className="ml-1 inline"
                      />
                    </button>

                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-2 border-t border-slate-100 pt-3">

                    <button
                      type="button"
                      onClick={() => usePalette(palette.id)}
                      disabled={isBusy}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Copy size={15} />
                      )}

                      Use Palette
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFavourite(palette.id)}
                      disabled={isBusy}
                      aria-label="Remove palette"
                      title="Remove from favourites"
                      className="flex h-9 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>
              </article>
            )
          })}

        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && palettes.length === 0 && !error && (
        <section className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">

          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
            <Heart size={30} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900">
            No favourites yet
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            Save palettes you love from Discover. They'll appear
            here so you can revisit them or add an editable copy
            to your collection.
          </p>

          <button
            type="button"
            onClick={() => navigate('/discover')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Compass size={17} />
            Explore Discover
          </button>

        </section>
      )}

    </div>
  )
}

export default Favourites
