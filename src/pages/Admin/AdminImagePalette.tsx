
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { converter, formatHex } from 'culori'
import {
  ArrowLeft,
  Upload,
  RefreshCw,
  Save,
  Sparkles,
  X,
} from 'lucide-react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { supabase } from '../../services/Supabase'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

type Category = {
  id: string
  category_type: string
  label: string
}

type ExtractedColour = {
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

const toOKLCH = converter('oklch')

function generateShades(hex: string) {
  const base = toOKLCH(hex)

  if (!base) {
    throw new Error(`Unable to generate shades for ${hex}.`)
  }

  const shades = []

  for (let level = 1; level <= 4; level++) {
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

  return shades
}

function rgbToHex(r: number, g: number, b: number) {
  return (
    '#' +
    [r, g, b]
      .map((value) => Math.round(value).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

// Extract four representative colours using browser canvas and k-means clustering
function extractFourColours(image: HTMLImageElement): string[] {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to process this image in your browser.')
  }

  const maxSize = 100
  const scale = Math.min(
    maxSize / image.naturalWidth,
    maxSize / image.naturalHeight,
    1
  )

  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  const imageData = context.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  ).data

  const pixels: number[][] = []

  for (let i = 0; i < imageData.length; i += 4) {
    const alpha = imageData[i + 3] / 255

    // Composite transparent pixels over white
    const r = imageData[i] * alpha + 255 * (1 - alpha)
    const g = imageData[i + 1] * alpha + 255 * (1 - alpha)
    const b = imageData[i + 2] * alpha + 255 * (1 - alpha)

    pixels.push([r, g, b])
  }

  if (pixels.length < 4) {
    throw new Error('The image does not contain enough pixels.')
  }

  const brightness = (pixel: number[]) =>
    pixel[0] * 0.299 + pixel[1] * 0.587 + pixel[2] * 0.114

  const sortedPixels = [...pixels].sort(
    (a, b) => brightness(a) - brightness(b)
  )

  // Start with four brightness-distributed cluster centres
  const centers = [0, 1, 2, 3].map((index) => {
    const position = Math.floor(
      ((index + 0.5) / 4) * (sortedPixels.length - 1)
    )

    return [...sortedPixels[position]]
  })

  // Run k-means clustering
  for (let iteration = 0; iteration < 15; iteration++) {
    const sums = Array.from({ length: 4 }, () => [0, 0, 0, 0])

    for (const pixel of pixels) {
      let nearest = 0
      let minDistance = Infinity

      centers.forEach((center, index) => {
        const distance =
          (pixel[0] - center[0]) ** 2 +
          (pixel[1] - center[1]) ** 2 +
          (pixel[2] - center[2]) ** 2

        if (distance < minDistance) {
          minDistance = distance
          nearest = index
        }
      })

      sums[nearest][0] += pixel[0]
      sums[nearest][1] += pixel[1]
      sums[nearest][2] += pixel[2]
      sums[nearest][3] += 1
    }

    for (let i = 0; i < 4; i++) {
      if (sums[i][3] > 0) {
        centers[i] = [
          sums[i][0] / sums[i][3],
          sums[i][1] / sums[i][3],
          sums[i][2] / sums[i][3],
        ]
      }
    }
  }

  // Order from light to dark for a consistent preview
  return centers
    .map((center) => ({
      hex: rgbToHex(center[0], center[1], center[2]),
      brightness: brightness(center),
    }))
    .sort((a, b) => b.brightness - a.brightness)
    .map((item) => item.hex)
}

function AdminImagePalette() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')

  // PDF handling
  const [pdfDocument, setPdfDocument] =
    useState<pdfjsLib.PDFDocumentProxy | null>(null)

  const [pdfPageNumber, setPdfPageNumber] = useState(1)
  const [pdfPageCount, setPdfPageCount] = useState(0)
  const [isPdf, setIsPdf] = useState(false)
  const [colours, setColours] = useState<ExtractedColour[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  const [paletteName, setPaletteName] = useState('')
  const [description, setDescription] = useState('')
  const [suggestedUse, setSuggestedUse] = useState('')

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  // Load Discover categories
  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error: categoryError } = await supabase
        .from('discover_categories')
        .select('id, category_type, label')
        .eq('is_active', true)
        .order('label')

      if (categoryError) {
        setError(true)
        setMessage(`Unable to load categories: ${categoryError.message}`)
      } else {
        setCategories(
          (data ?? []).filter(
            (category) =>
              category.label.toLowerCase().replace(/[\s/_-]+/g, '') !==
              'neutralmonochromatic'
          )
        )
      }

      setLoadingCategories(false)
    }

    fetchCategories()
  }, [])

  // Clean up temporary image preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  // Render a selected PDF page as an image
  const renderPdfPage = async (
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number
  ) => {
    const page = await pdf.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 1.5 })

    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    if (!context) {
      throw new Error('Unable to render this PDF page.')
    }

    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)

    await page.render({
      canvas,
      canvasContext: context,
      viewport,
    }).promise

    setImagePreview(canvas.toDataURL('image/png'))
  }

  const handlePdfPageChange = async (pageNumber: number) => {
    if (!pdfDocument || pageNumber < 1 || pageNumber > pdfPageCount) {
      return
    }

    try {
      setMessage('')
      setError(false)
      setExtracting(true)

      setPdfPageNumber(pageNumber)
      setColours([])

      await renderPdfPage(pdfDocument, pageNumber)
    } catch (err) {
      setError(true)
      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to display this PDF page.'
      )
    } finally {
      setExtracting(false)
    }
  }

  const handleImageSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    setMessage('')
    setError(false)
    setColours([])
    setImagePreview('')
    setPdfDocument(null)
    setPdfPageNumber(1)
    setPdfPageCount(0)

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/pdf',
    ]

    if (!allowedTypes.includes(file.type)) {
      setError(true)
      setMessage('Please upload a JPG, JPEG, PNG, WebP or PDF file.')
      event.target.value = ''
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError(true)
      setMessage('File size must be 10 MB or less.')
      event.target.value = ''
      return
    }

    setImageFile(file)

    if (file.type === 'application/pdf') {
      try {
        setIsPdf(true)

        const pdfData = await file.arrayBuffer()
        const pdf = await pdfjsLib.getDocument({ data: pdfData }).promise

        setPdfDocument(pdf)
        setPdfPageCount(pdf.numPages)
        setPdfPageNumber(1)

        await renderPdfPage(pdf, 1)
      } catch (err) {
        setError(true)
        setMessage(
          err instanceof Error
            ? err.message
            : 'Unable to read this PDF file.'
        )

        setImageFile(null)
        setIsPdf(false)
        setPdfDocument(null)
        event.target.value = ''
      }

      return
    }

    setIsPdf(false)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleExtract = async () => {
    if (!imagePreview) return

    setExtracting(true)
    setMessage('')
    setError(false)

    try {
      const image = new window.Image()

      image.src = imagePreview

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('Unable to read this image.'))
      })

      const extractedHexes = extractFourColours(image)

      setColours(
        extractedHexes.map((hex, index) => ({
          colour_name: `Extracted Colour ${index + 1}`,
          hex,
          role_code: ROLE_OPTIONS[index]?.value ?? 'supporting',
        }))
      )

      setMessage('Four representative colours extracted successfully.')
    } catch (err) {
      setError(true)
      setMessage(
        err instanceof Error ? err.message : 'Unable to extract colours.'
      )
    } finally {
      setExtracting(false)
    }
  }

  const updateColour = (
    index: number,
    field: keyof ExtractedColour,
    value: string
  ) => {
    setColours((current) =>
      current.map((colour, i) =>
        i === index ? { ...colour, [field]: value } : colour
      )
    )
  }

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((item) => item !== categoryId)
        : [...current, categoryId]
    )
  }

  const savePalette = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setError(false)

    if (!imageFile || colours.length !== 4) {
      setError(true)
      setMessage('Upload an image and extract its four colours first.')
      return
    }

    if (!paletteName.trim() || !description.trim()) {
      setError(true)
      setMessage('Enter a palette name and description.')
      return
    }

    if (selectedCategories.length === 0) {
      setError(true)
      setMessage('Select at least one Discover category.')
      return
    }

    if (
      colours.some(
        (colour) =>
          !colour.colour_name.trim() ||
          !/^#[0-9A-Fa-f]{6}$/.test(colour.hex)
      )
    ) {
      setError(true)
      setMessage('Check the name and HEX value of all four colours.')
      return
    }

    const hexValues = colours.map((colour) => colour.hex.toUpperCase())

    if (new Set(hexValues).size !== 4) {
      setError(true)
      setMessage('All four base colours must have unique HEX values.')
      return
    }

    try {
      // Validate shade generation before inserting records
      colours.forEach((colour) => generateShades(colour.hex.toUpperCase()))
    } catch (err) {
      setError(true)
      setMessage(
        err instanceof Error ? err.message : 'Unable to generate shades.'
      )
      return
    }

    setSaving(true)

    let paletteId: string | null = null

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        throw new Error('Your session could not be verified. Please log in again.')
      }

      // Create curated palette
      const { data: newPalette, error: paletteError } = await supabase
        .from('curated_palettes')
        .insert({
          palette_name: paletteName.trim(),
          description: description.trim(),
          suggested_use: suggestedUse.trim() || null,
          status: 'draft',
          source_type: 'admin_image',
          created_by: user.id,
        })
        .select('id')
        .single()

      if (paletteError) throw paletteError

      paletteId = newPalette.id

      // Save Discover category assignments
      const categoryRows = selectedCategories.map((categoryId) => ({
        curated_palette_id: paletteId,
        discover_category_id: categoryId,
      }))

      const { error: categoryError } = await supabase
        .from('curated_palette_categories')
        .insert(categoryRows)

      if (categoryError) throw categoryError

      // Save base colours, roles and Shade Cards
      for (const colour of colours) {
        const cleanHex = colour.hex.toUpperCase()

        const { data: baseColour, error: baseError } = await supabase
          .from('curated_base_colours')
          .insert({
            curated_palette_id: paletteId,
            colour_name: colour.colour_name.trim(),
            hex: cleanHex,
          })
          .select('id')
          .single()

        if (baseError) throw baseError

        const { error: roleError } = await supabase
          .from('curated_base_colour_roles')
          .insert({
            curated_base_colour_id: baseColour.id,
            role_code: colour.role_code,
          })

        if (roleError) throw roleError

        const { data: shadeCard, error: shadeCardError } = await supabase
          .from('curated_shade_cards')
          .insert({
            curated_base_colour_id: baseColour.id,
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

      navigate(`/admin-edit-palette/${paletteId}`)
    } catch (err) {
      setError(true)
      setMessage(
        `Unable to save palette: ${err instanceof Error ? err.message : 'Something went wrong.'
        } ${paletteId
          ? 'Some records may already have been saved. Check Discover Management before retrying.'
          : ''
        }`
      )
    } finally {
      setSaving(false)
    }
  }

  if (loadingCategories) {
    return (
      <div className="mx-auto max-w-5xl py-16 text-center text-sm text-gray-500">
        Loading...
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
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={17} />
          Back to Discover Management
        </button>

        <h1 className="text-2xl font-semibold text-gray-900">
          Image Extraction
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Upload an image to extract four representative base colours.
        </p>
      </div>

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

      {/* Image Upload */}
      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h2 className="font-semibold text-gray-900"><span className="text-red-500">*</span> Upload Image</h2>
          <p className="mt-1 text-sm text-gray-500">
            JPG, JPEG, PNG, WebP or PDF · Maximum 10 MB
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleImageSelect}
          className="hidden"
        />

        {!imagePreview ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-52 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:border-blue-400 hover:bg-blue-50"
          >
            <Upload size={30} className="text-gray-400" />
            <span className="mt-3 text-sm font-medium text-gray-700">
              Click to upload an image
            </span>
            <span className="mt-1 text-xs text-gray-500">
              Choose an image from your device
            </span>
          </button>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
              <img
                src={imagePreview}
                alt="Uploaded palette source"
                className="max-h-72 w-full object-contain"
            />
                {isPdf && (
                  <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3">
                    <p className="mb-2 text-sm font-medium text-gray-700">
                      Select PDF Page
                    </p>

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handlePdfPageChange(pdfPageNumber - 1)}
                        disabled={pdfPageNumber <= 1 || extracting}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <span className="text-sm text-gray-600">
                        Page {pdfPageNumber} of {pdfPageCount}
                      </span>

                      <button
                        type="button"
                        onClick={() => handlePdfPageChange(pdfPageNumber + 1)}
                        disabled={pdfPageNumber >= pdfPageCount || extracting}
                        className="rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              <div className="flex items-center justify-between gap-3 border-t border-gray-200 bg-white px-3 py-2">
                <span className="truncate text-xs text-gray-600">
                  {imageFile?.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setImageFile(null)
                    setImagePreview('')
                    setColours([])
                    setMessage('')
                    if (fileInputRef.current) {
                      fileInputRef.current.value = ''
                    }
                  }}
                  title="Remove image"
                  className="rounded-lg p-1.5 text-gray-500 hover:bg-red-50 hover:text-red-600"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleExtract}
                disabled={extracting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {extracting ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
                {extracting ? 'Extracting...' : 'Extract Colours'}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Change Image
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Extracted Colours */}
      {colours.length > 0 && (
        <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-gray-900">
                Extracted Base Colours
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review the four colours. You can edit their names, HEX and roles.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              4 colours
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {colours.map((colour, index) => (
              <div
                key={index}
                className="space-y-3 rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={colour.hex}
                    onChange={(e) =>
                      updateColour(index, 'hex', e.target.value.toUpperCase())
                    }
                    title="Change colour"
                    className="h-12 w-14 cursor-pointer rounded-lg border border-gray-200 bg-white p-1"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gray-500">
                      Extracted Colour {index + 1}
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-gray-800">
                      {colour.hex.toUpperCase()}
                    </p>
                  </div>

                  <div
                    className="h-9 w-9 rounded-lg border border-black/5"
                    style={{ backgroundColor: colour.hex }}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Colour Name
                  </label>
                  <input
                    value={colour.colour_name}
                    onChange={(e) =>
                      updateColour(index, 'colour_name', e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-600">
                    Colour Role
                  </label>
                  <select
                    value={colour.role_code}
                    onChange={(e) =>
                      updateColour(index, 'role_code', e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExtract}
            disabled={extracting || !imagePreview}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Extract Again
          </button>
        </section>
      )}

      {/* Palette Details */}
      {colours.length === 4 && (
        <form onSubmit={savePalette} className="space-y-6">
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
                placeholder="e.g. Earthy Autumn"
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
                <span className="text-red-500">*</span> Suggested Use
              </label>
              <input
                required
                value={suggestedUse}
                onChange={(e) => setSuggestedUse(e.target.value)}
                placeholder="e.g. Branding, websites, interiors..."
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>
          </section>

          {/* Discover Categories */}
          <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
            <div>
              <h2 className="font-semibold text-gray-900">
                Discover Categories
              </h2>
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
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${selected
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

          {/* Save Actions */}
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
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Saving Palette...' : 'Save as Draft'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default AdminImagePalette
