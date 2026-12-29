import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Plus, Printer, Trash2 } from 'lucide-react';
import type { DayRollEntry } from '../types/receipt';
import { BUCKET_LITRES, formatLitres, summarizeDayRoll } from '../utils/waterCalc';
import { StampBadge } from './HandIcons';

interface DayRollViewProps {
  entries: DayRollEntry[];
  onRemoveEntry: (id: string) => void;
  onClearAll: () => void;
  onAddNewMeal: () => void;
  onOpenMeal: (entry: DayRollEntry) => void;
  onBack: () => void;
  reducedMotion: boolean;
}

export function DayRollView({
  entries,
  onRemoveEntry,
  onClearAll,
  onAddNewMeal,
  onOpenMeal,
  onBack,
  reducedMotion,
}: DayRollViewProps) {
  const summary = summarizeDayRoll(entries);

  return (
    <motion.section
      aria-label="Today's bill roll"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[680px] mx-auto"
    >
      <article className="bill-paper torn-bottom bill-margin-rule px-6 sm:px-10 pt-7 pb-10 relative">
        {/* Top stapled note header */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--print)] pb-4">
          <div>
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
              Local device only · No login
            </p>
            <h2 className="font-display text-[34px] sm:text-[40px] leading-tight text-[var(--print)] mt-0.5">
              Today&apos;s bill roll
            </h2>
            <p className="font-hand text-[19px] text-[var(--ink)] mt-0.5">
              Breakfast, lunch, snack, and dinner stapled onto one slip.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="no-print min-h-[42px] inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-[var(--ink)] hover:text-[var(--print)] px-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </header>

        {entries.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-hand text-[24px] text-[var(--ink)]">
              No meals stapled yet today.
            </p>
            <p className="text-sm text-[var(--ink-muted)] mt-1 max-w-sm mx-auto leading-relaxed">
              Print any meal receipt, then press <strong>Save to day</strong> to tally your whole day&apos;s water footprint here.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={onAddNewMeal}
                className="ticket-btn ticket-btn-primary inline-flex items-center gap-2 px-6 text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add your first meal
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-[var(--print)]/25" aria-label="Meals in today's bill roll">
              <AnimatePresence initial={false}>
                {entries.map((entry) => (
                  <motion.li
                    key={entry.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    transition={{ duration: 0.22 }}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenMeal(entry)}
                      className="flex-1 min-w-0 text-left hover:opacity-80 transition-opacity cursor-pointer"
                    >
                      <div className="text-xs font-ui font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                        {entry.slotLabel} · {entry.addedAt}
                        {entry.isPartial && (
                          <span className="text-[var(--stamp)] ml-2">partial</span>
                        )}
                      </div>
                      <div className="font-hand text-[22px] text-[var(--ink)] leading-snug truncate">
                        {entry.dishTitle}
                      </div>
                      {entry.topItemName && (
                        <div className="text-xs text-[var(--ink-muted)]">
                          Top driver: {entry.topItemName} ({formatLitres(entry.topItemLitres)})
                        </div>
                      )}
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-hand text-[24px] font-bold text-[var(--ink)] tabular-nums">
                        {entry.totalLitres.toLocaleString('en-US')} L
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveEntry(entry.id)}
                        aria-label={`Remove ${entry.dishTitle} from today's roll`}
                        className="no-print w-10 h-10 flex items-center justify-center border border-[var(--stamp)]/55 text-[var(--stamp)] hover:bg-[var(--stamp)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            {/* Combined day total */}
            <div className="mt-5 pt-4 border-t-2 border-double border-[var(--print)] flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
                  {summary.isPartial ? 'Day partial total' : 'Whole day total'} · {entries.length} meal{entries.length === 1 ? '' : 's'}
                </p>
                <div className="font-hand text-[44px] font-bold leading-none text-[var(--ink)] tabular-nums mt-1">
                  {summary.totalLitres.toLocaleString('en-US')} L
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
                  {summary.buckets.toFixed(1)} buckets (1 bucket = {BUCKET_LITRES} L)
                </p>
                {summary.topDriver && (
                  <p className="text-xs font-semibold text-[var(--ink)] mt-1.5">
                    Biggest single ingredient today: {summary.topDriver.name} ({formatLitres(summary.topDriver.litres)} in {summary.topDriver.dishTitle})
                  </p>
                )}
              </div>

              <StampBadge
                text={summary.isPartial ? 'DAY PARTIAL' : 'DAY TALLY'}
                subtext={`${summary.buckets.toFixed(0)} BUCKETS`}
                variant={summary.isPartial ? 'red' : 'green'}
              />
            </div>

            <div className="no-print mt-6 pt-4 border-t border-dashed border-[var(--print)]/40 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={onAddNewMeal}
                  className="ticket-btn ticket-btn-primary inline-flex items-center gap-2 px-5 text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add another meal
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ticket-btn ticket-btn-secondary inline-flex items-center gap-2 px-5 text-sm font-semibold cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print slip
                </button>
              </div>

              <button
                type="button"
                onClick={onClearAll}
                className="text-xs font-semibold text-[var(--stamp)] underline underline-offset-4 hover:opacity-80 cursor-pointer py-2 px-1"
              >
                Clear today&apos;s roll
              </button>
            </div>
          </>
        )}
      </article>
    </motion.section>
  );
}
