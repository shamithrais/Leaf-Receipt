/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import type {
  AppScreen,
  BreakdownApiResponse,
  DayRollEntry,
  IngredientItem,
  LanguageCode,
  SwapFilter,
  SwapSuggestion,
} from './types/receipt';
import { PRESET_MEALS } from './data/sampleMeals';
import { SWAP_RULES } from './data/swaps';
import { FOODS_DB } from './utils/foods';
import {
  applySwapToItems,
  calculateBill,
  findAllSwaps,
  getCashierComment,
} from './utils/waterCalc';
import { loadDayRoll, saveDayRoll } from './utils/dayRoll';
import { HeroBillPad } from './components/HeroBillPad';
import { StoryHero } from './components/StoryHero';
import { AppLoader } from './components/AppLoader';
import { LoadingScribble } from './components/LoadingScribble';
import { IngredientEditor } from './components/IngredientEditor';
import { PrintedReceipt } from './components/PrintedReceipt';
import { PlantPassportModal } from './components/PlantPassportModal';
import { MealBattleView } from './components/MealBattleView';
import { DayRollView } from './components/DayRollView';
import { MethodPage } from './components/MethodPage';
import { PlantCashier } from './components/PlantCashier';
import kiranaDeskBackdrop from './assets/images/kirana_desk_backdrop_1798537269329.jpg';

const GITHUB_URL = import.meta.env.VITE_GITHUB_URL?.trim() || 'https://github.com';

