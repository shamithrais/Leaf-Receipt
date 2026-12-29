import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronRight, Droplets, ReceiptText, Sprout } from 'lucide-react';
import { FOODS_DB } from '../utils/foods';
import { BOTANICAL_PROFILES } from '../data/botanicalProfiles';
import { CROP_DETAILS } from '../data/cropDetails';

interface LoadingScribbleProps {
  query: string;
  onCancelToManual: () => void;
  reducedMotion: boolean;
}

const FEATURED_PLANT_KEYS = [
  'rice',
  'black gram',
  'millet',
  'coconut',
  'coffee',
  'onion',
  'lentils',
  'wheat flour',
  'tea',
  'tomato',
  'chickpeas',
  'mango',
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    id: 'unpack',
    num: '01',
    title: 'Unpack the dish',
    detail: 'Estimate raw, uncooked grams of each grain, pulse, vegetable, or oil.',
    Icon: ReceiptText,
  },
  {
    id: 'match',
    num: '02',
    title: 'Match each plant',
    detail: 'Pair every ingredient with verified Water Footprint Network crop tables.',
    Icon: Sprout,
  },
  {
    id: 'split',
    num: '03',
    title: 'Split Green, Blue & Grey',
    detail: 'Break litres into rainwater, irrigation, and clean-up dilution water.',
    Icon: Droplets,
  },
] as const;

function pickStartIndex(seedText: string): number {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % FEATURED_PLANT_KEYS.length;
}

