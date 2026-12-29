import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import type { BillSummary, IngredientItem } from '../types/receipt';
import { PRESET_MEALS } from '../data/sampleMeals';
import { FOODS_DB } from '../utils/foods';
import { BUCKET_LITRES, calculateBill, formatLitres, MAX_INPUT_LENGTH } from '../utils/waterCalc';
import { StampBadge } from './HandIcons';

interface MealBattleViewProps {
  currentDishTitle: string;
  currentItems: IngredientItem[];
  onBackToBill: () => void;
  onUseMealAsMain: (title: string, items: IngredientItem[]) => void;
  onLookupMeal: (mealText: string) => Promise<{ dishTitle: string; items: IngredientItem[] } | { error: string }>;
  reducedMotion: boolean;
}

function clonePresetItems(presetId: string): { title: string; items: IngredientItem[] } {
  const found = PRESET_MEALS.find((m) => m.id === presetId) ?? PRESET_MEALS[0];
  return {
    title: found.dishTitle,
    items: found.items.map((it, idx) => ({
      ...it,
      id: `cmp-${presetId}-${idx}-${Date.now()}`,
    })),
  };
}

function ReceiptColumn({
  copyLabel,
  title,
  bill,
  isCarbon,
  isWinner,
  isTie,
  presetId,
  onSelectPreset,
  customInput,
  onCustomInputChange,
  onSubmitCustom,
  loadingCustom,
  customError,
}: {
  copyLabel: string;
  title: string;
  bill: BillSummary;
  isCarbon: boolean;
  isWinner: boolean;
  isTie: boolean;
  presetId: string;
  onSelectPreset: (id: string) => void;
  customInput: string;
  onCustomInputChange: (val: string) => void;
  onSubmitCustom: () => void;
  loadingCustom: boolean;
  customError: string | null;
}) {
  return (
    <article
      className={`${isCarbon ? 'carbon-paper' : 'bill-paper'} torn-bottom px-5 sm:px-7 pt-6 pb-9 relative flex flex-col justify-between flex-1 h-full`}
      aria-label={`${copyLabel}: ${title}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2 border-b-2 border-[var(--print)] pb-3">
          <div className="min-w-0">
            <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
              {copyLabel}
            </p>
            <h3 className="font-display text-[26px] leading-tight text-[var(--print)] mt-0.5 break-words">
              {title}
            </h3>
          </div>

          {isWinner && !isTie && (
            <StampBadge text="LIGHTER" subtext="ON WATER" variant="green" className="shrink-0 scale-90 origin-top-right" />
          )}
          {isTie && (
            <StampBadge text="EVEN" subtext="TIE" variant="green" className="shrink-0 scale-90 origin-top-right" />
          )}
        </div>

        {/* Preset switcher */}
        <div className="mt-3 flex flex-col gap-2">
          <label className="text-xs font-semibold text-[var(--ink-muted)]">
            Switch meal:
            <select
              value={presetId}
              onChange={(e) => onSelectPreset(e.target.value)}
              className="mt-1 w-full min-h-[42px] px-2.5 border border-[var(--print)]/55 bg-[#FBF1EE] font-ui text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--print)]"
            >
              {presetId === 'custom' && (
                <option value="custom">Current: {title}</option>
              )}
              {PRESET_MEALS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.dishTitle}
                </option>
              ))}
            </select>
          </label>

          {/* Optional custom dish search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitCustom();
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              maxLength={MAX_INPUT_LENGTH}
              value={customInput}
              onChange={(e) => onCustomInputChange(e.target.value)}
              placeholder="Or type any dish..."
              aria-label={`Type custom dish for ${copyLabel}`}
              className="flex-1 min-w-0 min-h-[40px] px-2.5 border border-[var(--ink)]/45 bg-white/75 font-ui text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/60 focus:outline-none focus:border-[var(--print)]"
            />
            <button
              type="submit"
              disabled={loadingCustom || !customInput.trim()}
              aria-label={`Look up custom dish for ${copyLabel}`}
              className="min-h-[40px] px-3 border border-[var(--print)] bg-[var(--print)] text-[#FBF1EE] font-ui text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              {loadingCustom ? '…' : 'Go'}
            </button>
          </form>

          {customError && (
            <p role="alert" className="text-xs font-semibold text-[var(--stamp)]">
              {customError}
            </p>
          )}
        </div>

        {/* Line list */}
        <ul className="mt-4 divide-y divide-[var(--print)]/20 border-t border-[var(--print)]/40 text-sm">
          {bill.lines.map((line) => (
            <li
              key={line.id}
              className="py-1.5 grid grid-cols-[1fr_48px_90px] gap-1 items-baseline"
            >
              <span className="font-hand text-[18px] text-[var(--ink)] truncate">
                {line.displayName}
              </span>
              <span className="text-right font-hand text-[16px] text-[var(--ink-muted)] tabular-nums">
                {line.grams}g
              </span>
              <span
                className={`text-right tabular-nums whitespace-nowrap ${
                  line.status === 'not_counted'
                    ? 'font-ui text-[10px] font-semibold text-[var(--stamp)] uppercase'
                    : 'font-hand text-[18px] text-[var(--ink)] font-bold'
                }`}
              >
                {line.litres === null ? 'Not counted' : formatLitres(line.litres)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Bottom Total */}
      <div className="mt-4 pt-3 border-t-2 border-double border-[var(--print)]">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-ui text-xs font-semibold uppercase tracking-[0.12em] text-[var(--print)]">
            {bill.isPartial ? 'Partial total' : 'Total water'}
          </span>
          <span className="font-hand text-[34px] font-bold leading-none text-[var(--ink)] tabular-nums">
            {bill.totalLitres.toLocaleString('en-US')} L
          </span>
        </div>
        <p className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
          {(bill.totalLitres / BUCKET_LITRES).toFixed(1)} buckets (1 bucket = {BUCKET_LITRES} L)
          {bill.isPartial ? ` · ${bill.uncountedCount} not counted` : ''}
        </p>
      </div>
    </article>
  );
}

export function MealBattleView({
  currentDishTitle,
  currentItems,
  onBackToBill,
  onUseMealAsMain,
  onLookupMeal,
  reducedMotion,
}: MealBattleViewProps) {
  const hasCurrentMeal = currentItems.length > 0;
  const initialB = useMemo(() => clonePresetItems(hasCurrentMeal && currentDishTitle.toLowerCase().includes('dosa') ? 'idli' : 'idli'), [hasCurrentMeal, currentDishTitle]);
  const initialA = useMemo(
    () =>
      hasCurrentMeal
        ? { title: currentDishTitle || 'Your meal', items: currentItems, presetId: 'custom' }
        : { ...clonePresetItems('biryani'), presetId: 'biryani' },
    [hasCurrentMeal, currentDishTitle, currentItems],
  );

  const [mealA, setMealA] = useState(initialA);
  const [mealB, setMealB] = useState({ ...initialB, presetId: 'idli' });
  const [activeMobileCopy, setActiveMobileCopy] = useState<'A' | 'B'>('A');
  const [customA, setCustomA] = useState('');
  const [customB, setCustomB] = useState('');
  const [loadingA, setLoadingA] = useState(false);
  const [loadingB, setLoadingB] = useState(false);
  const [errA, setErrA] = useState<string | null>(null);
  const [errB, setErrB] = useState<string | null>(null);

  const billA = useMemo(() => calculateBill(mealA.items, FOODS_DB), [mealA.items]);
  const billB = useMemo(() => calculateBill(mealB.items, FOODS_DB), [mealB.items]);

  const diffLitres = Math.abs(billA.totalLitres - billB.totalLitres);
  const diffBuckets = (diffLitres / BUCKET_LITRES).toFixed(1);
  const isTie = billA.totalLitres === billB.totalLitres;
  const aWins = billA.totalLitres < billB.totalLitres;
  const bWins = billB.totalLitres < billA.totalLitres;

  const handleCustomLookup = async (side: 'A' | 'B') => {
    const query = (side === 'A' ? customA : customB).trim();
    if (!query) return;
    if (side === 'A') {
      setLoadingA(true);
      setErrA(null);
    } else {
      setLoadingB(true);
      setErrB(null);
    }

    const res = await onLookupMeal(query);
    if ('error' in res) {
      if (side === 'A') setErrA(res.error);
      else setErrB(res.error);
    } else {
      const next = { title: res.dishTitle, items: res.items, presetId: 'custom' };
      if (side === 'A') {
        setMealA(next);
        setCustomA('');
      } else {
        setMealB(next);
        setCustomB('');
      }
    }

    if (side === 'A') setLoadingA(false);
    else setLoadingB(false);
  };

  return (
    <motion.section
      aria-label="Meal battle comparison"
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[960px] mx-auto"
    >
      {/* Top verdict banner */}
      <div className="bill-paper border-2 border-[var(--print)] pad-stack px-5 sm:px-8 py-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
            Meal Battle · Two carbon copies
          </p>
          <h2 className="font-display text-[30px] sm:text-[36px] leading-tight text-[var(--print)] mt-0.5">
            {isTie
              ? 'Both meals draw the same water'
              : `${aWins ? mealA.title : mealB.title} saves ${diffLitres.toLocaleString('en-US')} L`}
          </h2>
          {!isTie && (
            <p className="font-hand text-[20px] text-[var(--ink)] mt-0.5 tabular-nums">
              That is about <strong>{diffBuckets} fewer buckets</strong> of water (1 bucket = {BUCKET_LITRES} L).
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onBackToBill}
          className="ticket-btn ticket-btn-secondary inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Mobile arrow / tab toggle */}
      <div className="flex md:hidden items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={() => setActiveMobileCopy('A')}
          aria-label="Show Copy A"
          className="w-11 h-11 flex items-center justify-center border-2 border-[var(--print)] bg-[var(--paper)] text-[var(--print)] cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-1 gap-2">
          <button
            type="button"
            onClick={() => setActiveMobileCopy('A')}
            className={`flex-1 min-h-[44px] text-sm font-semibold border-2 cursor-pointer ${
              activeMobileCopy === 'A'
                ? 'bg-[var(--print)] text-[#FBF1EE] border-[var(--print)]'
                : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--ink)]'
            }`}
          >
            Copy A ({billA.totalLitres} L)
          </button>
          <button
            type="button"
            onClick={() => setActiveMobileCopy('B')}
            className={`flex-1 min-h-[44px] text-sm font-semibold border-2 cursor-pointer ${
              activeMobileCopy === 'B'
                ? 'bg-[var(--print)] text-[#FBF1EE] border-[var(--print)]'
                : 'bg-[var(--paper-alt)] text-[var(--ink)] border-[var(--ink)]'
            }`}
          >
            Copy B ({billB.totalLitres} L)
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveMobileCopy('B')}
          aria-label="Show Copy B"
          className="w-11 h-11 flex items-center justify-center border-2 border-[var(--print)] bg-[var(--paper-alt)] text-[var(--print)] cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Side-by-side carbon copies on desktop, single active on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <div className={activeMobileCopy === 'A' ? 'flex flex-col' : 'hidden md:flex md:flex-col'}>
          <ReceiptColumn
            copyLabel="Copy A · Original bill"
            title={mealA.title}
            bill={billA}
            isCarbon={false}
            isWinner={aWins}
            isTie={isTie}
            presetId={mealA.presetId}
            onSelectPreset={(id) => {
              const next = clonePresetItems(id);
              setMealA({ ...next, presetId: id });
              setErrA(null);
            }}
            customInput={customA}
            onCustomInputChange={setCustomA}
            onSubmitCustom={() => handleCustomLookup('A')}
            loadingCustom={loadingA}
            customError={errA}
          />
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => onUseMealAsMain(mealA.title, mealA.items)}
              className="text-xs font-semibold text-[#2E2012] underline underline-offset-4 hover:text-[var(--print)] cursor-pointer inline-flex items-center gap-1"
            >
              Open Copy A as main receipt <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.34, delay: reducedMotion ? 0 : 0.1, ease: [0.22, 1, 0.36, 1] }}
          className={activeMobileCopy === 'B' ? 'flex flex-col' : 'hidden md:flex md:flex-col'}
        >
          <ReceiptColumn
            copyLabel="Copy B · Carbon copy"
            title={mealB.title}
            bill={billB}
            isCarbon
            isWinner={bWins}
            isTie={isTie}
            presetId={mealB.presetId}
            onSelectPreset={(id) => {
              const next = clonePresetItems(id);
              setMealB({ ...next, presetId: id });
              setErrB(null);
            }}
            customInput={customB}
            onCustomInputChange={setCustomB}
            onSubmitCustom={() => handleCustomLookup('B')}
            loadingCustom={loadingB}
            customError={errB}
          />
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => onUseMealAsMain(mealB.title, mealB.items)}
              className="text-xs font-semibold text-[#2E2012] underline underline-offset-4 hover:text-[var(--print)] cursor-pointer inline-flex items-center gap-1"
            >
              Open Copy B as main receipt <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
