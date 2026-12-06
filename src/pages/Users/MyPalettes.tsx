
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Palette,
  Plus,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Eye,
  Trash2,
  X,
} from 'lucide-react';

import { supabase } from '../../services/Supabase';
import { useAuth } from '../../hooks/useAuth';
import CreatePaletteModal from '../../components/CreatePaletteModal';

type BaseColour = {
  id: string;
  colour_name: string;
  hex: string;
  shade_cards: { id: string } | { id: string }[] | null;
};

type PaletteRecord = {
  id: string;
  palette_name: string;
  brand_palette_purpose: string | null;
  brand_palette_description: string | null;
  created_at: string;
  updated_at: string;
  base_colours: BaseColour[];
};

const PAGE_SIZE = 8;

export default function MyPalettes() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [palettes, setPalettes] = useState<PaletteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedPalette, setSelectedPalette] =
    useState<PaletteRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, sortBy]);

  useEffect(() => {
    let active = true;

    async function fetchPalettes() {
      if (!user) {
        setPalettes([]);
        setTotalCount(0);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      const from = (page - 1) * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('brand_palettes')
        .select(
          `
            id,
            palette_name,
            brand_palette_purpose,
            brand_palette_description,
            created_at,
            updated_at,
            base_colours (
              id,
              colour_name,
              hex,
              shade_cards (
                id
              )
            )
          `,
          { count: 'exact' }
        )
        .eq('owner_user_id', user.id);

      if (search.trim()) {
        query = query.ilike('palette_name', `%${search.trim()}%`);
      }

      if (sortBy === 'oldest') {
        query = query.order('created_at', { ascending: true });
      } else if (sortBy === 'alphabetical') {
        query = query.order('palette_name', { ascending: true });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, count, error: fetchError } = await query.range(from, to);

      if (!active) return;

      if (fetchError) {
        console.error('Unable to fetch palettes:', fetchError.message);
        setError('Unable to load your palettes. Please try again.');
      } else {
        setPalettes((data ?? []) as PaletteRecord[]);
        setTotalCount(count ?? 0);
      }

      setLoading(false);
    }

    fetchPalettes();

    return () => {
      active = false;
    };
  }, [user, search, sortBy, page]);

  function handleCreateMethod(method: 'manual' | 'extraction' | 'ai') {
    setIsCreateModalOpen(false);

    if (method === 'manual') {
      navigate('/create-palette');
    } else if (method === 'extraction') {
      navigate('/create-image-palette');
    } else {
      navigate('/create-ai-palette');
    }
  }

  async function handleDeletePalette() {
    if (!selectedPalette || !user || deleting) return;

    setDeleting(true);
    setDeleteError('');

    const { error: deleteError } = await supabase
      .from('brand_palettes')
      .delete()
      .eq('id', selectedPalette.id)
      .eq('owner_user_id', user.id);

    if (deleteError) {
      console.error('Unable to delete palette:', deleteError.message);
      setDeleteError('Unable to delete this palette. Please try again.');
      setDeleting(false);
      return;
    }

    const updatedPalettes = palettes.filter(
      (palette) => palette.id !== selectedPalette.id
    );

    setPalettes(updatedPalettes);
    setTotalCount((count) => Math.max(0, count - 1));
    setSelectedPalette(null);
    setDeleting(false);

    if (updatedPalettes.length === 0 && page > 1) {
      setPage((current) => current - 1);
    }
  }

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-100 via-purple-50 to-indigo-100 px-7 py-6 md:px-10 md:py-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-violet-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-1/3 h-48 w-48 rounded-full bg-indigo-300/30 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-violet-700">
              <Palette size={14} />
              YOUR CREATIVE COLLECTION
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-4xl">
              My Palettes
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 md:text-base">
              All your colour collections, together in one place. Save the
              colours you love and build your own creative library.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-700"
          >
            <Plus size={18} />
            Create Palette
          </button>
        </div>
      </section>

      <section className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Search size={18} className="shrink-0 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your palettes..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <SlidersHorizontal size={17} className="text-slate-500" />
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="bg-transparent text-sm text-slate-700 outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </div>
      </section>

      {!loading && !error && totalCount > 0 && (
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Your Collection
          </h2>
          <span className="text-sm text-slate-500">
            {totalCount} {totalCount === 1 ? 'Palette' : 'Palettes'}
          </span>
        </div>
      )}

      {loading && (
        <section className="flex min-h-[200px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <p className="text-sm text-slate-500">Loading your palettes...</p>
        </section>
      )}

      {!loading && error && (
        <section className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </section>
      )}

      {!loading && !error && totalCount === 0 && (
        <section className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <Palette size={30} />
          </div>

          <h2 className="text-xl font-semibold text-slate-900">
            {search.trim()
              ? 'No matching palettes found'
              : 'Your collection starts here'}
          </h2>

          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {search.trim()
              ? 'Try searching with a different palette name.'
              : "You haven't created any palettes yet. Start collecting colours and build your creative library."}
          </p>

          {!search.trim() && (
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <Plus size={17} />
              Create your first palette
            </button>
          )}
        </section>
      )}

      {!loading && !error && palettes.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {palettes.map((item) => {
            const totalColours = item.base_colours.length;

            const generatedShadeCards = item.base_colours.filter((colour) => {
              const cards = colour.shade_cards;
              return Array.isArray(cards) ? cards.length > 0 : cards !== null;
            }).length;

            const shadeStatus =
              generatedShadeCards === 0
                ? 'none'
                : generatedShadeCards === totalColours
                  ? 'all'
                  : 'partial';

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
              >
                <div className="relative flex h-16 overflow-hidden rounded-t-xl">
                  {item.base_colours.map((colour) => (
                    <div
                      key={colour.id}
                      className="group/colour relative flex-1"
                      style={{ backgroundColor: colour.hex }}
                      title={colour.colour_name}
                    >
                      <span className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 translate-y-1 rounded-md bg-slate-900 px-2 py-1 text-[10px] font-medium text-white opacity-0 shadow transition-all group-hover/colour:translate-y-0 group-hover/colour:opacity-100">
                        {colour.colour_name}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 truncate text-sm font-semibold text-slate-900">
                      {item.palette_name}
                    </h3>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => navigate(`/my-palettes/${item.id}`)}
                        aria-label={`View ${item.palette_name}`}
                        title="View palette"
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPalette(item);
                          setDeleteError('');
                        }}
                        aria-label={`Delete ${item.palette_name}`}
                        title="Delete palette"
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {totalColours} {totalColours === 1 ? 'Colour' : 'Colours'}
                    </span>

                    <span
                      className={`rounded-full px-2 py-1 font-medium ${shadeStatus === 'all'
                          ? 'bg-green-50 text-green-700'
                          : shadeStatus === 'partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                    >
                      {shadeStatus === 'all'
                        ? 'Shades Generated'
                        : shadeStatus === 'partial'
                          ? 'Partially Generated'
                          : 'No Shades'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-end gap-2 pt-3">
          <button
            type="button"
            onClick={() => setPage((current) => current - 1)}
            disabled={page === 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setPage(pageNumber)}
                className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${page === pageNumber
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
              >
                {pageNumber}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={page === totalPages}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {selectedPalette && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
          onClick={() => {
            if (!deleting) {
              setSelectedPalette(null);
              setDeleteError('');
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-palette-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Trash2 size={21} />
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPalette(null);
                  setDeleteError('');
                }}
                disabled={deleting}
                aria-label="Close dialog"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <h2
              id="delete-palette-title"
              className="text-lg font-semibold text-slate-900"
            >
              Delete palette?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-900">
                {selectedPalette.palette_name}
              </span>
              ? Its base colours, shade cards, saved combinations, and colour
              intelligence runs will also be permanently deleted.
            </p>

            <p className="mt-3 text-xs text-rose-600">
              This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedPalette(null);
                  setDeleteError('');
                }}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeletePalette}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={15} />
                {deleting ? 'Deleting...' : 'Delete Palette'}
              </button>
            </div>
          </section>
        </div>
      )}

      <CreatePaletteModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSelect={handleCreateMethod}
      />
    </div>
  );
}
