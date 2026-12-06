
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CreatePaletteModal from '../../components/CreatePaletteModal'
import {
  Palette,
  Heart,
  Layers,
  Plus,
  ArrowRight,
  Sparkles,
  Compass,
  Copy,
  Check,
  Paintbrush,
  ArrowUpRight,
  Shapes,
  Lightbulb,
  Shuffle,
} from 'lucide-react'

import { supabase } from '../../services/Supabase'
import { useAuth } from '../../hooks/useAuth'

interface DashboardPalette {
  id: string
  palette_name: string
  created_at: string
  base_colours: {
    id: string
    hex: string
    shade_cards: { id: string } | { id: string }[] | null
  }[]
}

function hasShadeCards(
  colour: DashboardPalette['base_colours'][number]
) {
  const cards = colour.shade_cards
  return Array.isArray(cards) ? cards.length > 0 : cards !== null
}

const inspirationPalettes = [
  {
    name: 'Soft Daydream',
    mood: 'Soft, warm and a little dreamy.',
    colours: [
      { hex: '#B8A4E8', name: 'Soft Lilac' },
      { hex: '#F4B8A8', name: 'Peach Bloom' },
      { hex: '#F5D98E', name: 'Buttercream' },
      { hex: '#A9D6C5', name: 'Sage Mist' },
      { hex: '#8296C9', name: 'Blue Hour' },
    ],
  },
  {
    name: 'Coastal Calm',
    mood: 'Inspired by quiet shores and ocean air.',
    colours: [
      { hex: '#315C70', name: 'Deep Ocean' },
      { hex: '#80B6B0', name: 'Sea Glass' },
      { hex: '#D2E5D8', name: 'Salt Breeze' },
      { hex: '#EBCBA7', name: 'Warm Sand' },
      { hex: '#F2A98B', name: 'Coral Glow' },
    ],
  },
  {
    name: 'Sunday Market',
    mood: 'A playful mix of fresh and cheerful tones.',
    colours: [
      { hex: '#E87962', name: 'Papaya' },
      { hex: '#F2C66D', name: 'Marigold' },
      { hex: '#9BBF91', name: 'Olive Leaf' },
      { hex: '#D7A9C6', name: 'Rose Petal' },
      { hex: '#667CA5', name: 'Denim Blue' },
    ],
  },
  {
    name: 'Midnight Garden',
    mood: 'Deep, mysterious and beautifully balanced.',
    colours: [
      { hex: '#343B55', name: 'Midnight' },
      { hex: '#697D70', name: 'Forest' },
      { hex: '#B4A0BD', name: 'Dusty Mauve' },
      { hex: '#D9B88F', name: 'Antique Gold' },
      { hex: '#E8D9C7', name: 'Ivory' },
    ],
  },
]

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [palettes, setPalettes] = useState<DashboardPalette[]>([])
  const [totalPalettes, setTotalPalettes] = useState(0)
  const [palettesWithShades, setPalettesWithShades] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copiedHex, setCopiedHex] = useState('')
  const [inspirationIndex, setInspirationIndex] = useState(0)
  const [totalFavourites, setTotalFavourites] = useState(0)

  const currentInspiration = inspirationPalettes[inspirationIndex]

  const fullName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'there'

  const firstName = fullName.split(' ')[0]

  useEffect(() => {
    let active = true

    async function fetchDashboardData() {
      if (!user) {
        setLoading(false)
        setPalettesWithShades(0)
        setTotalFavourites(0)
        return
      }

      setLoading(true)
      setError('')

      const { data, error: fetchError } = await supabase
        .from('brand_palettes')
        .select(`
          id,
          palette_name,
          created_at,
          base_colours (
            id,
            hex,
            shade_cards (
              id
            )
          )
        `)
        .eq('owner_user_id', user.id)
        .order('created_at', { ascending: false })

      if (!active) return

      if (fetchError) {
        console.error('Dashboard data error:', fetchError.message)
        setError('Unable to load your palettes. Please refresh the page.')
        setPalettes([])
        setTotalPalettes(0)
        setPalettesWithShades(0)
      } else {
        const savedPalettes = (data ?? []) as DashboardPalette[]

        setPalettes(savedPalettes)
        setTotalPalettes(savedPalettes.length)

        setPalettesWithShades(
          savedPalettes.filter((palette) =>
            palette.base_colours?.some(hasShadeCards)
          ).length
        )
      }
      
      const { count, error: favouritesError } = await supabase
        .from('favourites')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)

      if (!active) return

      if (favouritesError) {
        console.error('Favourites count error:', favouritesError.message)
      } else {
        setTotalFavourites(count ?? 0)
      }

      setLoading(false)
    }

    fetchDashboardData()

    return () => {
      active = false
    }
  }, [user])

  async function copyHex(hex: string) {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedHex(hex)
      window.setTimeout(() => setCopiedHex(''), 1600)
    } catch {
      console.error('Unable to copy colour code')
    }
  }

  function shuffleInspiration() {
    setInspirationIndex((previous) =>
      (previous + 1) % inspirationPalettes.length
    )
    setCopiedHex('')
  }

  const stats = [
    {
      title: 'My Palettes',
      value: totalPalettes,
      description: 'Your colour collections',
      icon: Palette,
      iconStyle: 'bg-violet-100 text-violet-700',
      accent: 'hover:border-violet-200',
      link: '/my-palettes',
    },
    {
      title: 'Favourites',
      value: totalFavourites,
      description: 'Combinations you love',
      icon: Heart,
      iconStyle: 'bg-rose-100 text-rose-700',
      accent: 'hover:border-rose-200',
      link: '/favourites',
    },
    {
      title: 'Shade Collections',
      value: palettesWithShades,
      description: 'Palettes with shade cards',
      icon: Layers,
      iconStyle: 'bg-amber-100 text-amber-700',
      accent: 'hover:border-amber-200',
      link: '/my-palettes',
    },
  ]

  return (
    <div className="min-h-screen space-y-9 bg-[#F8F8FC] pb-8 text-slate-800">

      {/* Welcome Section */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-violet-100 bg-gradient-to-br from-[#F0ECFF] via-[#F9F3FF] to-[#FFF1F0] px-6 py-7 sm:px-9 sm:py-9 lg:px-12 lg:py-10">

        <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/3 -z-10 h-64 w-64 rounded-full bg-pink-200/40 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/70 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-violet-700 shadow-sm">
              <Sparkles size={13} />
              YOUR CREATIVE SPACE
            </div>

            <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-[-0.04em] text-slate-900 sm:text-4xl lg:text-[42px]">
              Hey, {firstName}!
              <br />
              <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-rose-500 bg-clip-text font-serif text-[0.95em] font-medium italic text-transparent">
                Let's make something colourful.
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
              A space for your colour ideas, happy accidents and
              creative experiments. What will you create today?
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="group inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition duration-300 hover:-translate-y-1 hover:bg-slate-700 hover:shadow-xl"
              >
                Create a Palette
                <ArrowUpRight
                  size={16}
                  className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>

              <Link
                to="/discover"
                className="inline-flex items-center gap-2 rounded-xl border border-white bg-white/80 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                <Compass size={17} />
                Explore Colours
              </Link>
            </div>
          </div>

          {/* Decorative Colour Composition */}
          <div className="relative mx-auto hidden h-60 w-full max-w-md items-center justify-center sm:flex lg:h-64">

            <div className="absolute h-52 w-52 rounded-full bg-white/50 blur-2xl" />

            <div className="absolute left-[12%] top-[18%] h-28 w-24 -rotate-12 rounded-2xl bg-[#B9A7E9] shadow-xl shadow-violet-200/60 transition duration-500 hover:-translate-y-3 hover:rotate-0" />

            <div className="absolute left-[35%] top-[5%] h-32 w-24 rotate-6 rounded-2xl bg-[#F4B8A8] shadow-xl shadow-rose-200/60 transition duration-500 hover:-translate-y-3 hover:rotate-0" />

            <div className="absolute right-[10%] top-[20%] h-28 w-24 rotate-12 rounded-2xl bg-[#F4D78F] shadow-xl shadow-amber-200/60 transition duration-500 hover:-translate-y-3 hover:rotate-0" />

            <div className="absolute bottom-[8%] left-[25%] h-28 w-24 rotate-6 rounded-2xl bg-[#A7D4C0] shadow-xl shadow-emerald-200/60 transition duration-500 hover:-translate-y-3 hover:rotate-0" />

            <div className="absolute bottom-[5%] right-[20%] h-32 w-24 -rotate-12 rounded-2xl bg-[#8296C9] shadow-xl shadow-blue-200/60 transition duration-500 hover:-translate-y-3 hover:rotate-0" />

            <div className="absolute right-[5%] top-[4%] animate-bounce rounded-2xl border border-white bg-white/90 p-3 text-violet-600 shadow-lg [animation-duration:3s]">
              <Sparkles size={21} />
            </div>

            <div className="absolute bottom-[2%] left-[5%] rounded-full border border-white bg-white/90 p-3 text-rose-500 shadow-lg">
              <Paintbrush size={19} />
            </div>
          </div>
        </div>
      </section>

      {/* Workspace Statistics */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-500">
              Your space
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              Your creative journey
            </h2>
          </div>

          <span className="hidden text-xs text-slate-400 sm:block">
            A little progress, one colour at a time.
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <Link
                key={stat.title}
                to={stat.link}
                className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${stat.accent}`}
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${stat.iconStyle}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-violet-600"
                  />
                </div>

                <p className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
                  {loading ? '...' : stat.value}
                </p>

                <h3 className="mt-1 font-semibold text-slate-800">
                  {stat.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {stat.description}
                </p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Recently Created Palettes */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-500">
              Your creations
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
              Fresh off your palette
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pick up where your creativity left off.
            </p>
          </div>

          <Link
            to="/my-palettes"
            className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:gap-3 hover:text-violet-800"
          >
            View all
            <ArrowRight size={16} />
          </Link>
        </div>

        {error ? (
          <div className="rounded-xl bg-red-50 px-4 py-8 text-center text-sm text-red-600">
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        ) : palettes.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {palettes.slice(0, 3).map((palette) => (
              <Link
                key={palette.id}
                to={`/my-palettes/${palette.id}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
              >
                <div className="relative flex h-32 overflow-hidden">
                  {palette.base_colours?.length ? (
                    palette.base_colours.slice(0, 5).map((colour) => (
                      <div
                        key={colour.id}
                        className="h-full flex-1 transition duration-500 group-hover:scale-105"
                        style={{ backgroundColor: colour.hex }}
                        title={colour.hex}
                      />
                    ))
                  ) : (
                    <div className="flex w-full items-center justify-center bg-slate-100 text-slate-400">
                      <Palette size={25} />
                    </div>
                  )}

                  <div className="absolute bottom-3 right-3 rounded-full bg-white/90 p-2 text-slate-700 opacity-0 shadow-sm transition group-hover:opacity-100">
                    <ArrowUpRight size={17} />
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-semibold text-slate-800 transition group-hover:text-violet-700">
                      {palette.palette_name}
                    </h3>

                    <span className="shrink-0 text-xs text-slate-400">
                      {palette.base_colours?.length ?? 0} colours
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-400">
                      {new Date(palette.created_at).toLocaleDateString()}
                    </span>

                    {palette.base_colours?.some(hasShadeCards) ? (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                        Shades ready
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                        Base palette
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-violet-50 to-rose-50 px-4 py-12 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
              <Palette size={30} />
            </div>

            <h3 className="text-lg font-semibold text-slate-800">
              Your canvas is waiting.
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              Start collecting colours, creating combinations and
              building palettes that feel like you.
            </p>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-1 hover:bg-violet-700"
            >
              <Plus size={17} />
              Create your first palette
            </button>
          </div>
        )}
      </section>

      {/* Colour Inspiration */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-7">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600">
              <Lightbulb size={15} />
              A little inspiration
            </p>

            <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
              {currentInspiration.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {currentInspiration.mood}
            </p>
          </div>

          <button
            type="button"
            onClick={shuffleInspiration}
            className="group inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:border-violet-300 hover:bg-violet-100"
          >
            <Shuffle
              size={16}
              className="transition-transform duration-500 group-hover:rotate-180"
            />
            Shuffle palette
          </button>
        </div>

        <div className="mt-6 grid grid-cols-5 gap-2 sm:gap-4">
          {currentInspiration.colours.map((colour) => (
            <div key={colour.hex} className="min-w-0">
              <button
                type="button"
                onClick={() => copyHex(colour.hex)}
                title={`Copy ${colour.hex}`}
                className="group relative block w-full overflow-hidden rounded-xl shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md sm:rounded-2xl"
              >
                <div
                  className="h-20 w-full transition duration-300 group-hover:scale-105 sm:h-32"
                  style={{ backgroundColor: colour.hex }}
                />

                <div className="absolute inset-0 flex items-center justify-center bg-black/15 opacity-0 transition group-hover:opacity-100">
                  {copiedHex === colour.hex ? (
                    <Check size={20} className="text-white" />
                  ) : (
                    <Copy size={20} className="text-white" />
                  )}
                </div>
              </button>

              <p className="mt-2 truncate text-[10px] font-semibold text-slate-700 sm:text-xs">
                {colour.name}
              </p>

              <p className="mt-0.5 truncate font-mono text-[9px] text-slate-400 sm:text-[11px]">
                {copiedHex === colour.hex ? 'Copied!' : colour.hex}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Discover and Playground */}
      <section>
        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-500">
            Keep exploring
          </p>

          <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            Where will your creativity take you?
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">

          <Link
            to="/discover"
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EDE8FF] to-[#F9EDFF] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
          >
            <div className="absolute -right-5 -top-5 h-36 w-36 rounded-full bg-violet-200/50 transition duration-500 group-hover:scale-125" />

            <div className="relative z-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-violet-700 shadow-sm">
                <Compass size={23} />
              </div>

              <h3 className="text-xl font-semibold text-slate-900">
                Discover inspiration
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-600">
                Explore colour combinations and find your next
                creative spark.
              </p>

              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-violet-700 transition group-hover:gap-3">
                Explore Discover <ArrowRight size={17} />
              </span>
            </div>

            <div className="absolute bottom-5 right-8 flex -rotate-12 gap-1 opacity-70 transition duration-500 group-hover:-rotate-6">
              <div className="h-20 w-7 rounded-full bg-violet-300" />
              <div className="h-24 w-7 rounded-full bg-fuchsia-300" />
              <div className="h-16 w-7 rounded-full bg-rose-300" />
            </div>
          </Link>

          <Link
            to="/playground"
            className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E7F7F1] to-[#EAF3FF] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
          >
            <div className="absolute -right-5 -top-5 h-36 w-36 rounded-full bg-emerald-200/40 transition duration-500 group-hover:scale-125" />

            <div className="relative z-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
                <Shapes size={23} />
              </div>

              <h3 className="text-xl font-semibold text-slate-900">
                Play with colours
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-600">
                Experiment with shades and explore your colour
                combinations in the Playground.
              </p>

              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition group-hover:gap-3">
                Open Playground <ArrowRight size={17} />
              </span>
            </div>

            <div className="absolute bottom-5 right-8 flex rotate-12 gap-2 opacity-70 transition duration-500 group-hover:rotate-6">
              <div className="h-16 w-16 rounded-2xl bg-emerald-300" />
              <div className="mt-4 h-16 w-16 rounded-2xl bg-sky-300" />
            </div>
          </Link>

        </div>
      </section>


      {/* Create Palette Modal */}
      <CreatePaletteModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSelect={(method) => {
          setIsCreateModalOpen(false)

          if (method === 'manual') {
            navigate('/create-palette')
            return
          }

          if (method === 'extraction') {
            navigate('/create-image-palette')
            return
          }

          if (method === 'ai') {
            navigate('/create-ai-palette')
            return
          }
        }}
      />
    </div>
  )
}

export default Dashboard