function createItemId(prefix = 'item'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [lastActiveScreen, setLastActiveScreen] = useState<AppScreen>('home');
  const [query, setQuery] = useState('');
  const [dishTitle, setDishTitle] = useState('');
  const [items, setItems] = useState<IngredientItem[]>([]);
  const [baseItemsBeforeSwap, setBaseItemsBeforeSwap] = useState<IngredientItem[] | null>(null);
  const [previousTotalBeforeSwap, setPreviousTotalBeforeSwap] = useState<number | null>(null);
  const [appliedSwap, setAppliedSwap] = useState<SwapSuggestion | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNotFood, setIsNotFood] = useState(false);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [swapFilter, setSwapFilter] = useState<SwapFilter>('all');
  const [wastePercent, setWastePercent] = useState(0);
  const [receiptScale, setReceiptScale] = useState(1);
  const [dayRollEntries, setDayRollEntries] = useState<DayRollEntry[]>(() => loadDayRoll());
  const [cashierVisible, setCashierVisible] = useState(true);
  const [skipBillIntro, setSkipBillIntro] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showMealPad, setShowMealPad] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const breakdownCacheRef = useRef<Map<string, { dishTitle: string; items: Array<{ name: string; grams: number }> }>>(
    new Map(),
  );

  // Persist Today's Bill Roll strictly on-device
  useEffect(() => {
    saveDayRoll(dayRollEntries);
  }, [dayRollEntries]);

  // Respect user's prefers-reduced-motion setting
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Optional ?autostart=1 support to jump straight into a sample printed bill
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const dosa = PRESET_MEALS[0];
      setDishTitle(dosa.dishTitle);
      setQuery(dosa.query);
      setItems(dosa.items.map((it) => ({ ...it, id: createItemId('demo') })));
      setSkipBillIntro(true);
      setScreen('bill');
    }
  }, []);

  const bill = useMemo(() => calculateBill(items, FOODS_DB, lang), [items, lang]);
  const selectedLine = useMemo(
    () => (selectedLineId ? bill.lines.find((l) => l.id === selectedLineId) ?? null : null),
    [bill.lines, selectedLineId],
  );
  const availableSwaps = useMemo(
    () => (appliedSwap ? [] : findAllSwaps(bill, FOODS_DB, SWAP_RULES, swapFilter, lang)),
    [bill, appliedSwap, swapFilter, lang],
  );
  const cashierComment = useMemo(
    () => getCashierComment(bill, appliedSwap, wastePercent, receiptScale),
    [bill, appliedSwap, wastePercent, receiptScale],
  );

  const navigateTo = (next: AppScreen) => {
    if (next !== 'method' && next !== 'compare' && next !== 'dayroll') {
      setLastActiveScreen(next);
    }
    setScreen(next);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const resetSwapState = () => {
    setBaseItemsBeforeSwap(null);
    setPreviousTotalBeforeSwap(null);
    setAppliedSwap(null);
  };

  const findInstantPreset = (mealText: string) => {
    const normalized = mealText.toLowerCase().replace(/\s+/g, ' ').trim();
    return PRESET_MEALS.find(
      (m) =>
        m.query.toLowerCase().trim() === normalized ||
        m.dishTitle.toLowerCase().trim() === normalized ||
        m.chipLabel.toLowerCase().trim() === normalized,
    );
  };

  const requestMealBreakdown = async (
    mealText: string,
  ): Promise<{ dishTitle: string; items: IngredientItem[] } | { notFood: true } | { error: string }> => {
    const normalized = mealText.toLowerCase().replace(/\s+/g, ' ').trim();

    // Instant session cache hit
    const cached = breakdownCacheRef.current.get(normalized);
    if (cached) {
      return {
        dishTitle: cached.dishTitle,
        items: cached.items.map((it) => ({ ...it, id: createItemId('cache') })),
      };
    }

    try {
      const response = await fetch('/api/breakdown', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meal: mealText }),
      });

      let data: BreakdownApiResponse = { items: [], unclear: false };
      try {
        data = (await response.json()) as BreakdownApiResponse;
      } catch {
        return { error: "Couldn't read that dish. Add the items yourself." };
      }

      if (!response.ok) {
        return {
          error: data.error || "Couldn't read that dish. Add the items yourself.",
        };
      }

      if (data.unclear) {
        return { notFood: true };
      }

      const rawItems = data.items || [];
      const nextItems: IngredientItem[] = rawItems.map((it) => ({
        id: createItemId('ai'),
        name: it.name,
        grams: it.grams,
      }));

      if (nextItems.length === 0) {
        return { notFood: true };
      }

      const resolvedTitle = data.dishTitle || mealText;
      breakdownCacheRef.current.set(normalized, {
        dishTitle: resolvedTitle,
        items: rawItems,
      });

      return {
        dishTitle: resolvedTitle,
        items: nextItems,
      };
    } catch {
      return { error: "Couldn't read that dish. Add the items yourself." };
    }
  };

  const handleSubmitMeal = async (mealText: string) => {
    setErrorMessage(null);
    setIsNotFood(false);
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setSkipBillIntro(false);

    // Exact preset shortcut skips API wait completely
    const exactPreset = findInstantPreset(mealText);
    if (exactPreset) {
      setDishTitle(exactPreset.dishTitle);
      setQuery(exactPreset.query);
      setItems(exactPreset.items.map((it) => ({ ...it, id: createItemId('preset') })));
      setLastActiveScreen('edit');
      setScreen('edit');
      return;
    }

    setScreen('loading');

    const result = await requestMealBreakdown(mealText);

    if ('notFood' in result) {
      setIsNotFood(true);
      setScreen('home');
      return;
    }

    if ('error' in result) {
      setErrorMessage(result.error);
      setScreen('home');
      return;
    }

    setDishTitle(result.dishTitle);
    setItems(result.items);
    setLastActiveScreen('edit');
    setScreen('edit');
  };

  const handlePickPreset = (presetId: string) => {
    const preset = PRESET_MEALS.find((m) => m.id === presetId);
    if (!preset) return;
    setErrorMessage(null);
    setIsNotFood(false);
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setSkipBillIntro(false);
    setDishTitle(preset.dishTitle);
    setQuery(preset.query);
    setItems(preset.items.map((it) => ({ ...it, id: createItemId('preset') })));
    setLastActiveScreen('edit');
    setScreen('edit');
  };

  const handleStartManual = () => {
    setErrorMessage(null);
    setIsNotFood(false);
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setSkipBillIntro(false);
    if (items.length === 0) {
      setDishTitle(query.trim() || 'Custom meal');
    }
    navigateTo('edit');
  };

  const handlePrintBill = () => {
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setSkipBillIntro(false);
    setCashierVisible(true);
    setLastActiveScreen('bill');
    setScreen('bill');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleApplySwap = (swap: SwapSuggestion) => {
    setBaseItemsBeforeSwap(items);
    setPreviousTotalBeforeSwap(bill.totalLitres);
    setItems(applySwapToItems(items, swap));
    setAppliedSwap(swap);
    setSkipBillIntro(true);
  };

  const handleUndoSwap = () => {
    if (baseItemsBeforeSwap) {
      setItems(baseItemsBeforeSwap);
    }
    resetSwapState();
    setSkipBillIntro(true);
  };

  const handleNewBill = () => {
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setItems([]);
    setDishTitle('');
    setQuery('');
    setErrorMessage(null);
    setIsNotFood(false);
    setSkipBillIntro(false);
    navigateTo('home');
  };

  const handleSaveToDay = (slotLabel: string) => {
    const topLine = [...bill.lines]
      .filter((line) => line.status === 'counted' && (line.litres ?? 0) > 0)
      .sort((a, b) => (b.litres ?? 0) - (a.litres ?? 0))[0];

    const timeText = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const entry: DayRollEntry = {
      id: createItemId('roll'),
      slotLabel,
      dishTitle: dishTitle || 'Custom meal',
      totalLitres: bill.totalLitres,
      isPartial: bill.isPartial,
      uncountedCount: bill.uncountedCount,
      topItemName: topLine ? topLine.displayName : 'Mixed items',
      topItemLitres: topLine?.litres ?? 0,
      addedAt: timeText,
      items: items.map((it) => ({ ...it })),
    };

    setDayRollEntries((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleOpenDayRollMeal = (entry: DayRollEntry) => {
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setDishTitle(entry.dishTitle);
    setItems(entry.items.map((it) => ({ ...it, id: createItemId('roll-open') })));
    setSkipBillIntro(true);
    setLastActiveScreen('bill');
    setScreen('bill');
  };

  const handleUseMealFromCompare = (title: string, nextItems: IngredientItem[]) => {
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setDishTitle(title);
    setItems(nextItems.map((it) => ({ ...it, id: createItemId('cmp') })));
    setSkipBillIntro(false);
    setLastActiveScreen('bill');
    setScreen('bill');
  };

  const handleCompareLookup = async (
    mealText: string,
  ): Promise<{ dishTitle: string; items: IngredientItem[] } | { error: string }> => {
    const result = await requestMealBreakdown(mealText);
    if ('notFood' in result) {
      return { error: "That doesn't look like food. Try a dish name." };
    }
    if ('error' in result) {
      return { error: result.error };
    }
    return result;
  };

  const handleOpenStoryMeal = (title: string, mealItems: IngredientItem[]) => {
    setErrorMessage(null);
    setIsNotFood(false);
    resetSwapState();
    setWastePercent(0);
    setReceiptScale(1);
    setDishTitle(title);
    setQuery(title);
    setItems(mealItems.map((it) => ({ ...it, id: createItemId('story') })));
    setSkipBillIntro(true);
    setLastActiveScreen('bill');
    setScreen('bill');
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const isStoryHero = screen === 'home' && !showMealPad;

  return (
    <div className={`kraft-table relative min-h-screen flex flex-col text-[var(--ink)]`}>
      {/* Tactile sunlit kirana wooden countertop backdrop for bill-creation & receipt screens */}
      {!isStoryHero && (
        <div
          aria-hidden="true"
          className="no-print fixed inset-0 z-0 pointer-events-none overflow-hidden"
        >
          <img
            src={kiranaDeskBackdrop}
            alt=""
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          {/* Subtle warm sunlit scrim keeps center calm and header/footer ink effortlessly legible */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(246, 226, 198, 0.28) 0%, rgba(164, 126, 86, 0.14) 72%, rgba(92, 62, 34, 0.30) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 top-0 h-28"
            style={{
              background:
                'linear-gradient(to bottom, rgba(246, 232, 206, 0.72) 0%, rgba(246, 232, 206, 0.28) 55%, rgba(246, 232, 206, 0) 100%)',
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-20"
            style={{
              background:
                'linear-gradient(to top, rgba(242, 224, 194, 0.68) 0%, rgba(242, 224, 194, 0) 100%)',
            }}
          />
        </div>
      )}

      {/* Clean 3-zone top bar (floats over the 3D hero wood border at scrollY=0) */}
      <header
        className={`no-print w-full z-40 transition-colors ${
          isStoryHero
            ? 'absolute top-0 left-0 right-0 max-w-[1280px] mx-auto px-3 sm:px-8 h-[56px] sm:h-[60px] flex items-center justify-between gap-2 sm:gap-8 text-[#fff8e6]'
            : 'relative max-w-[1120px] mx-auto px-2.5 sm:px-8 h-[60px] sm:h-[68px] flex items-center justify-between gap-2 sm:gap-8'
        }`}
        style={isStoryHero ? { textShadow: '0 1px 8px rgba(0,0,0,0.55)' } : undefined}
      >
        <button
          type="button"
          onClick={() => {
            setShowMealPad(false);
            navigateTo('home');
          }}
          className={`inline-flex items-center gap-1.5 sm:gap-2 font-display text-[16px] sm:text-[24px] leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isStoryHero
              ? 'text-[#fff8e6] hover:text-[#f6dcd6]'
              : 'text-[#1A4B39] hover:text-[var(--ink)]'
          }`}
        >
          <img
            src="/assets/aistudio/leaf-receipt-logo-transparent_d1bbe3fd.png"
            alt=""
            width={30}
            height={30}
            className={`w-6 h-6 sm:w-8 sm:h-8 object-contain shrink-0 transition-all ${
              isStoryHero ? 'brightness-0 invert opacity-95' : ''
            }`}
          />
          <span>Leaf Receipt</span>
        </button>

        <nav
          aria-label="Primary navigation"
          className={`flex items-center gap-2 sm:gap-7 text-[11.5px] sm:text-sm font-ui font-semibold ${
            isStoryHero ? 'text-[#fff8e6]' : 'text-[#2E2012]'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              if (items.length > 0 && screen !== 'home') {
                navigateTo('bill');
              } else {
                setShowMealPad(true);
                navigateTo('home');
              }
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              screen === 'home' || screen === 'edit' || screen === 'bill' || screen === 'loading'
                ? isStoryHero
                  ? 'border-[#fff8e6] text-[#fff8e6]'
                  : 'border-[var(--print)] text-[#1A4B39]'
                : isStoryHero
                  ? 'border-transparent hover:border-[#fff8e6]/60'
                  : 'border-transparent hover:border-[#2E2012]/50'
            }`}
          >
            Bill pad
          </button>
          <button
            type="button"
            onClick={() => navigateTo('compare')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              screen === 'compare'
                ? isStoryHero
                  ? 'border-[#fff8e6] text-[#fff8e6]'
                  : 'border-[var(--print)] text-[#1A4B39]'
                : isStoryHero
                  ? 'border-transparent hover:border-[#fff8e6]/60'
                  : 'border-transparent hover:border-[#2E2012]/50'
            }`}
          >
            Compare
          </button>
          <button
            type="button"
            onClick={() => navigateTo('dayroll')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              screen === 'dayroll'
                ? isStoryHero
                  ? 'border-[#fff8e6] text-[#fff8e6]'
                  : 'border-[var(--print)] text-[#1A4B39]'
                : isStoryHero
                  ? 'border-transparent hover:border-[#fff8e6]/60'
                  : 'border-transparent hover:border-[#2E2012]/50'
            }`}
          >
            Day roll
            {dayRollEntries.length > 0 ? (
              <span
                className={`hidden sm:inline text-[11px] ml-1 tabular-nums ${
                  isStoryHero ? 'text-[#f6dcd6]' : 'text-[var(--print)]'
                }`}
              >
                ({dayRollEntries.length})
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => navigateTo('method')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              screen === 'method'
                ? isStoryHero
                  ? 'border-[#fff8e6] text-[#fff8e6]'
                  : 'border-[var(--print)] text-[#1A4B39]'
                : isStoryHero
                  ? 'border-transparent hover:border-[#fff8e6]/60'
                  : 'border-transparent hover:border-[#2E2012]/50'
            }`}
          >
            Method
          </button>
        </nav>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open Leaf Receipt on GitHub"
          className={`w-8 h-8 sm:w-auto sm:min-h-[36px] sm:px-3 border inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isStoryHero
              ? 'border-[#fff8e6]/55 bg-transparent text-[#fff8e6] hover:bg-[#fff8e6]/15'
              : 'border-[#2E2012]/45 bg-[var(--paper)]/90 text-[#2E2012] hover:bg-[var(--paper)]'
          }`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="w-4 h-4 fill-current shrink-0"
          >
            <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
          <span className="hidden sm:inline">GitHub</span>
        </a>
      </header>

      {/* Main workspace resting on the sunlit wooden table (full-bleed for StoryHero) */}
      <main
        className={
          isStoryHero
            ? 'relative z-10 flex-1 w-full flex flex-col justify-start'
            : 'relative z-10 flex-1 w-full max-w-[1120px] mx-auto px-4 sm:px-8 pt-4 sm:pt-8 pb-16 flex flex-col justify-start'
        }
      >
        <AnimatePresence mode="wait">
          {screen === 'home' && !showMealPad && (
            <StoryHero
              key="story-hero"
              onSkipToMyMeal={() => {
                setShowMealPad(true);
                window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
              }}
              onOpenStoryMeal={handleOpenStoryMeal}
              onStartManual={handleStartManual}
              onSceneReady={() => setHeroReady(true)}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'home' && showMealPad && (
            <HeroBillPad
              key="home-pad"
              query={query}
              onQueryChange={setQuery}
              onSubmit={handleSubmitMeal}
              onPickPreset={handlePickPreset}
              onStartManual={handleStartManual}
              errorMessage={errorMessage}
              isNotFood={isNotFood}
              onDismissNotice={() => {
                setErrorMessage(null);
                setIsNotFood(false);
              }}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'loading' && (
            <LoadingScribble
              key="loading"
              query={query}
              onCancelToManual={handleStartManual}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'edit' && (
            <IngredientEditor
              key="edit"
              dishTitle={dishTitle}
              onDishTitleChange={setDishTitle}
              items={items}
              onChangeItems={setItems}
              onPrintBill={handlePrintBill}
              onBack={() => navigateTo('home')}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'bill' && (
            <PrintedReceipt
              key="bill"
              dishTitle={dishTitle}
              bill={bill}
              lang={lang}
              onLangChange={setLang}
              previousTotalBeforeSwap={previousTotalBeforeSwap}
              availableSwaps={availableSwaps}
              swapFilter={swapFilter}
              onSwapFilterChange={setSwapFilter}
              appliedSwap={appliedSwap}
              onApplySwap={handleApplySwap}
              onUndoSwap={handleUndoSwap}
              onInspectLine={(line) => setSelectedLineId(line.id)}
              onEditItems={() => {
                resetSwapState();
                navigateTo('edit');
              }}
              onCompare={() => navigateTo('compare')}
              onNewBill={handleNewBill}
              onSaveToDay={handleSaveToDay}
              onWasteChange={setWastePercent}
              onScaleChange={setReceiptScale}
              reducedMotion={reducedMotion}
              skipIntro={skipBillIntro}
            />
          )}

          {screen === 'compare' && (
            <MealBattleView
              key="compare"
              currentDishTitle={dishTitle}
              currentItems={items}
              onBackToBill={() =>
                navigateTo(items.length > 0 ? 'bill' : 'home')
              }
              onUseMealAsMain={handleUseMealFromCompare}
              onLookupMeal={handleCompareLookup}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'dayroll' && (
            <DayRollView
              key="dayroll"
              entries={dayRollEntries}
              onRemoveEntry={(id) => {
                setDayRollEntries((prev) => prev.filter((e) => e.id !== id));
              }}
              onClearAll={() => {
                setDayRollEntries([]);
              }}
              onAddNewMeal={() => navigateTo('home')}
              onOpenMeal={handleOpenDayRollMeal}
              onBack={() => navigateTo(items.length > 0 ? 'bill' : 'home')}
              reducedMotion={reducedMotion}
            />
          )}

          {screen === 'method' && (
            <MethodPage
              key="method"
              onBack={() => navigateTo(lastActiveScreen)}
              reducedMotion={reducedMotion}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Quiet footer */}
      <footer className="no-print relative z-10 w-full max-w-[1120px] mx-auto px-4 sm:px-8 pb-6 pt-2 text-center text-xs font-medium text-[#2E2012] flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span>Data: Water Footprint Network (Mekonnen &amp; Hoekstra 2010–2011)</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => navigateTo('method')}
          className="underline underline-offset-2 hover:text-[#1A4B39] cursor-pointer"
        >
          How we calculate
        </button>
        <span aria-hidden="true">·</span>
        <span>1 bucket = 15 L · 1 min shower = 9 L · 1 day drinking = 2 L</span>
      </footer>

      {/* Talking leaf cashier note (bill view only, desktop) */}
      <AnimatePresence>
        {screen === 'bill' && cashierVisible && (
          <PlantCashier
            comment={cashierComment}
            onDismiss={() => setCashierVisible(false)}
            reducedMotion={reducedMotion}
          />
        )}
      </AnimatePresence>

      {/* Botanical Plant Passport modal */}
      <PlantPassportModal
        line={selectedLine}
        onClose={() => setSelectedLineId(null)}
        isScaled={receiptScale > 1}
        reducedMotion={reducedMotion}
      />

      {/* Minimalist logo reveal loader curtain */}
      {!loaderDone && (
        <AppLoader
          isReady={heroReady || !isStoryHero}
          reducedMotion={reducedMotion}
          onComplete={() => setLoaderDone(true)}
        />
      )}
    </div>
  );
}
