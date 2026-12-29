import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Minus, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import type { IngredientItem } from '../types/receipt';
import { FOODS_DB, FOOD_NAMES_LIST } from '../utils/foods';
import { capitalize, lookupFood, MAX_GRAMS, MIN_GRAMS } from '../utils/waterCalc';
import { PRESET_MEALS } from '../data/sampleMeals';

interface IngredientEditorProps {
  dishTitle: string;
  onDishTitleChange: (title: string) => void;
  items: IngredientItem[];
  onChangeItems: (items: IngredientItem[]) => void;
  onPrintBill: () => void;
  onBack: () => void;
  onPlayTick: () => void;
  reducedMotion: boolean;
}

function makeId(): string {
  return `ing-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function IngredientEditor({
  dishTitle,
  onDishTitleChange,
  items,
  onChangeItems,
  onPrintBill,
  onBack,
  onPlayTick,
  reducedMotion,
}: IngredientEditorProps) {
  const [pickerOpen, setPickerOpen] = useState(items.length === 0);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'crop' | 'animal' | 'processed' | 'uncounted'>('all');

  const stepForGrams = (current: number): number => {
    if (current < 15) return 5;
    if (current < 100) return 10;
    return 25;
  };

  const adjustGrams = (id: string, delta: number) => {
    onPlayTick();
    onChangeItems(
      items.map((item) => {
        if (item.id !== id) return item;
        const next = Math.max(MIN_GRAMS, Math.min(MAX_GRAMS, item.grams + delta));
        return { ...item, grams: next };
      }),
    );
  };

  const setExactGrams = (id: string, rawVal: string) => {
    const parsed = Number(rawVal);
    if (!Number.isFinite(parsed)) return;
    const clamped = Math.max(MIN_GRAMS, Math.min(MAX_GRAMS, Math.round(parsed)));
    onChangeItems(items.map((item) => (item.id === id ? { ...item, grams: clamped } : item)));
  };

  const removeItem = (id: string) => {
    onPlayTick();
    onChangeItems(items.filter((item) => item.id !== id));
  };

  const addItemByName = (name: string) => {
    onPlayTick();
    const cleaned = name.trim().toLowerCase();
    if (!cleaned) return;
    const matched = lookupFood(cleaned, FOODS_DB);
    const defaultGrams = matched?.entry.defaultGrams ?? 50;
    onChangeItems([
      ...items,
      {
        id: makeId(),
        name: matched ? matched.key : cleaned,
        grams: defaultGrams,
      },
    ]);
    setSearchTerm('');
  };

  const filteredSuggestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return FOOD_NAMES_LIST.filter((key) => {
      const entry = FOODS_DB[key];
      if (categoryFilter === 'crop' && (entry.category !== 'crop' || entry.litresPerKg === null)) return false;
      if (categoryFilter === 'animal' && !entry.isAnimalProduct) return false;
      if (categoryFilter === 'processed' && (entry.category !== 'processed' || entry.litresPerKg === null)) return false;
      if (categoryFilter === 'uncounted' && entry.litresPerKg !== null) return false;
      if (!q) return true;
      return (
        key.includes(q) ||
        entry.cropName.toLowerCase().includes(q) ||
        entry.aliases.some((alias) => alias.toLowerCase().includes(q))
      );
    }).slice(0, 28);
  }, [searchTerm, categoryFilter]);

  const uncountedItems = items.filter((item) => {
    const match = lookupFood(item.name, FOODS_DB);
    return !match || match.entry.litresPerKg === null;
  });

  const exactInList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return FOOD_NAMES_LIST.some((k) => k === q);
  }, [searchTerm]);

  return (
    <motion.section
      aria-label="Check ingredients"
      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[700px] mx-auto bill-paper pad-stack bill-margin-rule px-6 sm:px-10 pt-7 pb-9"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--print)] pb-4">
        <div className="min-w-0 flex-1">
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
            Step 2 · Check raw weights
          </p>
          <h2 className="font-display text-[30px] sm:text-[36px] leading-tight text-[var(--print)] mt-0.5">
            Check ingredients
          </h2>
          <label htmlFor="dish-title-edit" className="sr-only">
            Meal name
          </label>
          <input
            id="dish-title-edit"
            type="text"
            value={dishTitle}
            onChange={(e) => onDishTitleChange(e.target.value.slice(0, 80))}
            placeholder="Name this meal (e.g. Lunch)"
            className="mt-2 w-full bg-transparent border-b border-dashed border-[var(--ink)]/60 font-hand text-[22px] text-[var(--ink)] pb-0.5 focus:outline-none focus:border-[var(--print)]"
          />
        </div>

        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-[var(--ink)] hover:text-[var(--print)] px-2 cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Change dish
        </button>
      </div>

      {/* Pencil-style editable list */}
      <div className="mt-4">
        {items.length === 0 ? (
          <div className="py-8 text-center border-b border-dashed border-[var(--print)]/40">
            <p className="font-hand text-[22px] text-[var(--ink)]">
              Blank pad — add ingredients below or load a sample meal.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {PRESET_MEALS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    onDishTitleChange(preset.dishTitle);
                    onChangeItems(preset.items.map((it) => ({ ...it, id: makeId() })));
                  }}
                  className="min-h-[40px] px-3 py-1 border border-[var(--print)] bg-[#FBF1EE] font-hand text-[17px] text-[var(--ink)] hover:bg-[var(--print)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                >
                  {preset.chipLabel}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--print)]/25" aria-label="Ingredient list">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const match = lookupFood(item.name, FOODS_DB);
                const isCounted = match && match.entry.litresPerKg !== null;
                const step = stepForGrams(item.grams);

                return (
                  <motion.li
                    key={item.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? false : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 18 }}
                    transition={{ duration: 0.2 }}
                    className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-hand text-[21px] text-[var(--ink)] leading-snug">
                          {match ? capitalize(match.key) : capitalize(item.name)}
                        </span>
                        {match?.entry.isAnimalProduct && (
                          <span className="text-xs font-ui font-medium text-[var(--stamp)]">
                            animal product
                          </span>
                        )}
                        {!isCounted && (
                          <span className="text-xs font-ui font-semibold text-[var(--stamp)]">
                            not counted
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] leading-snug">
                        {isCounted
                          ? `${match.entry.cropName} · ${match.entry.processingLevel} · ${match.entry.litresPerKg?.toLocaleString('en-US')} L/kg`
                          : 'No verified Water Footprint Network entry — stays on the bill marked not counted.'}
                      </p>
                    </div>

                    {/* Controls: -, numeric grams, +, delete */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} grams`}
                        onClick={() => adjustGrams(item.id, -step)}
                        className="w-11 h-11 flex items-center justify-center border border-[var(--ink)] bg-[#FBF1EE] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <div className="flex items-center border-b-2 border-[var(--ink)] px-1 min-w-[74px] justify-center">
                        <label htmlFor={`grams-${item.id}`} className="sr-only">
                          Grams of {item.name}
                        </label>
                        <input
                          id={`grams-${item.id}`}
                          type="number"
                          min={MIN_GRAMS}
                          max={MAX_GRAMS}
                          value={item.grams}
                          onChange={(e) => setExactGrams(item.id, e.target.value)}
                          className="w-14 bg-transparent text-right font-hand text-[21px] text-[var(--ink)] tabular-nums focus:outline-none"
                        />
                        <span className="font-ui text-xs text-[var(--ink-muted)] ml-1">g</span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Increase ${item.name} grams`}
                        onClick={() => adjustGrams(item.id, step)}
                        className="w-11 h-11 flex items-center justify-center border border-[var(--ink)] bg-[#FBF1EE] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeItem(item.id)}
                        className="w-11 h-11 flex items-center justify-center border border-[var(--stamp)]/60 text-[var(--stamp)] hover:bg-[var(--stamp)] hover:text-[#FBF1EE] transition-colors cursor-pointer ml-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {/* Add item manual picker */}
      <div className="mt-5 pt-4 border-t border-dashed border-[var(--print)]/50">
        {!pickerOpen ? (
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="ticket-btn ticket-btn-secondary inline-flex items-center gap-2 px-5 text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add item
          </button>
        ) : (
          <div className="border-2 border-[var(--print)]/60 bg-[#FBF1EE] p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-ui text-sm font-semibold text-[var(--print)]">
                Add ingredient from our verified ledger
              </span>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  aria-label="Close ingredient picker"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--stamp)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Search ingredients"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchTerm.trim()) {
                    e.preventDefault();
                    addItemByName(searchTerm);
                  }
                }}
                placeholder="Search rice, paneer, dal, coffee, or type any custom item..."
                className="w-full min-h-[44px] pl-9 pr-3 border border-[var(--ink)]/50 bg-white/80 font-ui text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:border-[var(--print)]"
              />
            </div>

            {/* Filter buttons */}
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter ingredient category">
              {(
                [
                  ['all', 'All'],
                  ['crop', 'Crops'],
                  ['animal', 'Animal'],
                  ['processed', 'Oils & Drinks'],
                  ['uncounted', 'Not counted'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCategoryFilter(key)}
                  className={`min-h-[34px] px-2.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === key
                      ? 'bg-[var(--print)] text-[#FBF1EE] border-[var(--print)]'
                      : 'bg-transparent text-[var(--ink)] border-[var(--print)]/40 hover:border-[var(--print)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Matching buttons */}
            <div className="mt-3 flex flex-wrap gap-1.5 max-h-[168px] overflow-y-auto pr-1">
              {filteredSuggestions.map((key) => {
                const entry = FOODS_DB[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => addItemByName(key)}
                    className="min-h-[38px] px-3 py-1 border border-[var(--ink)]/35 bg-[var(--paper)] text-[var(--ink)] font-hand text-[17px] hover:bg-[var(--ink)] hover:text-[#FBF1EE] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>+ {capitalize(key)}</span>
                    {entry.litresPerKg === null && (
                      <span className="font-ui text-[10px] text-[var(--stamp)]">*</span>
                    )}
                  </button>
                );
              })}

              {searchTerm.trim().length > 1 && !exactInList && (
                <button
                  type="button"
                  onClick={() => addItemByName(searchTerm)}
                  className="min-h-[38px] px-3 py-1 border-2 border-dashed border-[var(--stamp)] bg-transparent text-[var(--stamp)] font-ui text-xs font-semibold hover:bg-[var(--stamp)] hover:text-[#FBF1EE] transition-colors cursor-pointer"
                >
                  Add &ldquo;{searchTerm.trim()}&rdquo; (marked not counted)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Uncounted heads-up */}
      {uncountedItems.length > 0 && (
        <p className="mt-4 font-ui text-xs text-[var(--stamp)] font-medium">
          {uncountedItems.length} item{uncountedItems.length > 1 ? 's' : ''} without a verified crop figure will print on a dotted line as &ldquo;Not counted&rdquo;, and the total will be marked partial.
        </p>
      )}

      {/* Primary Action */}
      <div className="mt-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t-2 border-[var(--print)]">
        <span className="font-ui text-sm text-[var(--ink-muted)] tabular-nums">
          {items.length} item{items.length === 1 ? '' : 's'} · raw weight{' '}
          {items.reduce((sum, it) => sum + it.grams, 0)} g
        </span>

        <button
          type="button"
          disabled={items.length === 0}
          onClick={onPrintBill}
          className="ticket-btn ticket-btn-primary inline-flex items-center justify-center gap-2.5 px-8 font-ui font-semibold text-base tracking-wide disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          Print bill
        </button>
      </div>
    </motion.section>
  );
}
