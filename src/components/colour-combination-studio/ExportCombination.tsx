import { useRef, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { toJpeg, toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import JSZip from 'jszip';

import WebsiteStudio from './WebsiteStudio';
import MobileStudio from './MobileStudio';
import MarketingStudio from './MarketingStudio';

import {
  getDesignTypes,
  getSavedDesignDetails,
  type DesignCategory,
  type DesignType,
  type ColourCombination,
} from '../../services/colour-intelligence/colourCombinationEngine';

type BaseColour = {
  id: string;
  colourName: string;
  hex: string;
};

type ShadeColourRecord = {
  id: string;
  shade_type: 'L' | 'D';
  level: number;
  shade_name: string | null;
  hex: string;
  usage_role: string | null;
};

type ShadeCardRecord = {
  id: string;
  base_colour_id: string;
  is_customized: boolean;
  shade_colours: ShadeColourRecord[];
};

type SavedCombinationRecord = {
  id: string;
  combination_name: string;
  combination_data: ColourCombination;
  created_at: string;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  paletteName: string;
  baseColours: BaseColour[];
  shadeCards: ShadeCardRecord[];
  combinations: SavedCombinationRecord[];
};

type PreviewProps = {
  combination: ColourCombination;
  mode: 'light' | 'dark';
  orientation: 'portrait' | 'landscape';
};

type ExportFormat = 'pdf' | 'png' | 'jpg';
type PageOrientation = 'portrait' | 'landscape';

const A4_DIMENSIONS = {
  portrait: { width: 794, height: 1123, canvasWidth: 1654, canvasHeight: 2339 },
  landscape: { width: 1123, height: 794, canvasWidth: 2339, canvasHeight: 1654 },
};

function CombinationPreview({
  combination,
  mode,
  orientation,
}: PreviewProps) {
  const details = getSavedDesignDetails(combination);
  const category = details.category as DesignCategory;
  const designType = details.designType as DesignType;

  const getSlot = (role: string) =>
    combination.slots.find((slot) => slot.role === role)?.shade;

  const primary = getSlot('Primary');

  if (!primary) return null;

  const secondary = getSlot('Secondary') ?? primary;
  const accent = getSlot('Accent') ?? secondary;
  const supporting = getSlot('Supporting') ?? secondary;
  const additional = getSlot('Additional') ?? accent;

  const previewProps = {
    designType,
    primaryColour: primary,
    secondaryColour: secondary,
    accentColour: accent,
    supportingColour: supporting,
    additionalColour: additional,
    text: {
      hex: mode === 'dark' ? '#F8FAFC' : '#1E293B',
    },
  };

  const isTallPreview = category === 'mobile';

  const zoom =
    orientation === 'portrait'
      ? isTallPreview
        ? 0.42
        : 0.38
      : isTallPreview
        ? 0.52
        : 0.45;

  return (
    <div
      className={`min-w-0 rounded-xl border border-slate-200 p-3 ${mode === 'dark' ? 'bg-[#111827]' : 'bg-white'
        }`}
    >
      <p
        className={`mb-3 text-xs font-semibold uppercase tracking-wider ${mode === 'dark' ? 'text-slate-300' : 'text-slate-500'
          }`}
      >
        {mode} preview
      </p>

      <div style={{ zoom }}>
        {category === 'website' && <WebsiteStudio {...previewProps} />}
        {category === 'mobile' && <MobileStudio {...previewProps} />}
        {category === 'marketing' && <MarketingStudio {...previewProps} />}
      </div>
    </div>
  );
}

export default function ExportCombination({
  isOpen,
  onClose,
  paletteName,
  baseColours,
  shadeCards,
  combinations,
}: Props) {
  const reportRef = useRef<HTMLDivElement>(null);

  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [orientation, setOrientation] = useState<PageOrientation>('landscape');
  const [exporting, setExporting] = useState(false);

  if (!isOpen) return null;

  const dimensions = A4_DIMENSIONS[orientation];
  const pageWidth = `${dimensions.width}px`;
  const pageHeight = `${dimensions.height}px`;

  const fileName = (paletteName || 'brand-palette')
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

  async function createA4Image(
    element: HTMLElement,
    imageFormat: Exclude<ExportFormat, 'pdf'>
  ): Promise<string> {
    const sourceImage =
      imageFormat === 'png'
        ? await toPng(element, {
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          cacheBust: true,
        })
        : await toJpeg(element, {
          pixelRatio: 2,
          quality: 0.95,
          backgroundColor: '#ffffff',
          cacheBust: true,
        });

    const image = new Image();

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => {
        reject(new Error('Unable to process an export page.'));
      };
      image.src = sourceImage;
    });

    const canvas = document.createElement('canvas');
    canvas.width = dimensions.canvasWidth;
    canvas.height = dimensions.canvasHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      throw new Error('Unable to create the export canvas.');
    }

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    const margin = 48;
    const availableWidth = canvas.width - margin * 2;
    const availableHeight = canvas.height - margin * 2;

    const scale = Math.min(
      availableWidth / image.naturalWidth,
      availableHeight / image.naturalHeight
    );

    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;

    context.drawImage(
      image,
      (canvas.width - drawWidth) / 2,
      (canvas.height - drawHeight) / 2,
      drawWidth,
      drawHeight
    );

    return imageFormat === 'png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/jpeg', 0.95);
  }

  async function handleExport() {
    const report = reportRef.current;

    if (!report || exporting) return;

    setExporting(true);

    try {
      const pages = Array.from(
        report.querySelectorAll<HTMLElement>('[data-export-page]')
      );

      if (!pages.length) {
        throw new Error('No export pages were found.');
      }

      if (format === 'pdf') {
        const pdf = new jsPDF({
          orientation,
          unit: 'mm',
          format: 'a4',
        });

        for (const [index, page] of pages.entries()) {
          const image = await createA4Image(page, 'png');

          if (index > 0) {
            pdf.addPage('a4', orientation);
          }

          pdf.addImage(
            image,
            'PNG',
            0,
            0,
            orientation === 'portrait' ? 210 : 297,
            orientation === 'portrait' ? 297 : 210
          );
        }

        pdf.save(`${fileName}-brand-palette-report.pdf`);
        return;
      }

      const zip = new JSZip();

      for (const [index, page] of pages.entries()) {
        const image = await createA4Image(page, format);

        zip.file(
          `${fileName}-page-${String(index + 1).padStart(2, '0')}.${format}`,
          image.split(',')[1],
          { base64: true }
        );
      }

      const zipBlob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `${fileName}-brand-palette-report-${format}.zip`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Export failed:', error);
      window.alert('Unable to export the report. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  const pageStyle = {
    width: pageWidth,
    minHeight: pageHeight,
    boxSizing: 'border-box' as const,
  };

  const gridColumns = orientation === 'portrait' ? 'grid-cols-2' : 'grid-cols-3';
  const shadeGridColumns =
    orientation === 'portrait' ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6">
      <div className="flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Export Brand Palette
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Preview and export your complete palette report.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={exporting}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
            title="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex flex-wrap items-end gap-5">
            <div>
              <label
                htmlFor="export-format"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                File format
              </label>
              <select
                id="export-format"
                value={format}
                onChange={(event) =>
                  setFormat(event.target.value as ExportFormat)
                }
                disabled={exporting}
                className="min-w-36 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="pdf">PDF</option>
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="export-orientation"
                className="mb-2 block text-xs font-semibold text-slate-700"
              >
                Page orientation
              </label>
              <select
                id="export-orientation"
                value={orientation}
                onChange={(event) =>
                  setOrientation(event.target.value as PageOrientation)
                }
                disabled={exporting}
                className="min-w-40 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            {format === 'pdf'
              ? 'One multi-page A4 PDF'
              : `ZIP containing individual A4 ${format.toUpperCase()} pages`}
          </p>
        </div>

        <div className="flex-1 overflow-auto bg-slate-200 p-4 sm:p-6">
          <div
            ref={reportRef}
            className="mx-auto space-y-6"
            style={{ width: pageWidth }}
          >
            <section
              data-export-page
              className="bg-white p-10 text-slate-900"
              style={pageStyle}
            >
              <header className="border-b border-slate-200 pb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                  ShadingView · Brand Palette Report
                </p>
                <h1 className="mt-4 text-3xl font-bold">
                  {paletteName || 'Untitled Palette'}
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                  Brand colours and saved design combinations
                </p>
              </header>

              <section className="mt-8">
                <h2 className="text-xl font-bold">Brand Base Colours</h2>

                <div className={`mt-5 grid gap-5 ${gridColumns}`}>
                  {baseColours.map((colour) => (
                    <div
                      key={colour.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div
                        className="h-24 rounded-lg border border-black/10"
                        style={{ backgroundColor: colour.hex }}
                      />
                      <p className="mt-3 text-sm font-semibold">
                        {colour.colourName}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-500">
                        {colour.hex.toUpperCase()}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <div className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-400">
                ShadingView · Brand Palette Report
              </div>
            </section>

            {baseColours.map((colour, index) => {
              const card = shadeCards.find(
                (item) => item.base_colour_id === colour.id
              );

              return (
                <section
                  key={colour.id}
                  data-export-page
                  className="bg-white p-10 text-slate-900"
                  style={pageStyle}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                    Brand Shade Cards · {index + 1}
                  </p>

                  <h2 className="mt-3 text-2xl font-bold">
                    {colour.colourName}
                  </h2>

                  <div className="mt-4 flex items-center gap-3">
                    <div
                      className="h-12 w-12 rounded-lg border border-black/10"
                      style={{ backgroundColor: colour.hex }}
                    />
                    <div>
                      <p className="text-sm font-semibold">Base Colour</p>
                      <p className="font-mono text-xs text-slate-500">
                        {colour.hex.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {card?.shade_colours?.length ? (
                    <div className={`mt-8 grid gap-4 ${shadeGridColumns}`}>
                      {card.shade_colours.map((shade) => (
                        <div
                          key={shade.id}
                          className="rounded-xl border border-slate-200 p-3"
                        >
                          <div
                            className="h-16 rounded-lg border border-black/10"
                            style={{ backgroundColor: shade.hex }}
                          />
                          <p className="mt-2 truncate text-xs font-semibold">
                            {shade.shade_name ||
                              `${shade.shade_type}${shade.level}`}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-slate-500">
                            {shade.hex.toUpperCase()}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {shade.shade_type === 'L' ? 'Light' : 'Dark'} ·
                            Level {shade.level}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            Role: {shade.usage_role || 'Not assigned'}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-6 text-sm text-slate-500">
                      No shade card available for this base colour.
                    </p>
                  )}

                  <div className="mt-10 border-t border-slate-200 pt-4 text-xs text-slate-400">
                    ShadingView · Brand Shade Cards
                  </div>
                </section>
              );
            })}

            {combinations.map((saved, index) => {
              const details = getSavedDesignDetails(
                saved.combination_data
              );

              const designLabel =
                getDesignTypes(details.category).find(
                  (item) => item.value === details.designType
                )?.label ?? 'Design';

              return (
                <section
                  key={saved.id}
                  data-export-page
                  className="bg-white p-10 text-slate-900"
                  style={pageStyle}
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                    Combination Details · {index + 1}
                  </p>

                  <h2 className="mt-3 text-2xl font-bold">
                    {saved.combination_name}
                  </h2>

                  <p className="mt-2 text-sm capitalize text-slate-500">
                    {details.category} · {designLabel}
                  </p>

                  <div className={`mt-6 grid gap-4 ${gridColumns}`}>
                    {saved.combination_data.slots.map((slot) => (
                      <div
                        key={slot.role}
                        className="rounded-xl border border-slate-200 p-3"
                      >
                        <div
                          className="h-14 rounded-lg border border-black/10"
                          style={{ backgroundColor: slot.shade.hex }}
                        />
                        <p className="mt-2 text-xs font-semibold">
                          {slot.role}
                        </p>
                        <p className="mt-1 font-mono text-xs text-slate-500">
                          {slot.shade.hex.toUpperCase()}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {slot.shade.baseColourName} ·{' '}
                          {slot.shade.shade_name ||
                            `${slot.shade.shade_type}${slot.shade.level}`}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-lg bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Primary / Supporting contrast
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {saved.combination_data.contrastRatio.toFixed(2)}:1
                    </p>
                  </div>

                  <div className="mt-7">
                    <h3 className="mb-4 text-sm font-bold">Design Preview</h3>

                    <div
                      className={
                        orientation === 'landscape'
                          ? 'grid grid-cols-2 items-start gap-4'
                          : 'space-y-5'
                      }
                    >
                      <CombinationPreview
                        combination={saved.combination_data}
                        mode="light"
                        orientation={orientation}
                      />
                      <CombinationPreview
                        combination={saved.combination_data}
                        mode="dark"
                        orientation={orientation}
                      />
                    </div>
                  </div>

                  <div className="mt-8 border-t border-slate-200 pt-4 text-xs text-slate-400">
                    ShadingView · Combination {index + 1}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
          <p className="text-xs text-slate-500">
            {combinations.length} saved combination(s) · {format.toUpperCase()} ·{' '}
            {orientation}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={exporting}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleExport}
              disabled={exporting || combinations.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Download size={16} />
              )}
              {exporting ? 'Exporting...' : 'Export Report'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}