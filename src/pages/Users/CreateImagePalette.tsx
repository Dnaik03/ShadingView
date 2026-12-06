
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

import {
  ArrowLeft,
  Upload,
  RefreshCw,
  Save,
  Sparkles,
  X,
  Trash2,
  FileImage,
} from 'lucide-react'

import { supabase } from '../../services/Supabase'

// --------------------------------------------------
// PDF WORKER CONFIGURATION
// --------------------------------------------------

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

// --------------------------------------------------
// TYPES
// --------------------------------------------------

type ExtractedColour = {
  id: number
  colourName: string
  hex: string
  role: string
}

// --------------------------------------------------
// CONSTANTS
// --------------------------------------------------

const ROLE_OPTIONS = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'accent', label: 'Accent' },
  { value: 'supporting', label: 'Supporting' },
]

const VALID_HEX = /^#[0-9A-Fa-f]{6}$/

const MAX_FILE_SIZE = 10 * 1024 * 1024

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

// --------------------------------------------------
// COLOUR UTILITIES
// --------------------------------------------------

function rgbToHex(r: number, g: number, b: number) {
  return (
    '#' +
    [r, g, b]
      .map((value) =>
        Math.round(value).toString(16).padStart(2, '0')
      )
      .join('')
      .toUpperCase()
  )
}

// --------------------------------------------------
// K-MEANS COLOUR EXTRACTION
// --------------------------------------------------

function extractFourColours(image: HTMLImageElement): string[] {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Unable to process this file in your browser.')
  }

  const maxSize = 100

  const scale = Math.min(
    maxSize / image.naturalWidth,
    maxSize / image.naturalHeight,
    1
  )

  canvas.width = Math.max(
    1,
    Math.round(image.naturalWidth * scale)
  )

  canvas.height = Math.max(
    1,
    Math.round(image.naturalHeight * scale)
  )

  context.drawImage(
    image,
    0,
    0,
    canvas.width,
    canvas.height
  )

  const imageData = context.getImageData(
    0,
    0,
    canvas.width,
    canvas.height
  ).data

  const pixels: number[][] = []

  for (let i = 0; i < imageData.length; i += 4) {
    const alpha = imageData[i + 3] / 255

    pixels.push([
      imageData[i] * alpha + 255 * (1 - alpha),
      imageData[i + 1] * alpha + 255 * (1 - alpha),
      imageData[i + 2] * alpha + 255 * (1 - alpha),
    ])
  }

  if (pixels.length < 4) {
    throw new Error('The file does not contain enough pixels.')
  }

  const brightness = (pixel: number[]) =>
    pixel[0] * 0.299 +
    pixel[1] * 0.587 +
    pixel[2] * 0.114

  // Sort pixels by brightness for initial cluster centres.
  const sortedPixels = [...pixels].sort(
    (a, b) => brightness(a) - brightness(b)
  )

  const centers = [0, 1, 2, 3].map((index) => {
    const position = Math.floor(
      ((index + 0.5) / 4) * (sortedPixels.length - 1)
    )

    return [...sortedPixels[position]]
  })

  // K-means clustering.
  for (let iteration = 0; iteration < 15; iteration++) {
    const sums = Array.from(
      { length: 4 },
      () => [0, 0, 0, 0]
    )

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

  return centers
    .map((center) => ({
      hex: rgbToHex(center[0], center[1], center[2]),
      brightness: brightness(center),
    }))
    .sort((a, b) => b.brightness - a.brightness)
    .map((item) => item.hex)
}

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

