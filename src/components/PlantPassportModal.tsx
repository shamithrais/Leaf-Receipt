import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Calendar,
  CloudRain,
  Globe2,
  Layers,
  MapPin,
  Sprout,
  Sun,
  Thermometer,
  Trees,
  X,
} from 'lucide-react';
import type { BillLine } from '../types/receipt';
import { CROP_DETAILS } from '../data/cropDetails';
import { BOTANICAL_PROFILES } from '../data/botanicalProfiles';
import { formatLitres } from '../utils/waterCalc';
import { HandLeafIcon, StampBadge } from './HandIcons';
import { WaterSplitBar } from './WaterSplitBar';

type PassportTab = 'overview' | 'habitat' | 'origin';

interface PlantPassportModalProps {
  line: BillLine | null;
  onClose: () => void;
  isScaled?: boolean;
  reducedMotion?: boolean;
}

export function PlantPassportModal({
  line,
  onClose,
  isScaled = false,
  reducedMotion = false,
}: PlantPassportModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<PassportTab>('overview');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!line) return;
    setActiveTab('overview');
    setShowAll(false);
    closeBtnRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [line, onClose]);

  const entry = line?.entry ?? null;
  const details = line?.matchedKey ? CROP_DETAILS[line.matchedKey] : undefined;
  const profile = line?.matchedKey ? BOTANICAL_PROFILES[line.matchedKey] : undefined;

  const isOverviewOpen = showAll || activeTab === 'overview';
  const isHabitatOpen = showAll || activeTab === 'habitat';
  const isOriginOpen = showAll || activeTab === 'origin';

  return (
    <AnimatePresence>
      {line && (
        <motion.div
          key="passport-backdrop"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#2E2012]/58"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="passport-title"
        >
          <motion.div
            key="passport-card"
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[580px] bill-paper border-2 border-[var(--print)] pad-stack relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[88vh] overflow-y-auto px-5 sm:px-7 py-5 sm:py-6 relative">
            {/* Close button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close plant passport"
              className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center text-[var(--ink)] hover:text-[var(--stamp)] border border-transparent hover:border-[var(--stamp)] cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <header className="pr-10">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[var(--print)] text-xs font-ui font-semibold uppercase tracking-[0.14em]">
                <span className="inline-flex items-center gap-1.5">
                  <HandLeafIcon className="w-4 h-4" color="var(--print)" />
                  Plant Passport
                </span>
                {profile && (
                  <>
                    <span aria-hidden="true" className="text-[var(--print)]/45">·</span>
                    <span className="text-[var(--ink)]">{profile.lifecycle}</span>
                  </>
                )}
              </div>

              <h3
                id="passport-title"
                className="font-display text-[32px] sm:text-[36px] leading-[1.08] text-[var(--print)] mt-1"
              >
                {line.displayName}
              </h3>

              {profile && (
                <p className="font-hand text-[19px] text-[var(--ink)] leading-snug mt-0.5">
                  {profile.plantType}
                </p>
              )}

              {details && (
                <p className="text-xs font-ui text-[var(--ink-muted)] mt-1">
                  HI: {details.localNames.hi} · KN: {details.localNames.kn} · TA: {details.localNames.ta}
                </p>
              )}
            </header>

            {entry ? (
              <>
                {/* Clean underline tabs + All-details toggle */}
                <div className="mt-4 border-b border-[var(--print)]/35 flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="tablist"
                    aria-label="Ingredient passport sections"
                    className="flex items-center gap-3 sm:gap-5 text-xs sm:text-[13px] font-ui font-semibold"
                  >
                    {(
                      [
                        ['overview', 'Overview'],
                        ['habitat', 'Habitat & climate'],
                        ['origin', 'Origin & growers'],
                      ] as const
                    ).map(([id, label]) => {
                      const selected = !showAll && activeTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          onClick={() => {
                            setShowAll(false);
                            setActiveTab(id);
                          }}
                          className={`pb-2.5 -mb-px border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                            selected
                              ? 'border-[var(--print)] text-[var(--print)]'
                              : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    aria-pressed={showAll}
                    className="pb-2.5 text-[11px] font-ui font-semibold text-[var(--ink)] underline underline-offset-2 hover:text-[var(--print)] whitespace-nowrap cursor-pointer"
                  >
                    {showAll ? 'Use tabs' : 'Show all'}
                  </button>
                </div>

                <div className="mt-4 space-y-5">
                  {/* SECTION 1: OVERVIEW */}
                  {isOverviewOpen && (
                    <motion.div
                      key="tab-overview"
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {profile && (
                        <p className="font-ui text-sm leading-relaxed text-[var(--ink)] mb-4">
                          {profile.description}
                        </p>
                      )}

                      <dl className="divide-y divide-[var(--print)]/22 border-y border-[var(--print)]/40 text-sm">
                        <div className="py-2 flex justify-between gap-4">
                          <dt className="text-[var(--ink-muted)] font-medium shrink-0">Crop / source</dt>
                          <dd className="font-semibold text-[var(--ink)] text-right">{entry.cropName}</dd>
                        </div>
                        <div className="py-2 flex justify-between gap-4">
                          <dt className="text-[var(--ink-muted)] font-medium shrink-0">Scientific name</dt>
                          <dd className="italic font-semibold text-[var(--ink)] text-right">{entry.plant}</dd>
                        </div>
                        <div className="py-2 flex justify-between gap-4">
                          <dt className="text-[var(--ink-muted)] font-medium shrink-0">Family / group</dt>
                          <dd className="font-semibold text-[var(--ink)] text-right">{entry.family}</dd>
                        </div>
                        {profile && (
                          <div className="py-2 flex justify-between gap-4">
                            <dt className="text-[var(--ink-muted)] font-medium shrink-0">Part used</dt>
                            <dd className="text-[var(--ink)] text-right">{profile.partUsed}</dd>
                          </div>
                        )}
                        {details && (
                          <div className="py-2 flex justify-between gap-4">
                            <dt className="text-[var(--ink-muted)] font-medium shrink-0">Where grown</dt>
                            <dd className="text-[var(--ink)] text-right">{details.region}</dd>
                          </div>
                        )}
                      </dl>

                      {/* Formula check */}
                      <div className="mt-4 border border-dashed border-[var(--print)] bg-[#FBF1EE] px-4 py-3">
                        <div className="text-[11px] font-semibold text-[var(--print)] uppercase tracking-[0.12em]">
                          How this line adds up{isScaled ? ' · Per single plate' : ''}
                        </div>
                        {line.litres !== null && entry.litresPerKg !== null ? (
                          <p className="font-hand text-[20px] text-[var(--ink)] mt-1 tabular-nums">
                            {line.grams} g ÷ 1,000 × {entry.litresPerKg.toLocaleString('en-US')} L/kg ={' '}
                            <strong>{formatLitres(line.litres)}</strong>
                          </p>
                        ) : (
                          <p className="font-hand text-[19px] text-[var(--stamp)] mt-1">
                            Not counted — no verified WFN entry yet.
                          </p>
                        )}

                        {line.split && <WaterSplitBar split={line.split} />}

                        <p className="text-xs text-[var(--ink-muted)] mt-2">Source: {entry.source}</p>
                      </div>

                      {/* Field note */}
                      <div className="mt-4">
                        <p className="text-[11px] font-semibold text-[var(--print)] uppercase tracking-[0.12em] mb-1">
                          Field note
                        </p>
                        <p className="font-ui text-sm leading-relaxed text-[var(--ink)]">{entry.fact}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* SECTION 2: HABITAT & CLIMATE */}
                  {isHabitatOpen && profile && (
                    <motion.div
                      key="tab-habitat"
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={showAll ? 'pt-4 border-t-2 border-dashed border-[var(--print)]/35' : ''}
                    >
                      {showAll && (
                        <h4 className="font-display text-[22px] text-[var(--print)] mb-3">
                          Habitat &amp; climate
                        </h4>
                      )}

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                        <div className="border-t border-[var(--print)]/35 pt-2.5">
                          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                            <Trees className="w-3.5 h-3.5 shrink-0" />
                            Vegetation type
                          </dt>
                          <dd className="mt-1 text-[var(--ink)] leading-snug">{profile.vegetation}</dd>
                        </div>

                        <div className="border-t border-[var(--print)]/35 pt-2.5">
                          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                            <Thermometer className="w-3.5 h-3.5 shrink-0" />
                            Climate zone
                          </dt>
                          <dd className="mt-1 text-[var(--ink)] leading-snug">{profile.climate}</dd>
                        </div>

                        <div className="border-t border-[var(--print)]/35 pt-2.5">
                          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                            <CloudRain className="w-3.5 h-3.5 shrink-0" />
                            Rainfall &amp; water need
                          </dt>
                          <dd className="mt-1 text-[var(--ink)] leading-snug">{profile.rainfall}</dd>
                        </div>

                        <div className="border-t border-[var(--print)]/35 pt-2.5">
                          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                            <Layers className="w-3.5 h-3.5 shrink-0" />
                            Preferred soil
                          </dt>
                          <dd className="mt-1 text-[var(--ink)] leading-snug">{profile.soil}</dd>
                        </div>

                        <div className="border-t border-[var(--print)]/35 pt-2.5">
                          <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                            <Sun className="w-3.5 h-3.5 shrink-0" />
                            Sunlight / canopy
                          </dt>
                          <dd className="mt-1 text-[var(--ink)] leading-snug">{profile.sunlight}</dd>
                        </div>

                        {details && (
                          <div className="border-t border-[var(--print)]/35 pt-2.5">
                            <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              Crop season
                            </dt>
                            <dd className="mt-1 font-semibold text-[var(--ink)] leading-snug">
                              {details.season}
                            </dd>
                          </div>
                        )}
                      </dl>

                      <div className="mt-4 pt-3 border-t border-[var(--print)]/25 bg-[#FBF1EE] px-4 py-3 border border-dashed border-[var(--print)]/60">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--print)]">
                          <Sprout className="w-3.5 h-3.5 shrink-0" />
                          Growth cycle &amp; lifespan
                        </p>
                        <p className="font-hand text-[19px] text-[var(--ink)] mt-0.5 leading-snug">
                          {profile.growthCycle}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* SECTION 3: ORIGIN & GROWERS */}
                  {isOriginOpen && profile && (
                    <motion.div
                      key="tab-origin"
                      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={showAll ? 'pt-4 border-t-2 border-dashed border-[var(--print)]/35' : ''}
                    >
                      {showAll && (
                        <h4 className="font-display text-[22px] text-[var(--print)] mb-3">
                          Origin &amp; growers
                        </h4>
                      )}

                      <dl className="divide-y divide-[var(--print)]/22 border-y border-[var(--print)]/40 text-sm">
                        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                          <dt className="flex items-center gap-1.5 text-[var(--ink-muted)] font-medium shrink-0">
                            <Sprout className="w-3.5 h-3.5 text-[var(--print)] shrink-0" />
                            Native origin
                          </dt>
                          <dd className="font-semibold text-[var(--ink)] sm:text-right">
                            {profile.origin}
                          </dd>
                        </div>

                        {details && (
                          <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                            <dt className="flex items-center gap-1.5 text-[var(--ink-muted)] font-medium shrink-0">
                              <MapPin className="w-3.5 h-3.5 text-[var(--print)] shrink-0" />
                              Growing belt (India)
                            </dt>
                            <dd className="text-[var(--ink)] sm:text-right">{details.region}</dd>
                          </div>
                        )}

                        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                          <dt className="flex items-center gap-1.5 text-[var(--ink-muted)] font-medium shrink-0">
                            <Globe2 className="w-3.5 h-3.5 text-[var(--print)] shrink-0" />
                            Top world producers
                          </dt>
                          <dd className="text-[var(--ink)] sm:text-right">{profile.topGrowers}</dd>
                        </div>

                        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                          <dt className="text-[var(--ink-muted)] font-medium shrink-0">
                            Form weighed
                          </dt>
                          <dd className="text-[var(--ink)] sm:text-right">{entry.processingLevel}</dd>
                        </div>

                        <div className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                          <dt className="text-[var(--ink-muted)] font-medium shrink-0">
                            Plant category
                          </dt>
                          <dd className="text-[var(--ink)] sm:text-right capitalize">
                            {entry.category} · {profile.lifecycle}
                          </dd>
                        </div>
                      </dl>

                      <p className="mt-3 text-xs text-[var(--ink-muted)] leading-relaxed">
                        <strong>Data source:</strong> {entry.source}. Regional growing belts and
                        agro-climatic ranges represent typical cultivation patterns; actual water
                        use varies from farm to farm.
                      </p>
                    </motion.div>
                  )}

                  {entry.isAnimalProduct && (
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[var(--stamp)]/30">
                      <span className="text-xs font-semibold text-[var(--stamp)]">
                        Animal product: water footprint counts the feed crops eaten by the animal.
                      </span>
                      <StampBadge text="ANIMAL" subtext="PRODUCT" variant="red" className="shrink-0" />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-4 border-t border-[var(--stamp)]/40 pt-4">
                <p className="font-hand text-[21px] text-[var(--stamp)]">
                  This ingredient isn&apos;t in our verified plant ledger yet.
                </p>
                <p className="text-sm text-[var(--ink)] mt-2 leading-relaxed">
                  We never guess or ask the AI to invent a water number or botanical profile. It
                  stays on your receipt marked &ldquo;Not counted&rdquo;, and the bill total is
                  marked partial.
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="ticket-btn ticket-btn-primary px-6 text-sm font-semibold cursor-pointer"
              >
                Back to bill
              </button>
            </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
