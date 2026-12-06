
import { X, Palette, Image, Sparkles, ChevronRight } from 'lucide-react'

interface CreatePaletteModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (method: 'manual' | 'extraction' | 'ai') => void
}

const creationMethods = [
  {
    id: 'manual',
    title: 'Manual Creation',
    icon: Palette,
    iconStyle: 'bg-violet-100 text-violet-700',
  },
  {
    id: 'extraction',
    title: 'Image / Document Extraction',
    icon: Image,
    iconStyle: 'bg-amber-100 text-amber-700',
  },
  {
    id: 'ai',
    title: 'AI Generation',
    icon: Sparkles,
    iconStyle: 'bg-indigo-100 text-indigo-700',
  },
] as const

function CreatePaletteModal({
  isOpen,
  onClose,
  onSelect,
}: CreatePaletteModalProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-palette-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="create-palette-title"
              className="text-2xl font-bold text-slate-900"
            >
              Create a Palette
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose how you'd like to create your colour palette.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-3">
          {creationMethods.map(({ id, title, icon: Icon, iconStyle }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-violet-300 hover:bg-violet-50/40"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
              >
                <Icon size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-slate-800 transition group-hover:text-violet-700">
                  {title}
                </h3>
              </div>
              <ChevronRight
                size={19}
                className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-600"
              />
            </button>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-slate-400">
          You can review and manage your palette after creation.
        </p>
      </div>
    </div>
  )
}
export default CreatePaletteModal