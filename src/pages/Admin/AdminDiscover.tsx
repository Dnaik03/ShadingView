
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  RefreshCw,
  Archive,
  RotateCcw,
  Trash2,
  Send,
  Palette,
  Plus,
  Image,
  Sparkles,
  Globe,
  X,
  Pencil,
} from 'lucide-react'
import { supabase } from '../../services/Supabase'

type PaletteStatus = 'draft' | 'published' | 'archived'

type CuratedPalette = {
  id: string
  palette_name: string
  description: string | null
  suggested_use: string | null
  status: PaletteStatus
  source_type: string
  created_at: string
  published_at: string | null
  created_by: string | null
  creator_name?: string | null
  curated_base_colours?: { hex: string; colour_name: string }[]
}

function AdminDiscover() {
  const navigate = useNavigate()

  const [palettes, setPalettes] = useState<CuratedPalette[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [message, setMessage] = useState('')
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [showCreateOptions, setShowCreateOptions] = useState(false)

  const fetchPalettes = async () => {
    setLoading(true)
    setMessage('')

    const { data, error } = await supabase
      .from('curated_palettes')
      .select(`
        id,
        palette_name,
        description,
        suggested_use,
        status,
        source_type,
        created_at,
        published_at,
        created_by,
        curated_base_colours (
          colour_name,
          hex
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
      setPalettes([])
      setLoading(false)
      return
    }

    const paletteData = (data ?? []) as CuratedPalette[]

    // Fetch creator names from profiles
    const creatorIds = [
      ...new Set(
        paletteData
          .map((palette) => palette.created_by)
          .filter((id): id is string => Boolean(id))
      ),
    ]

    let creatorMap: Record<string, string> = {}

    if (creatorIds.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', creatorIds)

      if (!profileError && profiles) {
        creatorMap = Object.fromEntries(
          profiles.map((profile) => [
            profile.id,
            profile.full_name || '—',
          ])
        )
      }
    }

    const palettesWithCreators = paletteData.map((palette) => ({
      ...palette,
      creator_name: palette.created_by
        ? creatorMap[palette.created_by] || '—'
        : '—',
    }))

    setPalettes(palettesWithCreators)
    setLoading(false)
  }

  useEffect(() => {
    fetchPalettes()
  }, [])

  const filteredPalettes = useMemo(() => {
    return palettes.filter((palette) => {
      const matchesSearch = palette.palette_name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesStatus =
        statusFilter === 'all' || palette.status === statusFilter

      const matchesSource =
        sourceFilter === 'all' || palette.source_type === sourceFilter

      return matchesSearch && matchesStatus && matchesSource
    })
  }, [palettes, search, statusFilter, sourceFilter])

  const counts = {
    all: palettes.length,
    draft: palettes.filter((p) => p.status === 'draft').length,
    published: palettes.filter((p) => p.status === 'published').length,
    archived: palettes.filter((p) => p.status === 'archived').length,
  }

  const publishPalette = async (id: string) => {
    if (!window.confirm('Publish this palette?')) return

    setProcessingId(id)
    setMessage('')

    const { error } = await supabase.rpc('publish_curated_palette', {
      target_palette_id: id,
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Palette published successfully.')
      await fetchPalettes()
    }

    setProcessingId(null)
  }

  const changeStatus = async (id: string, status: PaletteStatus) => {
    const action = status === 'archived' ? 'archive' : 'restore'

    if (!window.confirm(`Are you sure you want to ${action} this palette?`)) {
      return
    }

    setProcessingId(id)
    setMessage('')

    const { error } = await supabase.rpc('set_curated_palette_status', {
      target_palette_id: id,
      new_status: status,
    })

    if (error) {
      setMessage(error.message)
    } else {
      setMessage(`Palette ${action}d successfully.`)
      await fetchPalettes()
    }

    setProcessingId(null)
  }

  const deletePalette = async (id: string) => {
    if (
      !window.confirm(
        'Permanently delete this palette? This action cannot be undone.'
      )
    ) {
      return
    }

    setProcessingId(id)
    setMessage('')

    const { error } = await supabase
      .from('curated_palettes')
      .delete()
      .eq('id', id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Palette deleted successfully.')
      await fetchPalettes()
    }

    setProcessingId(null)
  }

  const sourceLabel = (source: string) => {
    const labels: Record<string, string> = {
      admin_manual: 'Manual',
      admin_image: 'Image Extraction',
      admin_ai: 'AI Generated',
      external: 'External',
    }

    return labels[source] ?? source
  }

  const statusStyle = (status: PaletteStatus) => {
    const styles: Record<PaletteStatus, string> = {
      draft: 'bg-amber-100 text-amber-700',
      published: 'bg-green-100 text-green-700',
      archived: 'bg-gray-100 text-gray-600',
    }

    return styles[status]
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Discover Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage curated palettes displayed in Discover.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCreateOptions(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={16} />
            Create Palette
          </button>

          <button
            onClick={fetchPalettes}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700">
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'All Palettes', value: counts.all },
          { label: 'Drafts', value: counts.draft },
          { label: 'Published', value: counts.published },
          { label: 'Archived', value: counts.archived },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-4"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search palettes..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Sources</option>
            <option value="admin_manual">Manual</option>
            <option value="admin_image">Image Extraction</option>
            <option value="admin_ai">AI Generated</option>
            <option value="external">External</option>
          </select>
        </div>
      </div>

      {/* Curated Palettes Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">Curated Palettes</h2>
          <span className="text-sm text-gray-500">
            {filteredPalettes.length} results
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading palettes...
          </div>
        ) : filteredPalettes.length === 0 ? (
          <div className="flex flex-col items-center p-10 text-center">
            <Palette size={32} className="text-gray-300" />
            <p className="mt-3 font-medium text-gray-700">
              No palettes found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Palettes matching your filters will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50">
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Swatch
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Palette Name
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Colours
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Source
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Created By
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredPalettes.map((palette) => (
                  <tr
                    key={palette.id}
                    className="transition-colors hover:bg-gray-50"
                  >
                    {/* Swatch */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex h-8 w-14 overflow-hidden rounded-md border border-gray-200">
                        {palette.curated_base_colours?.length ? (
                          palette.curated_base_colours
                            .slice(0, 5)
                            .map((colour, index) => (
                              <div
                                key={`${colour.hex}-${index}`}
                                className="h-full flex-1"
                                style={{ backgroundColor: colour.hex }}
                                title={`${colour.colour_name} - ${colour.hex}`}
                              />
                            ))
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gray-100">
                            <Palette size={15} className="text-gray-400" />
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Palette Name */}
                    <td className="px-5 py-4">
                      <div className="font-medium text-gray-900">
                        {palette.palette_name}
                      </div>
                      {palette.description && (
                        <div className="mt-1 max-w-[220px] truncate text-xs text-gray-500">
                          {palette.description}
                        </div>
                      )}
                    </td>

                    {/* Number of Colours */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {palette.curated_base_colours?.length ?? 0}
                    </td>

                    {/* Source */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {sourceLabel(palette.source_type)}
                    </td>

                    {/* Created By */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                      {palette.creator_name || '—'}
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyle(palette.status)}`}
                      >
                        {palette.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        {(palette.status === 'draft' ||
                          palette.status === 'published') && (
                            <button
                              onClick={() =>
                                navigate(`/admin-edit-palette/${palette.id}`)
                              }
                              disabled={processingId === palette.id}
                              title="Edit palette"
                              aria-label="Edit palette"
                              className="rounded-lg p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                            >
                              <Pencil size={16} />
                            </button>
                          )}

                        {palette.status === 'draft' && (
                          <button
                            onClick={() => publishPalette(palette.id)}
                            disabled={processingId === palette.id}
                            title="Publish palette"
                            aria-label="Publish palette"
                            className="rounded-lg p-2 text-green-600 hover:bg-green-50 disabled:opacity-50"
                          >
                            <Send size={16} />
                          </button>
                        )}

                        {palette.status === 'published' && (
                          <button
                            onClick={() =>
                              changeStatus(palette.id, 'archived')
                            }
                            disabled={processingId === palette.id}
                            title="Archive palette"
                            aria-label="Archive palette"
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Archive size={16} />
                          </button>
                        )}

                        {palette.status === 'archived' && (
                          <button
                            onClick={() =>
                              changeStatus(palette.id, 'published')
                            }
                            disabled={processingId === palette.id}
                            title="Restore palette"
                            aria-label="Restore palette"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}

                        <button
                          onClick={() => deletePalette(palette.id)}
                          disabled={processingId === palette.id}
                          title="Delete palette"
                          aria-label="Delete palette"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Palette Modal */}
      {showCreateOptions && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowCreateOptions(false)}
        >
          <div
            className="w-full max-w-2xl rounded-xl bg-white p-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-10 flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-gray-900">
                Create Palette
              </h2>

              <button
                onClick={() => setShowCreateOptions(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-8">
              <button
                onClick={() => navigate('/admin-manual-palette')}
                className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-6 text-left hover:border-blue-400 hover:bg-blue-50"
              >
                <Palette size={20} className="text-blue-900" />
                <span className="flex-1 text-sm font-semibold text-gray-900">
                  Manual Creation
                </span>
              </button>

              <button
                onClick={() => {
                  setShowCreateOptions(false)
                  navigate('/admin-image-palette')
                }}
                className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-6 text-left hover:border-blue-400 hover:bg-blue-50"
              >
                <Image size={20} className="text-blue-900" />
                <span className="flex-1 text-sm font-semibold text-gray-900">
                  Image / Document Extraction
                </span>
                <span className="text-xs font-medium text-blue-600">Available</span>
              </button>

              <button
                onClick={() => {
                  setShowCreateOptions(false)
                  navigate('/admin-ai-palette')
                }}
                className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-6 text-left hover:border-blue-400 hover:bg-blue-50"
              >
                <Sparkles size={20} className="text-blue-600" />
                <span className="flex-1 text-sm font-semibold text-gray-900">
                  AI Generation
                </span>
                <span className="text-xs font-medium text-blue-600">Available</span>
              </button>

              <button
                onClick={() => {
                  setShowCreateOptions(false)
                  navigate('/admin-external-palette')
                }}
                className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-6 text-left hover:border-blue-400 hover:bg-blue-50"
              >
                <Globe size={20} className="text-blue-600" />
                <span className="flex-1 text-sm font-semibold text-gray-900">
                  Free / External Sources
                </span>
                <span className="text-xs font-medium text-blue-600">Available</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDiscover
