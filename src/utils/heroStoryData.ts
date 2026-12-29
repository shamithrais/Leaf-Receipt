import type { BillSummary, IngredientItem } from '../types/receipt';
import { PRESET_MEALS } from '../data/sampleMeals';
import { FOODS_DB } from './foods';
import { calculateBill } from './waterCalc';

/**
 * Derive the 3D hero breakfast bill and caption numbers directly from the app's
 * real South Indian breakfast preset (`2 masala dosa & filter coffee`) and
 * `data/foods.json` via `calculateBill()`.
 */
export const HERO_PRESET_MEAL = PRESET_MEALS[0];

export const HERO_MEAL_ITEMS: IngredientItem[] = HERO_PRESET_MEAL.items.map((it, idx) => ({
  id: `hero-${idx}`,
  name: it.name,
  grams: it.grams,
}));

export const HERO_BILL: BillSummary = calculateBill(HERO_MEAL_ITEMS, FOODS_DB, 'en');

export interface HeroBillRowData {
  key: string;
  name: string;
  grams: number;
  litres: number;
  formattedLitres: string;
}

export interface HeroCaptionStats {
  rice: { grams: number; litres: string };
  blackGram: { grams: number; litres: string };
  onion: { grams: number; litres: string };
  coconut: { grams: number; litres: string };
}

export function formatHeroLitres(litres: number): string {
  if (litres >= 100) return String(Math.round(litres));
  return Number(litres.toFixed(1)).toString();
}

export function buildHeroStoryData(bill: BillSummary = HERO_BILL): {
  rows: HeroBillRowData[];
  totalLitres: number;
  isPartial: boolean;
  uncountedNames: string[];
  captions: HeroCaptionStats;
} {
  const counted = bill.lines.filter((l) => l.status === 'counted' && (l.litres ?? 0) > 0);
  const uncountedNames = bill.lines
    .filter((l) => l.status !== 'counted')
    .map((l) => l.displayName);

  const findStat = (needle: string) => {
    const line = counted.find((l) => l.displayName.toLowerCase().includes(needle));
    return {
      grams: line?.grams ?? 0,
      litres: formatHeroLitres(line?.litres ?? 0),
    };
  };

  return {
    rows: counted.map((line) => ({
      key: line.id,
      name: line.displayName,
      grams: line.grams,
      litres: line.litres ?? 0,
      formattedLitres: formatHeroLitres(line.litres ?? 0),
    })),
    totalLitres: bill.totalLitres,
    isPartial: bill.isPartial,
    uncountedNames,
    captions: {
      rice: findStat('rice'),
      blackGram: findStat('black gram'),
      onion: findStat('onion'),
      coconut: findStat('coconut'),
    },
  };
}

export const HERO_STORY_DATA = buildHeroStoryData(HERO_BILL);