function CreateImagePalette() {
  const navigate = useNavigate()

  const fileInputRef = useRef<HTMLInputElement>(null)

  // File
  const [file, setFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')
  const [isPdf, setIsPdf] = useState(false)

  // PDF
  const [pdfDocument, setPdfDocument] =
    useState<pdfjsLib.PDFDocumentProxy | null>(null)

  const pdfLoadingTaskRef = useRef<
    ReturnType<typeof pdfjsLib.getDocument> | null
  >(null)

  const [pdfPageNumber, setPdfPageNumber] = useState(1)
  const [pdfPageCount, setPdfPageCount] = useState(0)

  // Extracted colours
  const [colours, setColours] = useState<ExtractedColour[]>([])

  // Palette details
  const [paletteName, setPaletteName] = useState('')
  const [purpose, setPurpose] = useState('')
  const [description, setDescription] = useState('')

  // Loading states
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)

  // Messages
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  // --------------------------------------------------
  // CLEAN UP IMAGE PREVIEW
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  // --------------------------------------------------
  // CLEAN UP PDF DOCUMENT ON UNMOUNT
  // --------------------------------------------------

  useEffect(() => {
    return () => {
      const loadingTask = pdfLoadingTaskRef.current

      pdfLoadingTaskRef.current = null

      if (loadingTask) {
        void loadingTask.destroy()
      }
    }
  }, [])

  // --------------------------------------------------
  // RENDER PDF PAGE
  // --------------------------------------------------

  async function renderPdfPage(
    pdf: pdfjsLib.PDFDocumentProxy,
    pageNumber: number
  ) {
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

  // --------------------------------------------------
  // HANDLE FILE SELECTION
  // --------------------------------------------------

  async function handleFileSelect(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) return

    setMessage('')
    setError(false)
    setColours([])

    setImagePreview('')

    // Destroy previously loaded PDF.
    const previousTask = pdfLoadingTaskRef.current

    pdfLoadingTaskRef.current = null

    if (previousTask) {
      try {
        await previousTask.destroy()
      } catch (cleanupError) {
        console.warn('Previous PDF cleanup failed:', cleanupError)
      }
    }

    setPdfDocument(null)

    setFile(null)
    setIsPdf(false)

    setPdfPageNumber(1)
    setPdfPageCount(0)

    // Validate file type.
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError(true)

      setMessage(
        'Please upload a JPG, JPEG, PNG, WebP or PDF file.'
      )

      event.target.value = ''
      return
    }

    // Validate file size.
    if (selectedFile.size > MAX_FILE_SIZE) {
      setError(true)
      setMessage('File size must be 10 MB or less.')

      event.target.value = ''
      return
    }

    setFile(selectedFile)

    // PDF FILE
    if (selectedFile.type === 'application/pdf') {
      let loadingTask: ReturnType<typeof pdfjsLib.getDocument> | null =
        null

      try {
        setIsPdf(true)

        const pdfData = await selectedFile.arrayBuffer()

        loadingTask = pdfjsLib.getDocument({
          data: pdfData,
        })

        pdfLoadingTaskRef.current = loadingTask

        const pdf = await loadingTask.promise

        setPdfDocument(pdf)
        setPdfPageCount(pdf.numPages)
        setPdfPageNumber(1)

        await renderPdfPage(pdf, 1)
      } catch (err) {
        if (loadingTask && pdfLoadingTaskRef.current === loadingTask) {
          pdfLoadingTaskRef.current = null
          void loadingTask.destroy()
        }

        setError(true)

        setMessage(
          err instanceof Error
            ? err.message
            : 'Unable to read this PDF.'
        )

        setFile(null)
        setIsPdf(false)
        setPdfDocument(null)
        setImagePreview('')
        setPdfPageCount(0)

        event.target.value = ''
      }

      return
    }

    // IMAGE FILE
    setImagePreview(URL.createObjectURL(selectedFile))
  }

  // --------------------------------------------------
  // HANDLE PDF PAGE CHANGE
  // --------------------------------------------------

  async function handlePdfPageChange(pageNumber: number) {
    if (
      !pdfDocument ||
      pageNumber < 1 ||
      pageNumber > pdfPageCount
    ) {
      return
    }

    try {
      setMessage('')
      setError(false)
      setExtracting(true)
      setColours([])

      await renderPdfPage(pdfDocument, pageNumber)

      setPdfPageNumber(pageNumber)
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

  // --------------------------------------------------
  // EXTRACT COLOURS
  // --------------------------------------------------

  async function handleExtract() {
    if (!imagePreview) return

    setExtracting(true)
    setMessage('')
    setError(false)

    try {
      const image = new window.Image()

      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()

        image.onerror = () =>
          reject(new Error('Unable to read this file.'))

        image.src = imagePreview
      })

      const extractedHexes = extractFourColours(image)

      setColours(
        extractedHexes.map((hex, index) => ({
          id: index + 1,
          colourName: `Extracted Colour ${index + 1}`,
          hex,
          role: ROLE_OPTIONS[index]?.value ?? 'supporting',
        }))
      )

      setMessage(
        'Four representative colours extracted successfully.'
      )
    } catch (err) {
      setError(true)

      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to extract colours.'
      )
    } finally {
      setExtracting(false)
    }
  }

  // --------------------------------------------------
  // REMOVE UPLOADED FILE
  // --------------------------------------------------

  function removeFile() {
    const loadingTask = pdfLoadingTaskRef.current

    pdfLoadingTaskRef.current = null

    if (loadingTask) {
      void loadingTask.destroy()
    }

    setFile(null)
    setImagePreview('')
    setPdfDocument(null)

    setPdfPageNumber(1)
    setPdfPageCount(0)

    setIsPdf(false)
    setColours([])

    setMessage('')
    setError(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // --------------------------------------------------
  // UPDATE EXTRACTED COLOUR
  // --------------------------------------------------

  function updateColour(
    id: number,
    field: 'colourName' | 'hex' | 'role',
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

  // --------------------------------------------------
  // REMOVE EXTRACTED COLOUR
  // --------------------------------------------------

  function removeColour(id: number) {
    if (colours.length <= 2) return

    setColours((current) =>
      current.filter((colour) => colour.id !== id)
    )
  }

  // --------------------------------------------------
  // SAVE PALETTE
  // --------------------------------------------------

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setMessage('')
    setError(false)

    // Validate file and colour count.
    if (!file || colours.length < 2 || colours.length > 4) {
      setError(true)

      setMessage(
        'Upload a file and extract at least two colours.'
      )

      return
    }

    // Validate palette name.
    if (!paletteName.trim()) {
      setError(true)
      setMessage('Please enter a palette name.')
      return
    }

    // Validate colour names.
    if (colours.some((colour) => !colour.colourName.trim())) {
      setError(true)
      setMessage('Please enter a name for every base colour.')
      return
    }

    // Validate HEX values.
    if (colours.some((colour) => !VALID_HEX.test(colour.hex))) {
      setError(true)
      setMessage('Please enter valid HEX values for all colours.')
      return
    }

    // Check duplicate HEX values.
    const hexValues = colours.map((colour) =>
      colour.hex.toUpperCase()
    )

    if (new Set(hexValues).size !== hexValues.length) {
      setError(true)
      setMessage('Duplicate HEX values are not allowed.')
      return
    }

    setSaving(true)

    try {
      // Create palette through Supabase RPC.
      const { data: paletteId, error: saveError } =
        await supabase.rpc('create_user_palette', {
          p_palette_name: paletteName.trim(),
          p_purpose: purpose.trim(),
          p_description: description.trim(),
          p_creation_source: 'image',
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

      // Retrieve saved base colours.
      const { data: savedColours, error: fetchError } =
        await supabase
          .from('base_colours')
          .select('id, hex')
          .eq('brand_palette_id', paletteId)

      if (fetchError) throw fetchError

      if (
        !savedColours ||
        savedColours.length !== colours.length
      ) {
        throw new Error(
          'Unable to retrieve all saved base colours.'
        )
      }

      // Save colour roles.
      for (const colour of colours) {
        if (!colour.role) continue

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

        const { error: roleError } = await supabase
          .from('base_colour_role_assignments')
          .insert({
            base_colour_id: savedColour.id,
            role_code: colour.role,
          })

        if (roleError) throw roleError
      }

      setMessage(
        'Your palette has been saved successfully!'
      )

      setTimeout(() => {
        navigate('/my-palettes')
      }, 1200)
    } catch (err) {
      console.error('Palette save failed:', err)

      setError(true)

      setMessage(
        err instanceof Error
          ? err.message
          : 'Unable to save your palette. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">

      {/* PAGE HEADING */}

      <div>
        <button
          type="button"
          onClick={() => navigate('/my-palettes')}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={17} />
          Back to My Palettes
        </button>

        <div className="rounded-3xl bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 px-7 py-7 md:px-9">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold text-violet-700">
            <Sparkles size={14} />
            IMAGE & DOCUMENT EXTRACTION
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Create Palette from File
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Upload an image or PDF and discover its colours.
            Review and customize the extracted palette before saving.
          </p>
        </div>
      </div>

      {/* MESSAGES */}

      {message && (
        <div
          className={`rounded-xl border p-4 text-sm ${error
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-green-200 bg-green-50 text-green-700'
            }`}
        >
          {message}
        </div>
      )}

      {/* FILE UPLOAD */}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

        <div>
          <h2 className="font-semibold text-slate-900">
            Upload Image or Document
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            JPG, JPEG, PNG, WEBP or PDF · Maximum 10 MB
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
          onChange={handleFileSelect}
          className="hidden"
        />

        {!imagePreview ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-56 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-violet-400 hover:bg-violet-50"
          >
            <Upload size={32} className="text-slate-400" />

            <span className="mt-3 text-sm font-semibold text-slate-700">
              Click to upload a file
            </span>

            <span className="mt-1 text-xs text-slate-500">
              Choose an image or PDF from your device
            </span>
          </button>
        ) : (
          <div className="space-y-4">

            {/* FILE PREVIEW */}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">

              <img
                src={imagePreview}
                alt="Uploaded file preview"
                className="max-h-96 w-full object-contain"
              />

              <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3">

                <div className="flex min-w-0 items-center gap-2">
                  <FileImage
                    size={17}
                    className="shrink-0 text-slate-400"
                  />

                  <span className="truncate text-xs text-slate-600">
                    {file?.name}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={removeFile}
                  title="Remove file"
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <X size={17} />
                </button>

              </div>
            </div>

            {/* PDF PAGE NAVIGATION */}

            {isPdf && (
              <div className="rounded-xl border border-slate-200 p-4">

                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Select PDF Page
                </p>

                <div className="flex items-center justify-between gap-3">

                  <button
                    type="button"
                    onClick={() =>
                      handlePdfPageChange(pdfPageNumber - 1)
                    }
                    disabled={
                      pdfPageNumber <= 1 || extracting
                    }
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-slate-600">
                    Page {pdfPageNumber} of {pdfPageCount}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      handlePdfPageChange(pdfPageNumber + 1)
                    }
                    disabled={
                      pdfPageNumber >= pdfPageCount ||
                      extracting
                    }
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 disabled:opacity-40"
                  >
                    Next
                  </button>

                </div>
              </div>
            )}

            {/* FILE ACTIONS */}

            <div className="flex flex-wrap gap-3">

              <button
                type="button"
                onClick={handleExtract}
                disabled={extracting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
              >
                {extracting ? (
                  <RefreshCw
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Sparkles size={16} />
                )}

                {extracting
                  ? 'Extracting...'
                  : 'Extract Colours'}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Change File
              </button>

            </div>
          </div>
        )}
      </section>

      {/* EXTRACTED COLOURS */}

      {colours.length > 0 && (
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Extracted Base Colours
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Customize the extracted colours before saving.
              </p>
            </div>

            <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
              {colours.length} / 4 colours
            </span>

          </div>

          {/* COLOUR PREVIEW */}

          <div className="flex h-20 overflow-hidden rounded-xl">
            {colours.map((colour) => (
              <div
                key={colour.id}
                className="flex-1"
                style={{ backgroundColor: colour.hex }}
                title={colour.hex}
              />
            ))}
          </div>

          {/* COLOUR EDITING */}

          <div className="grid gap-4 sm:grid-cols-2">

            {colours.map((colour, index) => (
              <div
                key={colour.id}
                className="space-y-4 rounded-xl border border-slate-200 p-4"
              >

                <div className="flex items-center justify-between">

                  <p className="text-sm font-semibold text-slate-800">
                    Colour {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeColour(colour.id)}
                    disabled={colours.length <= 2}
                    title="Remove colour"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

                {/* HEX EDITOR */}

                <div className="flex items-center gap-3">

                  <input
                    type="color"
                    value={
                      VALID_HEX.test(colour.hex)
                        ? colour.hex
                        : '#64748B'
                    }
                    onChange={(event) =>
                      updateColour(
                        colour.id,
                        'hex',
                        event.target.value.toUpperCase()
                      )
                    }
                    className="h-12 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                  />

                  <div className="min-w-0 flex-1">

                    <p className="text-xs text-slate-500">
                      HEX Code
                    </p>

                    <input
                      value={colour.hex}
                      onChange={(event) =>
                        updateColour(
                          colour.id,
                          'hex',
                          event.target.value.toUpperCase()
                        )
                      }
                      maxLength={7}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm uppercase outline-none focus:border-violet-400"
                    />

                  </div>
                </div>

                {/* COLOUR NAME */}

                <div>

                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Colour Name
                  </label>

                  <input
                    value={colour.colourName}
                    onChange={(event) =>
                      updateColour(
                        colour.id,
                        'colourName',
                        event.target.value
                      )
                    }
                    maxLength={60}
                    placeholder="e.g. Royal Blue"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                  />

                </div>

                {/* COLOUR ROLE */}

                <div>

                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Colour Role
                  </label>

                  <select
                    value={colour.role}
                    onChange={(event) =>
                      updateColour(
                        colour.id,
                        'role',
                        event.target.value
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                  >

                    <option value="">
                      No role selected
                    </option>

                    {ROLE_OPTIONS.map((role) => (
                      <option
                        key={role.value}
                        value={role.value}
                      >
                        {role.label}
                      </option>
                    ))}

                  </select>

                </div>

              </div>
            ))}

          </div>

          {/* EXTRACT AGAIN */}

          <button
            type="button"
            onClick={handleExtract}
            disabled={extracting || !imagePreview}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Extract Again
          </button>

          <p className="text-xs text-slate-400">
            You can keep between 2 and 4 extracted colours.
          </p>

        </section>
      )}

      {/* PALETTE DETAILS */}

      {colours.length >= 2 && (
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 md:p-7">

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Palette Details
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Give your extracted palette a name.
              </p>
            </div>

            {/* PALETTE NAME */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Palette Name <span className="text-rose-500">*</span>
              </label>

              <input
                required
                value={paletteName}
                onChange={(event) =>
                  setPaletteName(event.target.value)
                }
                placeholder="e.g. Earthy Autumn"
                maxLength={50}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {paletteName.length}/50
              </p>

            </div>

            {/* PURPOSE */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Purpose

                <span className="ml-2 font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <input
                value={purpose}
                onChange={(event) =>
                  setPurpose(event.target.value)
                }
                placeholder="e.g. Branding, Website design"
                maxLength={150}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {purpose.length}/150
              </p>

            </div>

            {/* DESCRIPTION */}

            <div>

              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description

                <span className="ml-2 font-normal text-slate-400">
                  Optional
                </span>
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                placeholder="Describe the inspiration behind your palette..."
                rows={3}
                maxLength={300}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-violet-400"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {description.length}/300
              </p>

            </div>

          </section>

          {/* FORM ACTIONS */}

          <div className="flex flex-wrap justify-end gap-3">

            <button
              type="button"
              onClick={() => navigate('/my-palettes')}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />

              {saving
                ? 'Saving Palette...'
                : 'Save Palette'}
            </button>

          </div>

        </form>
      )}

    </div>
  )
}

export default CreateImagePalette
