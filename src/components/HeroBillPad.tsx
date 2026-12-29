import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ListPlus } from 'lucide-react';
import { PRESET_MEALS } from '../data/sampleMeals';
import { FOOD_NAMES_LIST } from '../utils/foods';
import { MAX_INPUT_LENGTH } from '../utils/waterCalc';
import { LeafStampSeal, MarginQuestionDoodle } from './HandIcons';

interface HeroBillPadProps {
  query: string;
  onQueryChange: (val: string) => void;
  onSubmit: (mealText: string) => void;
  onPickPreset: (presetId: string) => void;
  onStartManual: () => void;
  errorMessage: string | null;
  isNotFood: boolean;
  onDismissNotice: () => void;
  reducedMotion: boolean;
}

const HERO_CHIPS = PRESET_MEALS.filter((m) =>
  ['dosa', 'biryani', 'tea', 'idli', 'pizza'].includes(m.id),
);

export function HeroBillPad({
  query,
  onQueryChange,
  onSubmit,
  onPickPreset,
  onStartManual,
  errorMessage,
  isNotFood,
  onDismissNotice,
  reducedMotion,
}: HeroBillPadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [wobbleId, setWobbleId] = useState<string | null>(null);
  const [validationHint, setValidationHint] = useState<string | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) {
      setValidationHint('Write a dish name first — or tap one of the quick examples below.');
      inputRef.current?.focus();
      return;
    }
    setValidationHint(null);
    onSubmit(cleaned);
  };

  const handleChipClick = (presetId: string, presetQuery: string) => {
    setValidationHint(null);
    setWobbleId(presetId);
    onQueryChange(presetQuery);
    window.setTimeout(() => setWobbleId(null), 260);
    onPickPreset(presetId);
  };

  const dropTransition = reducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 260, damping: 24, mass: 0.9 };

  return (
    <div className="w-full max-w-[660px] mx-auto">
      {/* Main physical bill pad resting on the kraft table */}
      <motion.section
        aria-label="Leaf Receipt order pad"
        initial={reducedMotion ? false : { y: -28, opacity: 0, rotate: -0.6 }}
        animate={{ y: 0, opacity: 1, rotate: 0 }}
        transition={dropTransition}
        className="bill-paper pad-stack bill-margin-rule relative px-6 sm:px-10 pt-8 pb-10 ruled-lines"
      >
        {/* Top shop printed band */}
        <div className="border-b-2 border-[var(--print)] pb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[42px] sm:text-[54px] leading-[1.02] tracking-tight text-[var(--print)]"
            >
              Leaf Receipt
            </motion.h1>
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="font-hand text-[21px] sm:text-[24px] leading-[1.28] text-[var(--ink)] mt-2 max-w-md"
            >
              Every meal has a bill you never see.
            </motion.p>
          </div>

          <div className="shrink-0 text-right hidden sm:block font-ui text-xs text-[var(--print)] leading-relaxed pt-1">
            <div>Bill Book · No. 01</div>
            <div className="text-[var(--ink-muted)]">1 bucket = 15 L</div>
          </div>
        </div>

        {/* Non-food margin question note */}
        {isNotFood && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            role="alert"
            className="mt-5 flex items-center gap-3 border-2 border-dashed border-[var(--stamp)] bg-[#FBF1EE] px-4 py-3"
          >
            <MarginQuestionDoodle className="w-7 h-10 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-hand text-[19px] text-[var(--stamp)] leading-snug">
                That doesn&apos;t look like food. Try a dish name.
              </p>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                Examples: &ldquo;idli sambar&rdquo;, &ldquo;chicken biryani&rdquo;, or &ldquo;apple&rdquo;.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissNotice}
              className="text-xs font-semibold text-[var(--stamp)] underline px-2 py-1 shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </motion.div>
        )}

        {/* AI / server error torn note */}
        {errorMessage && !isNotFood && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26 }}
            role="alert"
            className="mt-5 border-2 border-[var(--stamp)] bg-[#FBF1EE] px-4 py-3.5 torn-bottom pb-5"
          >
            <p className="font-hand text-[20px] text-[var(--stamp)] leading-snug">
              {errorMessage}
            </p>
            <div className="mt-2.5">
              <button
                type="button"
                onClick={onStartManual}
                className="ticket-btn ticket-btn-secondary inline-flex items-center gap-2 px-4 text-sm font-semibold cursor-pointer"
              >
                <ListPlus className="w-4 h-4" />
                Pick items yourself
              </button>
            </div>
          </motion.div>
        )}

        {/* Blank entry form */}
        <form onSubmit={handleFormSubmit} className="mt-8 relative z-10">
          <label
            htmlFor="meal-input"
            className="block font-ui font-semibold text-base text-[var(--print)] mb-2"
          >
            What did you eat?
          </label>

          <div className="relative">
            <input
              ref={inputRef}
              id="meal-input"
              name="meal"
              type="text"
              maxLength={MAX_INPUT_LENGTH}
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                if (validationHint) setValidationHint(null);
                if (errorMessage || isNotFood) onDismissNotice();
              }}
              placeholder="e.g. 2 masala dosa and filter coffee"
              autoComplete="off"
              className="w-full min-h-[52px] bg-transparent border-b-2 border-[var(--ink)] font-hand text-[23px] sm:text-[26px] text-[var(--ink)] placeholder:text-[var(--ink)]/40 pb-1.5 pt-2 pr-14 focus:outline-none focus:border-[var(--print)] transition-colors"
            />
            <span
              className="absolute right-0 bottom-2 text-xs text-[var(--ink-muted)] tabular-nums"
              aria-live="polite"
            >
              {query.length}/{MAX_INPUT_LENGTH}
            </span>
          </div>

          {validationHint && (
            <p role="alert" className="mt-2 font-ui text-sm font-medium text-[var(--stamp)]">
              {validationHint}
            </p>
          )}

          {/* Quick-try meal chips */}
          <div className="mt-6">
            <p className="text-xs font-medium text-[var(--print)] mb-2">
              Try a meal on the pad:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {HERO_CHIPS.map((preset) => (
                <motion.button
                  key={preset.id}
                  type="button"
                  animate={
                    wobbleId === preset.id && !reducedMotion
                      ? { rotate: [-2, 3, -1, 0], scale: [1, 1.05, 1] }
                      : { rotate: 0, scale: 1 }
                  }
                  transition={{ duration: 0.24 }}
                  onClick={() => handleChipClick(preset.id, preset.query)}
                  className="min-h-[40px] px-3.5 py-1.5 border border-[var(--print)] bg-[#FBF1EE] text-[var(--ink)] font-hand text-[18px] hover:bg-[var(--print)] hover:text-[#FBF1EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {preset.chipLabel}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Primary Ticket CTA + Manual Fallback Link */}
          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="submit"
              className="ticket-btn ticket-btn-primary inline-flex items-center justify-center gap-2.5 px-7 font-ui font-semibold text-base tracking-wide cursor-pointer whitespace-nowrap shrink-0"
            >
              Add it up
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onStartManual}
              className="min-h-[44px] inline-flex items-center gap-2 font-ui text-sm font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--print)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ListPlus className="w-4 h-4" />
              Pick ingredients manually
            </button>
          </div>
        </form>

        {/* Bottom ruled promise line + Leaf stamp pressed in the corner */}
        <div className="mt-10 pt-4 border-t border-dashed border-[var(--print)]/45 flex items-end justify-between gap-4">
          <div className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed max-w-[360px]">
            AI guesses raw ingredients. You edit any gram. Water totals come strictly from published Water Footprint Network data.
          </div>

          <motion.div
            initial={reducedMotion ? false : { scale: 1.55, opacity: 0, rotate: -14 }}
            animate={{ scale: 1, opacity: 0.9, rotate: -7 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 320, damping: 18, delay: 0.62 }
            }
            className="shrink-0 pointer-events-none"
          >
            <LeafStampSeal
              className="w-20 h-20 sm:w-24 sm:h-24"
              label="LEAF RECEIPT"
              sublabel="EST. 2026"
              color="var(--print)"
            />
          </motion.div>
        </div>
      </motion.section>

      {/* Quiet secondary copy resting cleanly on the sunlit wooden table */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-[#2B1B0E] [text-shadow:0_1px_2px_rgba(255,244,224,0.7)]">
        <span>{FOOD_NAMES_LIST.length} ingredients checked</span>
        <span aria-hidden="true">·</span>
        <span>Zero logins</span>
        <span aria-hidden="true">·</span>
        <span>Honest &ldquo;not counted&rdquo; labels</span>
      </div>
    </div>
  );
}
