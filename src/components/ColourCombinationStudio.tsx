
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Shuffle,
  Bookmark,
  Check,
  Sparkles,
  Monitor,
  Info,
  Eye,
  Trash2,
  Loader2,
  Sun,
  Moon,
  Pencil,
  X,
  Download,
} from 'lucide-react'

import { supabase } from '../services/Supabase'
import { useAuth } from '../hooks/useAuth'

import WebsiteStudio from './colour-combination-studio/WebsiteStudio'
import MobileStudio from './colour-combination-studio/MobileStudio'
import MarketingStudio from './colour-combination-studio/MarketingStudio'
import ExportCombination from './colour-combination-studio/ExportCombination'

import {
  generateColourCombination,
  getDesignCategories,
  getDesignTypes,
  getSavedDesignDetails,
  type DesignCategory,
  type DesignType,
  type CombinationShade,
  type ColourCombination,
} from '../services/colour-intelligence/colourCombinationEngine'

type BaseColour = {
  id: string
  colourName: string
  hex: string
}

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

type SavedCombinationRecord = {
  id: string
  combination_name: string
  combination_data: ColourCombination
  created_at: string
}

type Props = {
  baseColours: BaseColour[]
  shadeCards: ShadeCardRecord[]
  paletteId: string
}

const categories = getDesignCategories()

