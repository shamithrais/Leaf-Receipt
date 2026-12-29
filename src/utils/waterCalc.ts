import type {
  BillLine,
  BillSummary,
  DayRollEntry,
  EquivalentUnit,
  FoodsDatabase,
  IngredientItem,
  LanguageCode,
  SwapFilter,
  SwapRule,
  SwapSuggestion,
  WaterSplitLitres,
} from '../types/receipt';
import { CROP_DETAILS } from '../data/cropDetails';

export const BUCKET_LITRES = 15;
export const SHOWER_LITRES_PER_MIN = 9;
export const DRINKING_LITRES_PER_DAY = 2;
export const MAX_INPUT_LENGTH = 200;
export const MIN_GRAMS = 1;
export const MAX_GRAMS = 5000;

export function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ');
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const matrix: number[][] = [];
  for (let i = 0; i <= b.length; i += 1) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i += 1) {
    for (let j = 1; j <= a.length; j += 1) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export function lookupFood(
  rawName: string,
  foodsDb: FoodsDatabase,
): { key: string; entry: FoodsDatabase[string] } | null {
  const query = normalizeName(rawName);
  if (!query) return null;

  if (foodsDb[query]) {
    return { key: query, entry: foodsDb[query] };
  }

  const keys = Object.keys(foodsDb);

  for (const key of keys) {
    const entry = foodsDb[key];
    for (const alias of entry.aliases) {
      if (normalizeName(alias) === query) {
        return { key, entry };
      }
    }
  }

  // Word-boundary contains match (prevents unicorn->corn or licorice->rice)
  const queryWords = ` ${query} `;
  let bestSubstring: { key: string; score: number } | null = null;
  for (const key of keys) {
    const candidates = [key, ...foodsDb[key].aliases.map(normalizeName)];
    for (const candidate of candidates) {
      if (candidate.length >= 3 && queryWords.includes(` ${candidate} `)) {
        if (!bestSubstring || candidate.length > bestSubstring.score) {
          bestSubstring = { key, score: candidate.length };
        }
      }
    }
  }
  if (bestSubstring) {
    return { key: bestSubstring.key, entry: foodsDb[bestSubstring.key] };
  }

  if (query.length >= 4) {
    let bestFuzzy: { key: string; distance: number } | null = null;
    const maxAllowed = query.length <= 5 ? 1 : 2;
    for (const key of keys) {
      const candidates = [key, ...foodsDb[key].aliases.map(normalizeName)];
      for (const candidate of candidates) {
        if (Math.abs(candidate.length - query.length) > maxAllowed) continue;
        const dist = levenshtein(query, candidate);
        if (dist <= maxAllowed && (!bestFuzzy || dist < bestFuzzy.distance)) {
          bestFuzzy = { key, distance: dist };
        }
      }
    }
    if (bestFuzzy) {
      return { key: bestFuzzy.key, entry: foodsDb[bestFuzzy.key] };
    }
  }

  return null;
}

export function calculateLineLitres(
  grams: number,
  litresPerKg: number | null,
): number | null {
  if (litresPerKg === null || !Number.isFinite(litresPerKg) || !Number.isFinite(grams) || grams < 0) {
    return null;
  }
  const raw = (grams / 1000) * litresPerKg;
  if (raw > 0 && raw < 0.01) {
    return Math.max(0.001, Math.round(raw * 1000) / 1000);
  }
  if (raw > 0 && raw < 0.1) {
    return Math.round(raw * 100) / 100;
  }
  return Math.round(raw * 10) / 10;
}

export function formatLitres(litres: number): string {
  if (litres >= 100) {
    return `${Math.round(litres).toLocaleString('en-US')} L`;
  }
  if (litres > 0 && litres < 0.01) {
    return '< 0.01 L';
  }
  if (litres > 0 && litres < 0.1) {
    return `${litres.toFixed(2)} L`;
  }
  if (litres === Math.floor(litres)) {
    return `${litres} L`;
  }
  return `${litres.toFixed(1)} L`;
}

export function capitalize(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function getLocalizedFoodName(
  matchedKey: string | null,
  fallbackName: string,
  lang: LanguageCode = 'en',
): string {
  if (!matchedKey) return capitalize(fallbackName.trim());
  if (lang === 'en') return capitalize(matchedKey);
  const local = CROP_DETAILS[matchedKey]?.localNames[lang];
  return local || capitalize(matchedKey);
}

export function computeSplitForLitres(
  matchedKey: string | null,
  litres: number | null,
): WaterSplitLitres | undefined {
  if (!matchedKey || litres === null || litres <= 0) return undefined;
  const gbg = CROP_DETAILS[matchedKey]?.gbg;
  if (!gbg || (gbg[0] === 0 && gbg[1] === 0 && gbg[2] === 0)) return undefined;
  const [greenPct, bluePct, greyPct] = gbg;
  return {
    green: Math.round((litres * greenPct) / 10) / 10,
    blue: Math.round((litres * bluePct) / 10) / 10,
    grey: Math.round((litres * greyPct) / 10) / 10,
    greenPct,
    bluePct,
    greyPct,
  };
}

export function calculateBill(
  items: IngredientItem[],
  foodsDb: FoodsDatabase,
  lang: LanguageCode = 'en',
): BillSummary {
  let greenSum = 0;
  let blueSum = 0;
  let greySum = 0;

  const lines: BillLine[] = items.map((item) => {
    const match = lookupFood(item.name, foodsDb);
    const entry = match?.entry ?? null;
    const litres = entry ? calculateLineLitres(item.grams, entry.litresPerKg) : null;
    const counted = entry !== null && litres !== null;
    const split = counted ? computeSplitForLitres(match?.key ?? null, litres) : undefined;

    if (split) {
      greenSum += split.green;
      blueSum += split.blue;
      greySum += split.grey;
    }

    return {
      id: item.id,
      rawName: item.name,
      matchedKey: match?.key ?? null,
      displayName: getLocalizedFoodName(match?.key ?? null, item.name, lang),
      grams: Math.max(0, Math.round(item.grams)),
      litres: counted ? litres : null,
      litresPerKg: entry?.litresPerKg ?? null,
      status: counted ? 'counted' : 'not_counted',
      entry,
      isSwappedIn: Boolean(item.isSwappedFrom),
      swappedFromName: item.isSwappedFrom
        ? getLocalizedFoodName(item.isSwappedFrom, item.isSwappedFrom, lang)
        : undefined,
      swappedFromLitres: item.swappedLitres,
      split,
    };
  });

  const totalLitresRaw = lines.reduce((sum, line) => sum + (line.litres ?? 0), 0);
  const totalLitres = Math.round(totalLitresRaw);
  const totalGrams = lines.reduce((sum, line) => sum + line.grams, 0);
  const uncountedCount = lines.filter((line) => line.status === 'not_counted').length;
  const plantCount = lines.filter(
    (line) =>
      line.entry !== null &&
      !line.entry.isAnimalProduct &&
      line.entry.family !== 'Mineral',
  ).length;
  const animalCount = lines.filter((line) => line.entry?.isAnimalProduct).length;
  const buckets = Math.round((totalLitres / BUCKET_LITRES) * 10) / 10;

  const splitTotal = greenSum + blueSum + greySum;
  const greenPct = splitTotal > 0 ? Math.round((greenSum / splitTotal) * 100) : 0;
  const bluePct = splitTotal > 0 ? Math.round((blueSum / splitTotal) * 100) : 0;
  const greyPct = splitTotal > 0 ? Math.max(0, 100 - greenPct - bluePct) : 0;

  return {
    lines,
    totalLitres,
    totalGrams,
    isPartial: uncountedCount > 0,
    uncountedCount,
    plantCount,
    animalCount,
    buckets,
    split: {
      green: Math.round(greenSum),
      blue: Math.round(blueSum),
      grey: Math.round(greySum),
      greenPct,
      bluePct,
      greyPct,
    },
  };
}

const DRINK_KEYS = new Set(['coffee', 'tea', 'milk', 'oat milk', 'soy milk']);

export function findAllSwaps(
  bill: BillSummary,
  foodsDb: FoodsDatabase,
  rules: SwapRule[],
  filter: SwapFilter = 'all',
  lang: LanguageCode = 'en',
): SwapSuggestion[] {
  const results: SwapSuggestion[] = [];

  for (const line of bill.lines) {
    if (line.status !== 'counted' || !line.matchedKey || line.litres === null || line.isSwappedIn) {
      continue;
    }

    const matchingRules = rules.filter((r) => r.from === line.matchedKey);
    for (const rule of matchingRules) {
      const targetEntry = foodsDb[rule.to];
      if (!targetEntry || targetEntry.litresPerKg === null) continue;

      const newLitres = calculateLineLitres(line.grams, targetEntry.litresPerKg);
      if (newLitres === null) continue;

      const savedLitres = Math.round((line.litres - newLitres) * 10) / 10;
      if (savedLitres <= 0) continue;

      const isDrink = DRINK_KEYS.has(rule.from) || DRINK_KEYS.has(rule.to);
      const isVegFriendly = !targetEntry.isAnimalProduct;

      if (filter === 'drink' && !isDrink) continue;
      if (filter === 'veg' && !isVegFriendly) continue;

      results.push({
        lineId: line.id,
        fromKey: line.matchedKey,
        fromName: getLocalizedFoodName(line.matchedKey, line.matchedKey, lang),
        toKey: rule.to,
        toName: getLocalizedFoodName(rule.to, rule.to, lang),
        grams: line.grams,
        oldLitres: line.litres,
        newLitres,
        savedLitres,
        reason: rule.reason,
        isDrink,
        isVegFriendly,
      });
    }
  }

  return results.sort((a, b) => b.savedLitres - a.savedLitres);
}

export function findBestSwap(
  bill: BillSummary,
  foodsDb: FoodsDatabase,
  rules: SwapRule[],
): SwapSuggestion | null {
  return findAllSwaps(bill, foodsDb, rules, 'all')[0] ?? null;
}

export function applySwapToItems(
  items: IngredientItem[],
  swap: SwapSuggestion,
): IngredientItem[] {
  return items.map((item) => {
    if (item.id !== swap.lineId) return item;
    return {
      ...item,
      name: swap.toKey,
      isSwappedFrom: swap.fromKey,
      swappedLitres: swap.oldLitres,
    };
  });
}

export function calculateScaledTotals(
  baseLitres: number,
  multiplier: number,
  yearlyWeekly: boolean,
  wastePercent: number,
): {
  scaledLitres: number;
  wastedLitres: number;
  wastedBuckets: number;
  annualLitres: number;
} {
  const safeMult = Math.max(1, multiplier);
  const safeWaste = Math.max(0, Math.min(90, wastePercent));
  const scaledLitres = Math.round(baseLitres * safeMult * (yearlyWeekly ? 52 : 1));
  const wastedLitres = Math.round((scaledLitres * safeWaste) / 100);
  const wastedBuckets = Math.round((wastedLitres / BUCKET_LITRES) * 10) / 10;
  const annualLitres = Math.round(baseLitres * safeMult * 52);
  return { scaledLitres, wastedLitres, wastedBuckets, annualLitres };
}

export function convertEquivalent(
  litres: number,
  unit: EquivalentUnit,
): { value: number; unitLabel: string; ruleText: string } {
  if (unit === 'shower') {
    return {
      value: Math.round((litres / SHOWER_LITRES_PER_MIN) * 10) / 10,
      unitLabel: 'minutes of shower',
      ruleText: `1 min shower = ${SHOWER_LITRES_PER_MIN} L`,
    };
  }
  if (unit === 'drinking') {
    return {
      value: Math.round((litres / DRINKING_LITRES_PER_DAY) * 10) / 10,
      unitLabel: 'days of drinking water',
      ruleText: `1 day drinking = ${DRINKING_LITRES_PER_DAY} L`,
    };
  }
  return {
    value: Math.round((litres / BUCKET_LITRES) * 10) / 10,
    unitLabel: 'household buckets',
    ruleText: `1 bucket = ${BUCKET_LITRES} L`,
  };
}

export function summarizeDayRoll(entries: DayRollEntry[]): {
  totalLitres: number;
  buckets: number;
  isPartial: boolean;
  biggestMeal: DayRollEntry | null;
  topDriver: { name: string; litres: number; dishTitle: string } | null;
} {
  const totalLitres = entries.reduce((sum, entry) => sum + entry.totalLitres, 0);
  const isPartial = entries.some((entry) => entry.isPartial);
  const biggestMeal =
    entries.length > 0
      ? [...entries].sort((a, b) => b.totalLitres - a.totalLitres)[0]
      : null;

  let topDriver: { name: string; litres: number; dishTitle: string } | null = null;
  for (const entry of entries) {
    if (entry.topItemLitres > 0 && (!topDriver || entry.topItemLitres > topDriver.litres)) {
      topDriver = {
        name: entry.topItemName,
        litres: entry.topItemLitres,
        dishTitle: entry.dishTitle,
      };
    }
  }

  return {
    totalLitres: Math.round(totalLitres),
    buckets: Math.round((totalLitres / BUCKET_LITRES) * 10) / 10,
    isPartial,
    biggestMeal,
    topDriver,
  };
}

export function validateBreakdownItems(
  rawItems: unknown,
): { valid: boolean; items: Array<{ name: string; grams: number }>; error?: string } {
  if (!Array.isArray(rawItems)) {
    return { valid: false, items: [], error: 'Ingredient list must be an array.' };
  }

  const cleaned: Array<{ name: string; grams: number }> = [];
  for (const raw of rawItems) {
    if (typeof raw !== 'object' || raw === null) {
      return { valid: false, items: [], error: 'Malformed ingredient entry.' };
    }
    const candidate = raw as { name?: unknown; grams?: unknown };
    if (typeof candidate.name !== 'string') {
      return { valid: false, items: [], error: 'Ingredient name missing.' };
    }
    const trimmedName = candidate.name.trim().slice(0, 60);
    if (!trimmedName) continue;

    const grams = Number(candidate.grams);
    if (!Number.isFinite(grams) || grams < MIN_GRAMS || grams > MAX_GRAMS) {
      return {
        valid: false,
        items: [],
        error: `Ingredient weight for "${trimmedName}" must be between ${MIN_GRAMS} and ${MAX_GRAMS} grams.`,
      };
    }

    cleaned.push({ name: trimmedName.toLowerCase(), grams: Math.round(grams) });
    if (cleaned.length >= 25) break;
  }

  return { valid: true, items: cleaned };
}

export function getCashierComment(
  bill: BillSummary,
  swapApplied: SwapSuggestion | null,
  wastePercent = 0,
  scale = 1,
): string {
  if (wastePercent > 0) {
    const wasted = Math.round((bill.totalLitres * scale * wastePercent) / 100);
    return `Ouch — ${wastePercent}% left behind sends ${formatLitres(wasted)} straight to the bin.`;
  }
  if (swapApplied) {
    return `Nice trade. One small switch just kept ${formatLitres(swapApplied.savedLitres)} in the ground.`;
  }
  if (bill.lines.length === 0) {
    return 'Empty counter today! Write a dish and I will tally its plants.';
  }
  if (bill.split.bluePct >= 20) {
    return `${bill.split.bluePct}% of this bill is irrigation (blue) water. Try tearing open the stub below.`;
  }
  if (bill.isPartial) {
    return `Total is partial — ${bill.uncountedCount} item${bill.uncountedCount > 1 ? 's are' : ' is'} marked not counted so we stay honest.`;
  }
  const biggest = [...bill.lines]
    .filter((l) => l.litres !== null)
    .sort((a, b) => (b.litres ?? 0) - (a.litres ?? 0))[0];

  if (biggest && bill.totalLitres > 0) {
    const share = Math.round(((biggest.litres ?? 0) / bill.totalLitres) * 100);
    if (share >= 45) {
      return `${biggest.displayName} carries ${share}% of this bill. Tap it to open its plant passport.`;
    }
  }
  if (bill.totalLitres <= 150) {
    return 'Light bill! That meal runs under ten buckets of water.';
  }
  if (bill.animalCount > 0) {
    return 'Dairy, eggs, and meat include the water used to grow animal feed crops.';
  }
  return 'Tap any line on the receipt to meet the plant behind your plate.';
}