function titleCase(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function LoadingScribble({
  query,
  onCancelToManual,
  reducedMotion,
}: LoadingScribbleProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [noteIndex, setNoteIndex] = useState(() => pickStartIndex(query));

  // Build curated plant cards straight from the app's verified databases
  const plantCards = useMemo(() => {
    return FEATURED_PLANT_KEYS.map((key) => {
      const entry = FOODS_DB[key];
      const profile = BOTANICAL_PROFILES[key];
      const detail = CROP_DETAILS[key];
      if (!entry || !profile || !detail || entry.litresPerKg === null) return null;
      return {
        key,
        name: titleCase(key),
        scientific: entry.plant,
        family: entry.family,
        litresPerKg: entry.litresPerKg,
        lifecycle: profile.lifecycle,
        plantType: profile.plantType,
        climate: profile.climate,
        origin: profile.origin,
        description: entry.fact || profile.description,
        gbg: detail.gbg,
      };
    }).filter((card): card is NonNullable<typeof card> => Boolean(card));
  }, []);

  // Step through the 3 transparent calculation stages
  useEffect(() => {
    if (reducedMotion) {
      setActiveStep(2);
      return;
    }
    const t1 = window.setTimeout(() => setActiveStep(1), 650);
    const t2 = window.setTimeout(() => setActiveStep(2), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion]);

  // Gently rotate botanical field notes while the bill builds
  useEffect(() => {
    if (plantCards.length <= 1 || reducedMotion) return;
    const id = window.setInterval(() => {
      setNoteIndex((prev) => (prev + 1) % plantCards.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [plantCards.length, reducedMotion]);

  const currentPlant = plantCards[noteIndex % Math.max(1, plantCards.length)];

  return (
    <motion.section
      aria-live="polite"
      aria-busy="true"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[600px] mx-auto bill-paper pad-stack bill-margin-rule px-5 sm:px-9 py-8 sm:py-10"
    >
      {/* Header */}
      <header className="text-center border-b-2 border-[var(--print)] pb-4">
        <div className="inline-flex items-center gap-2 text-[var(--print)]">
          <img
            src="/assets/aistudio/leaf-receipt-logo-transparent_d1bbe3fd.png"
            alt=""
            width={28}
            height={28}
            className="w-7 h-7 object-contain shrink-0"
          />
          <p className="font-ui text-xs font-semibold tracking-[0.14em] uppercase">
            Tracing your order
          </p>
        </div>

        <h2 className="font-display text-[30px] sm:text-[36px] text-[var(--print)] mt-1 leading-tight">
          Writing your water bill…
        </h2>

        <p className="font-hand text-[20px] sm:text-[22px] text-[var(--ink)] mt-1 truncate">
          &ldquo;{query}&rdquo;
        </p>
      </header>

      {/* 3-Step transparent explainer: how Leaf Receipt calculates a meal */}
      <div className="mt-5">
        <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--print)] mb-2.5">
          How your bill is built
        </p>

        <ol className="divide-y divide-[var(--print)]/20 border-y border-[var(--print)]/25">
          {HOW_IT_WORKS_STEPS.map((step, idx) => {
            const StepIcon = step.Icon;
            const isDone = idx < activeStep;
            const isActive = idx === activeStep;

            return (
              <li
                key={step.id}
                className={`py-2.5 flex items-start gap-3 transition-opacity duration-300 ${
                  idx > activeStep && !reducedMotion ? 'opacity-45' : 'opacity-100'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-7 h-7 shrink-0 border flex items-center justify-center transition-colors ${
                    isDone
                      ? 'bg-[var(--print)] border-[var(--print)] text-[#FBF1EE]'
                      : isActive
                        ? 'border-[var(--print)] text-[var(--print)] bg-[#FBF1EE]'
                        : 'border-[var(--ink)]/25 text-[var(--ink)]/50'
                  }`}
                >
                  {isDone ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <StepIcon className="w-4 h-4" />
                  )}
                </span>

                <div className="min-w-0 flex-1 text-left">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-ui text-sm font-semibold text-[var(--ink)]">
                      {step.num} · {step.title}
                    </span>
                    {isActive && !reducedMotion && (
                      <motion.span
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                        className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--print)] shrink-0"
                      >
                        Working…
                      </motion.span>
                    )}
                    {isDone && (
                      <span className="font-ui text-[11px] font-semibold uppercase tracking-wider text-[var(--print)] shrink-0">
                        Done
                      </span>
                    )}
                  </div>
                  <p className="font-ui text-xs sm:text-[13px] text-[var(--ink)]/80 leading-snug mt-0.5">
                    {step.detail}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Rotating Botanical Field Note from verified app crop records */}
      {currentPlant && (
        <div className="mt-5 border border-[var(--print)]/35 bg-[#FBF1EE] px-4 py-3.5 text-left">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--print)]/20 pb-2">
            <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--print)]">
              Plant field note · {noteIndex + 1}/{plantCards.length}
            </span>
            <button
              type="button"
              onClick={() => setNoteIndex((prev) => (prev + 1) % plantCards.length)}
              className="inline-flex items-center gap-0.5 font-ui text-xs font-semibold text-[var(--print)] hover:opacity-75 transition-opacity cursor-pointer"
            >
              <span>Next plant</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentPlant.key}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="mt-2.5"
            >
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="font-display text-[22px] leading-tight text-[var(--print)] inline">
                    {currentPlant.name}
                  </h3>
                  <span className="font-hand text-[15px] italic text-[var(--ink)]/80 ml-2">
                    {currentPlant.scientific}
                  </span>
                </div>
                <span className="font-hand font-bold text-[17px] text-[var(--ink)] tabular-nums">
                  {Math.round(currentPlant.litresPerKg).toLocaleString('en-US')} L / kg
                </span>
              </div>

              <p className="font-ui text-xs text-[var(--ink)]/75 mt-1">
                {currentPlant.lifecycle} · {currentPlant.plantType} · Origin: {currentPlant.origin}
              </p>

              {/* Green / Blue / Grey water split mini bar */}
              <div className="mt-2.5">
                <div
                  className="w-full h-2 flex overflow-hidden bg-[var(--ink)]/10"
                  role="img"
                  aria-label={`Water split: ${currentPlant.gbg[0]}% rainwater, ${currentPlant.gbg[1]}% irrigation, ${currentPlant.gbg[2]}% clean-up`}
                >
                  <div
                    style={{ width: `${currentPlant.gbg[0]}%` }}
                    className="h-full bg-[#3A7D44]"
                  />
                  <div
                    style={{ width: `${currentPlant.gbg[1]}%` }}
                    className="h-full bg-[#2B59A2]"
                  />
                  <div
                    style={{ width: `${currentPlant.gbg[2]}%` }}
                    className="h-full bg-[#7A8288]"
                  />
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 font-ui text-[11px] text-[var(--ink)]/75 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 bg-[#3A7D44] inline-block" aria-hidden="true" />
                    Rain {currentPlant.gbg[0]}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 bg-[#2B59A2] inline-block" aria-hidden="true" />
                    Irrigation {currentPlant.gbg[1]}%
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 bg-[#7A8288] inline-block" aria-hidden="true" />
                    Clean-up {currentPlant.gbg[2]}%
                  </span>
                </div>
              </div>

              <p className="font-hand text-[16px] leading-snug text-[var(--ink)] mt-2.5">
                {currentPlant.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Manual escape hatch */}
      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onCancelToManual}
          className="ticket-btn ticket-btn-secondary px-5 text-sm font-semibold cursor-pointer"
        >
          Pick items manually instead
        </button>
      </div>
    </motion.section>
  );
}