function ColourCombinationStudio({
  baseColours,
  shadeCards,
  paletteId,
}: Props) {
  const { user } = useAuth()

  const [paletteName, setPaletteName] = useState('')
  const [exportItems, setExportItems] = useState<SavedCombinationRecord[]>([])
  const [exportModalOpen, setExportModalOpen] = useState(false)

  const [category, setCategory] = useState<DesignCategory>('website')
  const [designType, setDesignType] = useState<DesignType>('home-page')

  const [highlightSelector, setHighlightSelector] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [renaming, setRenaming] = useState(false)

  const [combination, setCombination] = useState<ColourCombination | null>(null)
  const [savedCombinations, setSavedCombinations] = useState<SavedCombinationRecord[]>([])

  const [savedLoading, setSavedLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const [hasGenerated, setHasGenerated] = useState(false)
  const [message, setMessage] = useState('')
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light')

  const designSelectorRef = useRef<HTMLDivElement>(null)

  const designOptions = getDesignTypes(category)

  useEffect(() => {
    let active = true

    async function fetchSavedCombinations() {
      setSavedLoading(true)
      if (!user || !paletteId) {
        setSavedCombinations([])
        setSavedLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('saved_colour_combinations')
        .select('id, combination_name, combination_data, created_at')
        .eq('user_id', user.id)
        .eq('brand_palette_id', paletteId)
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Unable to load saved combinations:', error.message)
        setMessage('Unable to load your saved combinations.')
        setSavedCombinations([])
      } else {
        setSavedCombinations(
          (data ?? []).map((item) => ({
            ...item,
            combination_data: item.combination_data as unknown as ColourCombination,
          }))
        )
      }

      setSavedLoading(false)
    }

    setCombination(null)
    setHasGenerated(false)
    setMessage('')

    fetchSavedCombinations()
    return () => {
      active = false
    }
  }, [user, paletteId])

  useEffect(() => {
    let active = true

    async function fetchPaletteName() {
      if (!paletteId) {
        setPaletteName('')
        return
      }
      const { data, error } = await supabase
        .from('brand_palettes')
        .select('palette_name')
        .eq('id', paletteId)
        .single()

      if (!active) return

      if (error) {
        console.error('Unable to fetch palette name:', error.message)
        setPaletteName('')
        return
      }

      setPaletteName(data?.palette_name ?? '')
    }

    fetchPaletteName()
    return () => {
      active = false
    }
  }, [paletteId])

  const allShades = useMemo<CombinationShade[]>(() => {
    const colourMap = new Map(
      baseColours.map((colour) => [colour.id, colour])
    )

    return shadeCards.flatMap((card) => {
      const baseColour = colourMap.get(card.base_colour_id)

      if (!baseColour) return []
      return card.shade_colours.map((shade) => ({
        ...shade,
        baseColourId: baseColour.id,
        baseColourName: baseColour.colourName,
      }))
    })
  }, [baseColours, shadeCards])

  const hasEnoughShades = new Set(
    allShades.map((shade) => shade.hex.toUpperCase())
  ).size >= 5

  const applicationLabel =
    designOptions.find((item) => item.value === designType)?.label ?? 'Home Page'

  const isSaved = useMemo(() => {
    if (!combination) return false
    return savedCombinations.some((saved) => {
      const details = getSavedDesignDetails(saved.combination_data)
      return (
        saved.combination_data.id === combination.id &&
        details.category === category &&
        details.designType === designType
      )
    })
  }, [combination, savedCombinations, category, designType])

  const slots = useMemo(() => {
    const slotMap = new Map(
      (combination?.slots ?? []).map((slot) => [slot.role, slot.shade])
    )

    const primary = slotMap.get('Primary')
    const secondary = slotMap.get('Secondary') ?? primary
    const accent = slotMap.get('Accent') ?? secondary
    const supporting = slotMap.get('Supporting') ?? secondary

    return {
      primary,
      secondary,
      accent,
      supporting,
      additional: slotMap.get('Additional') ?? accent,
    }
  }, [combination])

  const text = {
    hex: previewMode === 'dark' ? '#F8FAFC' : '#1E293B',
  }

  function shuffleCombination() {
    const result = generateColourCombination(
      allShades,
      designType,
      combination
    )
    setCombination(result)
    setHasGenerated(true)
    setMessage(
      result
        ? ''
        : 'At least five distinct valid shades are required to generate a combination.'
    )
  }

  function changeCategory(value: DesignCategory) {
    const options = getDesignTypes(value)
    setCategory(value)
    setDesignType(options[0].value)
    setMessage('')
    setHighlightSelector(false)
  }

  function changeDesignType(value: DesignType) {
    setDesignType(value)
    setMessage('')
    setHighlightSelector(false)
  }

  async function saveCombination() {
    if (!combination || !user || !paletteId || saving) return

    if (isSaved) {
      setMessage('This combination is already saved for this design.')
      return
    }
    setSaving(true)
    setMessage('')

    try {
      const combinationToSave: ColourCombination = {
        ...combination,
        category,
        designType,
      }

      const savedApplicationLabel =
        getDesignTypes(category).find(
          (item) => item.value === designType
        )?.label ?? 'Design'

      const { data, error } = await supabase
        .from('saved_colour_combinations')
        .insert({
          user_id: user.id,
          brand_palette_id: paletteId,
          combination_name: `${savedApplicationLabel} Combination`,
          combination_data: combinationToSave,
        })
        .select('id, combination_name, combination_data, created_at')
        .single()

      if (error) throw error
      setSavedCombinations((current) => [
        {
          ...data,
          combination_data: data.combination_data as unknown as ColourCombination,
        },
        ...current,
      ])

      setMessage(`${savedApplicationLabel} combination saved successfully.`)
    } catch (err) {
      console.error('Unable to save combination:', err)
      setMessage('Unable to save this combination. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function renameCombination(id: string) {
    const trimmedName = editingName.trim()

    if (!trimmedName || !user || renaming) return
    setRenaming(true)

    try {
      const { error } = await supabase
        .from('saved_colour_combinations')
        .update({ combination_name: trimmedName })
        .eq('id', id)
        .eq('user_id', user.id)
        .eq('brand_palette_id', paletteId)

      if (error) throw error
      setSavedCombinations((current) =>
        current.map((saved) =>
          saved.id === id
            ? { ...saved, combination_name: trimmedName }
            : saved
        )
      )
      setEditingId(null)
      setEditingName('')
      setMessage('Combination name updated successfully.')
    } catch (err) {
      console.error('Unable to rename combination:', err)
      setMessage('Unable to rename this combination. Please try again.')
    } finally {
      setRenaming(false)
    }
  }

  function viewSavedCombination(saved: SavedCombinationRecord) {
    const restored = saved.combination_data
    const details = getSavedDesignDetails(restored)
    setCombination(restored)
    setCategory(details.category)
    setDesignType(details.designType)
    setHasGenerated(true)
    setMessage(
      'Combination applied! Choose a category and design above to explore it on other designs.'
    )
    setHighlightSelector(true)
    requestAnimationFrame(() => {
      designSelectorRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    })
  }

  async function deleteSavedCombination(id: string) {
    if (!user || deletingId) return
    setDeletingId(id)
    setMessage('')
    try {
      const { error } = await supabase
        .from('saved_colour_combinations')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .eq('brand_palette_id', paletteId)
      if (error) throw error
      setSavedCombinations((current) =>
        current.filter((saved) => saved.id !== id)
      )
      setMessage('Saved combination deleted.')
    } catch (err) {
      console.error('Unable to delete combination:', err)
      setMessage('Unable to delete this combination.')
    } finally {
      setDeletingId(null)
    }
  }

  function openExportAll() {
    if (savedCombinations.length === 0) return
    setExportItems(savedCombinations)
    setExportModalOpen(true)
  }

  function openExportSingle(saved: SavedCombinationRecord) {
    setExportItems([saved])
    setExportModalOpen(true)
  }

  function renderDesignPreview() {
    const {
      primary,
      secondary,
      accent,
      supporting,
      additional,
    } = slots
    if (!primary || !secondary || !accent || !supporting || !additional) {
      return null
    }

    const previewProps = {
      designType,
      primaryColour: primary,
      secondaryColour: secondary,
      accentColour: accent,
      supportingColour: supporting,
      additionalColour: additional,
      text,
    }

    switch (category) {
      case 'website':
        return <WebsiteStudio {...previewProps} />
      case 'mobile':
        return <MobileStudio {...previewProps} />
      case 'marketing':
        return <MarketingStudio {...previewProps} />
      default:
        return null
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles size={22} className="text-violet-600" />
        <h2 className="text-lg font-semibold text-slate-900">
          Colour Combination Studio
        </h2>
      </div>

      <div
        ref={designSelectorRef}
        className={`rounded-2xl border bg-white p-5 shadow-sm transition-all duration-300 ${highlightSelector
            ? 'border-indigo-400 ring-2 ring-indigo-200 ring-offset-2'
            : 'border-slate-200'
          }`}
      >
        <label className="block font-semibold text-slate-800">
          What are you designing?
        </label>

        <p className="mt-1 text-xs text-slate-600">
          Choose a category and select the design you want to preview.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {categories.map((item) => {
            const selected = category === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => changeCategory(item.value)}
                className={`rounded-xl border p-3 text-sm font-semibold transition ${selected
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            value={designType}
            onChange={(event) =>
              changeDesignType(event.target.value as DesignType)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:max-w-md"
          >
            {designOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={shuffleCombination}
            disabled={!hasEnoughShades}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Shuffle size={14} />
            {hasGenerated ? 'Shuffle Combination' : 'Generate Combination'}
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-start gap-2 rounded-xl border border-indigo-100 bg-indigo-50 p-3 text-sm text-indigo-700">
          <Info size={17} className="mt-0.5 shrink-0" />
          {message}
        </div>
      )}

      {combination &&
        slots.primary &&
        slots.secondary &&
        slots.accent &&
        slots.supporting &&
        slots.additional && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Your {applicationLabel} Combination
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  A combination created from your existing shade cards.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${combination.contrastPass
                    ? 'bg-green-50 text-green-700'
                    : 'bg-amber-50 text-amber-700'
                  }`}
              >
                {combination.contrastPass
                  ? 'Brand contrast: Good'
                  : 'Brand contrast: Review'}
              </span>
            </div>

            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3">
                <div className="flex items-center gap-2">
                  <Monitor size={17} className="text-slate-500" />
                  <span className="text-sm font-semibold text-slate-700">
                    Design Preview
                  </span>
                  <span className="text-xs text-slate-400">
                    · {applicationLabel}
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('light')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${previewMode === 'light'
                        ? 'bg-yellow-500 text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    <Sun size={14} />
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('dark')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${previewMode === 'dark'
                        ? 'bg-slate-800 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    <Moon size={14} />
                    Dark
                  </button>
                </div>
              </div>

              <div
                className={`p-5 transition-colors duration-300 sm:p-8 lg:p-10 ${previewMode === 'dark' ? 'bg-[#111827]' : 'bg-white'
                  }`}
              >
                {renderDesignPreview()}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-slate-100 p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-5">
                {combination.slots.map((slot) => (
                  <div key={slot.role} className="min-w-0">
                    <div
                      className="h-14 rounded-lg border border-black/5"
                      style={{ backgroundColor: slot.shade.hex }}
                    />
                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      {slot.role}
                    </p>
                    <p className="truncate font-mono text-xs text-slate-500">
                      {slot.shade.hex.toUpperCase()}
                    </p>
                    <p className="truncate text-[10px] text-slate-400">
                      {slot.shade.baseColourName} ·{' '}
                      {slot.shade.shade_name ||
                        `${slot.shade.shade_type}${slot.shade.level}`}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-4">
                <p className="text-xs text-slate-500">
                  Primary / Supporting contrast
                </p>
                <p className="text-sm font-bold text-slate-700">
                  {combination.contrastRatio.toFixed(2)}:1
                </p>
              </div>
            </article>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={saveCombination}
                disabled={!user || saving || isSaved}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-400 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : isSaved ? (
                  <Check size={16} />
                ) : (
                  <Bookmark size={16} />
                )}
                {saving
                  ? 'Saving...'
                  : isSaved
                    ? 'Saved'
                    : 'Save Combination'}
              </button>

              <button
                type="button"
                onClick={shuffleCombination}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                <Shuffle size={16} />
                Shuffle Again
              </button>
            </div>
          </div>
        )}

      {!combination && !hasGenerated && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <Sparkles size={30} className="mx-auto text-violet-500" />
          <h2 className="mt-5 text-lg font-semibold text-slate-900">
            Discover your colour combinations
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Choose a category and design type, then generate your first
            combination using shades from your entire palette.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Bookmark size={19} className="text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Saved Combinations
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {savedCombinations.length}
            </span>
          </div>

          <button
            type="button"
            onClick={openExportAll}
            disabled={savedCombinations.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-xs font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={14} />
            Export All
          </button>
        </div>

        {savedLoading ? (
          <p className="mt-5 text-sm text-slate-500">
            Loading saved combinations...
          </p>
        ) : savedCombinations.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-7 text-center">
            <Bookmark size={25} className="mx-auto text-slate-400" />
            <h2 className="mt-5 text-lg font-semibold text-slate-900">
              No saved combinations yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Generate a combination and save it to access it later.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  {[
                    'Combination Name',
                    'Date',
                    'Contrast Status',
                    'Contrast Ratio',
                    'Colour Swatches',
                    'Actions',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {savedCombinations.map((saved) => {
                  const savedData = saved.combination_data
                  const details = getSavedDesignDetails(savedData)
                  const designLabel =
                    getDesignTypes(details.category).find(
                      (item) => item.value === details.designType
                    )?.label ?? 'Design'

                  return (
                    <tr
                      key={saved.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        {editingId === saved.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(event) =>
                                setEditingName(event.target.value)
                              }
                              autoFocus
                              className="w-48 rounded-lg border border-indigo-200 px-3 py-2 text-center text-sm outline-none focus:border-indigo-400"
                              placeholder="Combination name"
                            />

                            <button
                              type="button"
                              onClick={() => renameCombination(saved.id)}
                              disabled={!editingName.trim() || renaming}
                              className="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-700 disabled:opacity-50"
                              title="Save name"
                            >
                              {renaming ? (
                                <Loader2 size={15} className="animate-spin" />
                              ) : (
                                <Check size={15} />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null)
                                setEditingName('')
                              }}
                              disabled={renaming}
                              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                              title="Cancel"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {saved.combination_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {designLabel}
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-center text-sm text-slate-600">
                        {new Date(saved.created_at).toLocaleDateString(
                          'en-IN',
                          {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          }
                        )}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${savedData.contrastPass
                              ? 'bg-green-50 text-green-700'
                              : 'bg-amber-50 text-amber-700'
                            }`}
                        >
                          {savedData.contrastPass ? 'Good' : 'Review'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-center text-sm font-semibold text-slate-700">
                        {savedData.contrastRatio.toFixed(2)}:1
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          {savedData.slots.map((slot) => (
                            <span
                              key={slot.role}
                              title={`${slot.role}: ${slot.shade.hex}`}
                              className="h-7 w-7 shrink-0 rounded-md border border-black/10"
                              style={{ backgroundColor: slot.shade.hex }}
                            />
                          ))}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => viewSavedCombination(saved)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-600"
                            title="Apply to Design"
                          >
                            <Sparkles size={14} />
                            Apply
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCombination(savedData)
                              setCategory(details.category)
                              setDesignType(details.designType)
                              setHasGenerated(true)
                              setMessage('')
                              setHighlightSelector(false)
                            }}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100"
                            title="View Combination"
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(saved.id)
                              setEditingName(saved.combination_name)
                            }}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                            title="Rename combination"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openExportSingle(saved)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                            title="Export combination"
                          >
                            <Download size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteSavedCombination(saved.id)}
                            disabled={deletingId === saved.id}
                            title="Delete combination"
                            className="rounded-lg border border-rose-100 p-2 text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                          >
                            {deletingId === saved.id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ExportCombination
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        paletteName={paletteName}
        baseColours={baseColours}
        shadeCards={shadeCards}
        combinations={exportItems}
      />
    </section>
  )
}
export default ColourCombinationStudio
