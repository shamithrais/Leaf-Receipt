import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import html2canvas from 'html2canvas-pro';
import {
  ArrowLeftRight,
  BookmarkPlus,
  Check,
  ChevronRight,
  Download,
  Pencil,
  Printer,
  RotateCcw,
  Scale,
  Undo2,
} from 'lucide-react';
import type {
  BillLine,
  BillSummary,
  EquivalentUnit,
  LanguageCode,
  SwapFilter,
  SwapSuggestion,
} from '../types/receipt';
import {
  BUCKET_LITRES,
  calculateScaledTotals,
  convertEquivalent,
  formatLitres,
} from '../utils/waterCalc';
import {
  HandBucketSvg,
  HandGlassSvg,
  HandLeafIcon,
  HandShowerDropSvg,
  ScissorIcon,
  StampBadge,
} from './HandIcons';
import { WaterSplitBar } from './WaterSplitBar';

interface PrintedReceiptProps {
  dishTitle: string;
  bill: BillSummary;
  lang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  previousTotalBeforeSwap: number | null;
  availableSwaps: SwapSuggestion[];
  swapFilter: SwapFilter;
  onSwapFilterChange: (filter: SwapFilter) => void;
  appliedSwap: SwapSuggestion | null;
  onApplySwap: (swap: SwapSuggestion) => void;
  onUndoSwap: () => void;
  onInspectLine: (line: BillLine) => void;
  onEditItems: () => void;
  onCompare: () => void;
  onNewBill: () => void;
  onSaveToDay: (slotLabel: string) => void;
  onWasteChange: (pct: number) => void;
  onScaleChange?: (scale: number) => void;
  onPlayStamp: () => void;
  onPlayPaper: () => void;
  reducedMotion: boolean;
  skipIntro?: boolean;
}

const LANG_OPTIONS: Array<[LanguageCode, string]> = [
  ['en', 'EN'],
  ['hi', 'HI'],
  ['kn', 'KN'],
  ['ta', 'TA'],
];

const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Snack', 'Dinner'] as const;

export function PrintedReceipt({
  dishTitle,
  bill,
  lang,
  onLangChange,
  previousTotalBeforeSwap,
  availableSwaps,
  swapFilter,
  onSwapFilterChange,
  appliedSwap,
  onApplySwap,
  onUndoSwap,
  onInspectLine,
  onEditItems,
  onCompare,
  onNewBill,
  onSaveToDay,
  onWasteChange,
  onScaleChange,
  onPlayStamp,
  onPlayPaper,
  reducedMotion,
  skipIntro = false,
}: PrintedReceiptProps) {
  const receiptCaptureRef = useRef<HTMLDivElement>(null);
  const tearDragStartX = useRef<number | null>(null);

  const [revealedCount, setRevealedCount] = useState(
    reducedMotion || skipIntro ? bill.lines.length : 0,
  );
  const [displayTotal, setDisplayTotal] = useState(
    reducedMotion || skipIntro ? bill.totalLitres : 0,
  );
  const [stampShown, setStampShown] = useState(reducedMotion || skipIntro);
  const [padShake, setPadShake] = useState(false);

  // Interactive tear-and-fold stub
  const [stubTorn, setStubTorn] = useState(false);
  const [tearProgress, setTearProgress] = useState(0); // 0..1 while dragging scissor
  const [eqUnit, setEqUnit] = useState<EquivalentUnit>('buckets');

  // Portion multiplier, yearly frequency & plate waste
  const [multiplier, setMultiplier] = useState<1 | 2 | 4>(1);
  const [yearlyWeekly, setYearlyWeekly] = useState(false);
  const [wastePercent, setWastePercent] = useState(0);

  // Multi-swap cycling
  const [swapIndex, setSwapIndex] = useState(0);
  useEffect(() => {
    setSwapIndex(0);
  }, [swapFilter, availableSwaps.length]);
  const activeSwap = availableSwaps[swapIndex % Math.max(1, availableSwaps.length)] ?? null;

  // Save to Day Roll picker
  const [slotPickerOpen, setSlotPickerOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // PNG export & celebration
  const [savingImage, setSavingImage] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [fallingLeafKey, setFallingLeafKey] = useState(0);

  const isPrinting = revealedCount < bill.lines.length;

  const { scaledLitres, wastedLitres, wastedBuckets } = calculateScaledTotals(
    bill.totalLitres,
    multiplier,
    yearlyWeekly,
    wastePercent,
  );

  // Reveal lines sequentially
  useEffect(() => {
    if (reducedMotion || skipIntro) {
      setRevealedCount(bill.lines.length);
      setDisplayTotal(scaledLitres);
      setStampShown(true);
      return;
    }
    if (revealedCount >= bill.lines.length) return;
    const timer = window.setTimeout(() => {
      setRevealedCount((prev) => prev + 1);
    }, revealedCount === 0 ? 160 : 145);
    return () => window.clearTimeout(timer);
  }, [revealedCount, bill.lines.length, reducedMotion, skipIntro, scaledLitres]);

  // Count-up total & stamp slam
  useEffect(() => {
    if (revealedCount < bill.lines.length) return;
    if (reducedMotion || skipIntro) {
      setDisplayTotal(scaledLitres);
      setStampShown(true);
      return;
    }
    const start = performance.now();
    const duration = 380;
    let rafId = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayTotal(Math.round(scaledLitres * eased));
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else if (!stampShown) {
        setStampShown(true);
        setPadShake(true);
        onPlayStamp();
        window.setTimeout(() => setPadShake(false), 260);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealedCount, bill.lines.length, scaledLitres, reducedMotion, skipIntro]);

  useEffect(() => {
    if (stampShown && !isPrinting) {
      setDisplayTotal(scaledLitres);
    }
  }, [scaledLitres, stampShown, isPrinting]);

  const handleSkipPrinting = () => {
    if (isPrinting || !stampShown) {
      setRevealedCount(bill.lines.length);
      setDisplayTotal(scaledLitres);
      setStampShown(true);
    }
  };

  const handleToggleTear = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) e.stopPropagation();
    onPlayPaper();
    setTearProgress(0);
    setStubTorn((prev) => !prev);
  };

  const handleTearPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    tearDragStartX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleTearPointerMove = (e: React.PointerEvent) => {
    if (tearDragStartX.current === null || stubTorn) return;
    const delta = Math.max(0, e.clientX - tearDragStartX.current);
    const pct = Math.min(1, delta / 140);
    setTearProgress(pct);
    if (pct >= 0.85) {
      tearDragStartX.current = null;
      setTearProgress(0);
      onPlayPaper();
      setStubTorn(true);
    }
  };

  const handleTearPointerUp = () => {
    tearDragStartX.current = null;
    setTearProgress(0);
  };

  const handleSwapClick = (swap: SwapSuggestion) => {
    onPlayPaper();
    setFallingLeafKey((k) => k + 1);
    onApplySwap(swap);
  };

  const handleWasteSelect = (pct: number) => {
    onPlayPaper();
    setWastePercent(pct);
    onWasteChange(pct);
  };

  const handleSaveSlot = (slot: string) => {
    onPlayStamp();
    onSaveToDay(slot);
    setSlotPickerOpen(false);
    setSavedNotice(
      factor > 1
        ? `Saved 1-plate meal to today's roll (${slot})`
        : `Saved to today's roll (${slot})`,
    );
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleSaveImage = async () => {
    if (!receiptCaptureRef.current) return;
    setSavingImage(true);
    setSaveMessage(null);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const canvas = await html2canvas(receiptCaptureRef.current, {
        backgroundColor: '#B8946A',
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const slug = dishTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'meal';
      link.download = `leaf-receipt-${slug}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setSaveMessage('Receipt saved as PNG.');
    } catch {
      setSaveMessage('Could not export image in this browser. Try Print slip instead.');
    } finally {
      setSavingImage(false);
    }
  };

  // Equivalents calculations
  const eq = convertEquivalent(scaledLitres, eqUnit);
  const iconCap = 20;
  const drawCount = Math.min(iconCap, Math.ceil(eq.value));
  const extraCount = Math.max(0, Math.ceil(eq.value) - iconCap);
  const receiptDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Scale line litres cleanly when multiplier or yearly is active
  const factor = multiplier * (yearlyWeekly ? 52 : 1);
  const scaledSplit = {
    ...bill.split,
    green: Math.round(bill.split.green * factor * 10) / 10,
    blue: Math.round(bill.split.blue * factor * 10) / 10,
    grey: Math.round(bill.split.grey * factor * 10) / 10,
  };

  useEffect(() => {
    onScaleChange?.(factor);
  }, [factor, onScaleChange]);

  return (
    <div className="w-full max-w-[660px] mx-auto relative">
      {/* Subtle falling leaf on swap */}
      <AnimatePresence>
        {fallingLeafKey > 0 && !reducedMotion && (
          <motion.div
            key={fallingLeafKey}
            initial={{ y: -24, x: 40, opacity: 0.95, rotate: -10 }}
            animate={{ y: 240, x: 110, opacity: 0, rotate: 65 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-0 right-12 z-20"
            aria-hidden="true"
          >
            <HandLeafIcon className="w-9 h-9" color="var(--print)" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Capture container (transparent on screen — clean kraft background applied on PNG export) */}
      <div ref={receiptCaptureRef} className="p-2 sm:p-4">
        {/* MAIN TOP RECEIPT */}
        <motion.article
          aria-label={`Printed water receipt for ${dishTitle}`}
          onClick={handleSkipPrinting}
          animate={
            padShake && !reducedMotion
              ? { y: [0, 3, -1, 0], x: [0, -2, 2, 0] }
              : { y: 0, x: 0 }
          }
          transition={{ duration: 0.24 }}
          className={`bill-paper bill-margin-rule px-5 sm:px-9 pt-7 pb-6 relative cursor-default ${
            stubTorn ? '' : 'torn-bottom pb-9'
          }`}
        >
          {/* Receipt Header */}
          <header className="text-center border-b-2 border-[var(--print)] pb-4">
            <div className="inline-flex items-center justify-center gap-2">
              <img
                src="/assets/aistudio/leaf-receipt-logo-transparent_d1bbe3fd.png"
                alt=""
                width={38}
                height={38}
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <h2 className="font-display text-[36px] sm:text-[42px] leading-none text-[var(--print)]">
                Leaf Receipt
              </h2>
            </div>
            <p className="font-hand text-[19px] text-[var(--ink)] mt-1 [text-wrap:balance]">
              Every meal has a bill you never see.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-ui text-[var(--print)]">
              <span>{receiptDate}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="font-semibold">{dishTitle || 'Custom meal'}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span>Global averages (WFN)</span>
            </div>

            {/* Quiet local language toggle inside receipt header */}
            <div
              className="no-print mt-3 inline-flex items-center border border-[var(--print)]/45 divide-x divide-[var(--print)]/35 bg-[#FBF1EE]"
              role="group"
              aria-label="Ingredient language"
              onClick={(e) => e.stopPropagation()}
            >
              {LANG_OPTIONS.map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLangChange(code)}
                  aria-pressed={lang === code}
                  className={`min-h-[30px] px-2.5 text-[11px] font-semibold tracking-wider transition-colors cursor-pointer ${
                    lang === code
                      ? 'bg-[var(--print)] text-[#FBF1EE]'
                      : 'text-[var(--ink)] hover:bg-[var(--paper)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </header>

          {/* Column labels */}
          <div className="mt-4 pb-2 border-b border-[var(--print)]/50 grid grid-cols-[1fr_54px_106px] sm:grid-cols-[1fr_68px_120px] gap-2 text-xs font-ui font-semibold uppercase tracking-[0.08em] text-[var(--print)]">
            <span>Ingredient (tap for plant)</span>
            <span className="text-right">Grams</span>
            <span className="text-right">Litres</span>
          </div>

          {/* Line items */}
          <ul className="divide-y divide-[var(--print)]/20" aria-label="Receipt line items">
            {bill.lines.map((line, index) => {
              const isVisible = index < revealedCount || reducedMotion || skipIntro;
              const isUncounted = line.status === 'not_counted';
              const shownLitres = line.litres !== null ? line.litres * factor : null;

              return (
                <motion.li
                  key={line.id}
                  initial={reducedMotion || skipIntro ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                  animate={
                    isVisible
                      ? { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
                      : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
                  }
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className={isUncounted ? 'border-b border-dotted border-[var(--stamp)]/60' : ''}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectLine(line);
                    }}
                    className="w-full py-2 px-1 -mx-1 grid grid-cols-[1fr_54px_106px] sm:grid-cols-[1fr_68px_120px] gap-2 items-baseline text-left hover:bg-[var(--print)]/8 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      {line.isSwappedIn && line.swappedFromName && (
                        <div className="text-xs font-hand text-[var(--stamp)]/80 line-through decoration-[var(--stamp)] decoration-2 leading-tight mb-0.5">
                          {line.swappedFromName}{' '}
                          {line.swappedFromLitres !== undefined &&
                            `(${formatLitres(line.swappedFromLitres * factor)})`}
                        </div>
                      )}
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-hand text-[20px] sm:text-[21px] text-[var(--ink)] leading-snug group-hover:underline">
                          {line.displayName}
                        </span>
                        {line.entry?.isAnimalProduct && (
                          <span className="font-ui text-[11px] font-medium text-[var(--stamp)]">
                            animal
                          </span>
                        )}
                        {line.isSwappedIn && (
                          <span className="font-ui text-[11px] font-semibold text-[var(--print)]">
                            swapped in
                          </span>
                        )}
                      </div>
                      {line.entry && !isUncounted && (
                        <div className="text-[11px] italic text-[var(--ink-muted)] leading-tight truncate">
                          {line.entry.plant}
                        </div>
                      )}
                    </div>

                    <span className="text-right font-hand text-[19px] text-[var(--ink)] tabular-nums">
                      {line.grams * factor}g
                    </span>

                    <span
                      className={`text-right tabular-nums whitespace-nowrap ${
                        isUncounted
                          ? 'text-[var(--stamp)] font-ui text-[11px] font-semibold uppercase tracking-wide self-center'
                          : 'font-hand text-[20px] text-[var(--ink)] font-bold'
                      }`}
                    >
                      {isUncounted || shownLitres === null ? 'Not counted' : formatLitres(shownLitres)}
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>

          {/* Plate waste red-ink line (appears cleanly only when > 0) */}
          <AnimatePresence initial={false}>
            {wastePercent > 0 && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="mt-2 py-2 border-y border-dashed border-[var(--stamp)]/70 flex items-baseline justify-between gap-2 text-[var(--stamp)]"
              >
                <span className="font-hand text-[19px] leading-snug">
                  Left on plate ({wastePercent}%) → binned
                </span>
                <span className="font-hand text-[19px] font-bold tabular-nums whitespace-nowrap">
                  {wastedLitres.toLocaleString('en-US')} L ({wastedBuckets} buckets)
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {isPrinting && (
            <p className="mt-2 text-center text-xs text-[var(--ink-muted)]">
              Tap the bill to skip writing animation
            </p>
          )}

          {/* Compact Portion / Yearly / Waste Strip */}
          <div
            className="no-print mt-4 pt-3 border-t border-dashed border-[var(--print)]/35 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs font-ui"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Portion multiplier">
              <span className="text-[var(--print)] font-semibold mr-1">Plates:</span>
              {([1, 2, 4] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onPlayPaper();
                    setMultiplier(m);
                  }}
                  aria-pressed={multiplier === m}
                  className={`min-h-[30px] px-2 border font-semibold cursor-pointer transition-colors ${
                    multiplier === m
                      ? 'bg-[var(--ink)] text-[#FBF1EE] border-[var(--ink)]'
                      : 'border-[var(--ink)]/40 text-[var(--ink)] hover:border-[var(--ink)]'
                  }`}
                >
                  ×{m}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  onPlayPaper();
                  setYearlyWeekly((prev) => !prev);
                }}
                aria-pressed={yearlyWeekly}
                className={`min-h-[30px] px-2.5 border font-semibold cursor-pointer transition-colors ml-1 ${
                  yearlyWeekly
                    ? 'bg-[var(--print)] text-[#FBF1EE] border-[var(--print)]'
                    : 'border-[var(--print)]/45 text-[var(--print)] hover:border-[var(--print)]'
                }`}
              >
                Yearly (52×)
              </button>
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Food left on plate">
              <span className="text-[var(--stamp)] font-semibold mr-0.5">Left on plate:</span>
              {[0, 10, 25, 50].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleWasteSelect(pct)}
                  aria-pressed={wastePercent === pct}
                  className={`min-h-[30px] px-2 border font-semibold cursor-pointer transition-colors tabular-nums ${
                    wastePercent === pct
                      ? 'bg-[var(--stamp)] text-[#FBF1EE] border-[var(--stamp)]'
                      : 'border-[var(--stamp)]/40 text-[var(--stamp)] hover:border-[var(--stamp)]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Totals & Ink Stamp */}
          <div className="mt-4 pt-4 border-t-2 border-double border-[var(--print)] flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0 flex-1">
              {previousTotalBeforeSwap !== null && appliedSwap && (
                <p className="font-hand text-[19px] text-[var(--stamp)]/80 leading-none mb-1">
                  <span className="strike-draw inline-block tabular-nums">
                    Old total: {(previousTotalBeforeSwap * factor).toLocaleString('en-US')} L
                  </span>
                </p>
              )}

              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
                  {bill.isPartial ? 'Partial total' : 'Estimated total'}
                  {multiplier > 1 ? ` · ${multiplier} plates` : ''}
                  {yearlyWeekly ? ' · per year' : ''}
                </span>
              </div>

              <div
                className="font-hand text-[40px] sm:text-[46px] font-bold leading-none text-[var(--ink)] tabular-nums mt-1"
                data-testid="receipt-total"
              >
                {displayTotal.toLocaleString('en-US')} L
              </div>

              <p className="text-xs text-[var(--ink-muted)] mt-1.5 tabular-nums">
                {(scaledLitres / BUCKET_LITRES).toFixed(1)} buckets (1 bucket = {BUCKET_LITRES} L) ·{' '}
                {bill.totalGrams * factor} g raw
              </p>

              {bill.isPartial && (
                <p className="text-xs font-semibold text-[var(--stamp)] mt-1">
                  {bill.uncountedCount} item{bill.uncountedCount > 1 ? 's' : ''} marked &ldquo;Not counted&rdquo; — actual total is higher.
                </p>
              )}

              {/* Subtle flat Green / Blue / Grey bar */}
              <WaterSplitBar split={bill.split} compact reducedMotion={reducedMotion} />
            </div>

            <motion.div
              initial={reducedMotion || skipIntro ? false : { scale: 1.65, opacity: 0, rotate: -14 }}
              animate={stampShown ? { scale: 1, opacity: 1, rotate: -5 } : { scale: 1.65, opacity: 0 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 360, damping: 18 }
              }
              className="shrink-0"
            >
              <StampBadge
                text={
                  wastePercent > 0
                    ? `${wastePercent}% WASTED`
                    : bill.isPartial
                    ? 'PARTIAL BILL'
                    : appliedSwap
                    ? 'WATER SAVED'
                    : 'NATURE BILL'
                }
                subtext={
                  wastePercent > 0
                    ? `${wastedBuckets} BUCKETS`
                    : appliedSwap
                    ? `-${formatLitres(appliedSwap.savedLitres * factor)}`
                    : bill.isPartial
                    ? `${bill.uncountedCount} UNCOUNTED`
                    : 'WFN DATA'
                }
                variant={bill.isPartial || wastePercent > 0 ? 'red' : 'green'}
              />
            </motion.div>
          </div>

          {/* HIGHLIGHTED INTERACTIVE TEAR PERFORATION LINE */}
          <div className="no-print mt-6 -mx-5 sm:-mx-9">
            <button
              type="button"
              onClick={handleToggleTear}
              onPointerDown={handleTearPointerDown}
              onPointerMove={handleTearPointerMove}
              onPointerUp={handleTearPointerUp}
              onPointerCancel={handleTearPointerUp}
              aria-expanded={stubTorn}
              className="tear-strip w-full px-5 sm:px-9 py-3 flex items-center justify-between gap-3 cursor-pointer relative overflow-hidden"
            >
              {/* Animated slice progress fill while dragging */}
              {tearProgress > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 bg-[var(--stamp)]/18 pointer-events-none"
                  style={{ width: `${tearProgress * 100}%` }}
                />
              )}

              <span className="inline-flex items-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.12em] text-[var(--print)] relative z-10">
                <ScissorIcon className="w-4 h-4 text-[var(--stamp)] scissor-nudge" />
                {stubTorn
                  ? 'Fold stub back onto bill'
                  : 'Tear here · See buckets, showers & drinking days'}
              </span>

              <span className="text-[11px] font-hand font-bold text-[var(--stamp)] relative z-10 hidden sm:inline">
                {stubTorn ? 'tap to fold ↑' : 'tap or drag →'}
              </span>
            </button>
          </div>
        </motion.article>

        {/* DETACHED BOTTOM STUB with smooth rip + 3D unfold animation */}
        <AnimatePresence initial={false}>
          {stubTorn && (
            <motion.div
              key="torn-stub"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, y: -6, rotateX: -28, rotate: -1.4 }
              }
              animate={{
                opacity: 1,
                y: 12,
                rotateX: 0,
                rotate: -0.4,
              }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -14, rotateX: -24, rotate: 0 }
              }
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              style={{ transformOrigin: 'top center', perspective: 900 }}
              className="carbon-paper stub-torn-top torn-bottom px-5 sm:px-8 pt-6 pb-8 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
                    Torn-off water slip
                  </p>
                  <p className="font-hand text-[22px] text-[var(--ink)] leading-snug tabular-nums">
                    {eq.value.toLocaleString('en-US')} {eq.unitLabel}
                  </p>
                </div>

                {/* Equivalents switcher */}
                <div
                  className="no-print inline-flex items-center border border-[var(--print)]/55 divide-x divide-[var(--print)]/40 bg-[#FBF1EE]"
                  role="group"
                  aria-label="Equivalent water unit"
                >
                  {(
                    [
                      ['buckets', 'Buckets'],
                      ['shower', 'Shower'],
                      ['drinking', 'Drinking'],
                    ] as const
                  ).map(([unit, label]) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => {
                        onPlayPaper();
                        setEqUnit(unit);
                      }}
                      aria-pressed={eqUnit === unit}
                      className={`min-h-[34px] px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                        eqUnit === unit
                          ? 'bg-[var(--print)] text-[#FBF1EE]'
                          : 'text-[var(--ink)] hover:bg-[var(--paper)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs font-semibold text-[var(--print)] mb-3">
                Conversion used: {eq.ruleText}
              </p>

              <div className="flex flex-wrap gap-1.5" aria-label="Visual equivalent icons">
                {Array.from({ length: drawCount }).map((_, idx) => {
                  const fill =
                    idx < Math.floor(eq.value) ? 1 : eq.value - Math.floor(eq.value);
                  return (
                    <motion.div
                      key={`${eqUnit}-${idx}`}
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.65, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: reducedMotion ? 0 : idx * 0.025 }}
                    >
                      {eqUnit === 'buckets' && (
                        <HandBucketSvg fillRatio={fill} className="w-8 h-10" delayMs={idx} />
                      )}
                      {eqUnit === 'shower' && (
                        <HandShowerDropSvg className="w-7 h-9" />
                      )}
                      {eqUnit === 'drinking' && (
                        <HandGlassSvg className="w-7 h-9" />
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {extraCount > 0 && (
                <p className="mt-2.5 text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                  + {extraCount.toLocaleString('en-US')} more {eq.unitLabel} not drawn above.
                </p>
              )}

              {/* Subtle green/blue/grey detailed breakdown inside the torn stub */}
              <div className="mt-4 pt-3 border-t border-dashed border-[var(--print)]/40">
                <p className="text-xs font-semibold text-[var(--print)] mb-1">
                  Where that water comes from (global share)
                </p>
                <WaterSplitBar split={scaledSplit} reducedMotion={reducedMotion} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Multi-swap cycling ticket card */}
      {(availableSwaps.length > 0 || appliedSwap) && (
        <motion.section
          aria-label="Swap suggestion"
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: reducedMotion ? 0 : 0.12 }}
          className="no-print mt-5 bill-paper border-2 border-[var(--print)] px-5 sm:px-6 py-4"
        >
          {appliedSwap ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.12em] text-[var(--print)]">
                  Swap applied · Equal weight ({appliedSwap.grams * factor} g)
                </p>
                <p className="font-hand text-[21px] text-[var(--ink)] mt-0.5 leading-snug">
                  <span className="line-through text-[var(--stamp)]">{appliedSwap.fromName}</span>{' '}
                  → <strong>{appliedSwap.toName}</strong> saved{' '}
                  <strong className="text-[var(--print)] tabular-nums">
                    {formatLitres(appliedSwap.savedLitres * factor)}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={onUndoSwap}
                className="ticket-btn ticket-btn-secondary inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Undo2 className="w-4 h-4" />
                Undo swap
              </button>
            </div>
          ) : (
            <div>
              {/* Filter strip + counter */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1" role="group" aria-label="Filter swap options">
                  {(
                    [
                      ['all', 'All swaps'],
                      ['veg', 'Plant-based'],
                      ['drink', 'Drink'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => onSwapFilterChange(key)}
                      aria-pressed={swapFilter === key}
                      className={`min-h-[28px] px-2 text-[11px] font-semibold border cursor-pointer transition-colors ${
                        swapFilter === key
                          ? 'bg-[var(--print)] text-[#FBF1EE] border-[var(--print)]'
                          : 'border-[var(--print)]/40 text-[var(--ink)] hover:border-[var(--print)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {availableSwaps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSwapIndex((prev) => (prev + 1) % availableSwaps.length)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] underline underline-offset-2 hover:text-[var(--print)] cursor-pointer"
                  >
                    Next swap ({swapIndex + 1}/{availableSwaps.length})
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {activeSwap && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-hand text-[21px] text-[var(--ink)] leading-snug">
                      Try <strong>{activeSwap.toName}</strong> instead of {activeSwap.fromName} ({activeSwap.grams * factor} g) to save{' '}
                      <strong className="text-[var(--print)] tabular-nums whitespace-nowrap">
                        {formatLitres(activeSwap.savedLitres * factor)}
                      </strong>
                    </p>
                    <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                      {activeSwap.reason}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSwapClick(activeSwap)}
                    className="ticket-btn ticket-btn-stamp inline-flex items-center justify-center gap-2 px-6 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeftRight className="w-4 h-4" />
                    Swap
                  </button>
                </div>
              )}
            </div>
          )}
        </motion.section>
      )}

      {/* Clean uncrowded primary actions row */}
      <div className="no-print mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={onCompare}
          className="ticket-btn ticket-btn-primary inline-flex items-center justify-center gap-2 px-3 text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <Scale className="w-4 h-4 shrink-0" />
          Compare
        </button>

        <button
          type="button"
          onClick={handleSaveImage}
          disabled={savingImage}
          className="ticket-btn ticket-btn-secondary inline-flex items-center justify-center gap-2 px-3 text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
        >
          <Download className="w-4 h-4 shrink-0" />
          {savingImage ? 'Saving…' : 'Save image'}
        </button>

        <button
          type="button"
          onClick={() => setSlotPickerOpen((prev) => !prev)}
          aria-expanded={slotPickerOpen}
          className="ticket-btn ticket-btn-secondary inline-flex items-center justify-center gap-2 px-3 text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          {savedNotice ? <Check className="w-4 h-4 shrink-0 text-[var(--print)]" /> : <BookmarkPlus className="w-4 h-4 shrink-0" />}
          {savedNotice ? 'Saved' : 'Save to day'}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="ticket-btn ticket-btn-secondary inline-flex items-center justify-center gap-2 px-3 text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <Printer className="w-4 h-4 shrink-0" />
          Print slip
        </button>
      </div>

      {/* Inline meal-slot picker when saving to Today's Bill Roll */}
      <AnimatePresence>
        {slotPickerOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="no-print mt-3 bill-paper border border-[var(--print)] px-4 py-3 flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-xs font-semibold text-[var(--print)]">
              Staple this meal under:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {MEAL_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleSaveSlot(slot)}
                  className="min-h-[36px] px-3 border border-[var(--print)] bg-[#FBF1EE] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--print)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                >
                  {slot}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quiet secondary text actions */}
      <div className="no-print mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-[#2E2012]">
        <button
          type="button"
          onClick={onEditItems}
          className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-[#1A4B39] cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit items
        </button>
        <button
          type="button"
          onClick={onNewBill}
          className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:text-[#1A4B39] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New bill
        </button>
      </div>

      {(saveMessage || savedNotice) && (
        <p role="status" className="no-print mt-2 text-center font-ui text-sm font-semibold text-[#2E2012]">
          {savedNotice || saveMessage}
        </p>
      )}
    </div>
  );
}
