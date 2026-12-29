export type FoodCategory = 'crop' | 'animal' | 'processed';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta';

export type EquivalentUnit = 'buckets' | 'shower' | 'drinking';

export type SwapFilter = 'all' | 'veg' | 'drink';

export interface WaterSplitPct {
  green: number; // Rainwater (%)
  blue: number;  // Irrigation / surface & groundwater (%)
  grey: number;  // Dilution of pollution (%)
}

export interface WaterSplitLitres {
  green: number;
  blue: number;
  grey: number;
  greenPct: number;
  bluePct: number;
  greyPct: number;
}

export interface CropDetail {
  gbg: [number, number, number]; // [green%, blue%, grey%] summing to 100
  localNames: {
    hi: string;
    kn: string;
    ta: string;
  };
  region: string;
  season: string;
}

export type BotanicalLifecycle = 'Annual' | 'Perennial' | 'Biennial' | 'Animal-fed' | 'Mineral';

export interface BotanicalProfile {
  lifecycle: BotanicalLifecycle;
  plantType: string;
  vegetation: string;
  partUsed: string;
  climate: string;
  rainfall: string;
  soil: string;
  sunlight: string;
  growthCycle: string;
  origin: string;
  topGrowers: string;
  description: string;
}

export interface FoodEntry {
  aliases: string[];
  cropName: string;
  plant: string;
  family: string;
  category: FoodCategory;
  isAnimalProduct: boolean;
  processingLevel: string;
  litresPerKg: number | null;
  defaultGrams: number;
  fact: string;
  source: string;
}

export type FoodsDatabase = Record<string, FoodEntry>;

export interface IngredientItem {
  id: string;
  name: string;
  grams: number;
  isSwappedFrom?: string;
  swappedLitres?: number;
}

export interface BillLine {
  id: string;
  rawName: string;
  matchedKey: string | null;
  displayName: string;
  grams: number;
  litres: number | null;
  litresPerKg: number | null;
  status: 'counted' | 'not_counted';
  entry: FoodEntry | null;
  isSwappedIn?: boolean;
  swappedFromName?: string;
  swappedFromLitres?: number;
  split?: WaterSplitLitres;
}

export interface BillSummary {
  lines: BillLine[];
  totalLitres: number;
  totalGrams: number;
  isPartial: boolean;
  uncountedCount: number;
  plantCount: number;
  animalCount: number;
  buckets: number;
  split: WaterSplitLitres;
}

export interface SwapRule {
  from: string;
  to: string;
  reason: string;
}

export interface SwapSuggestion {
  lineId: string;
  fromKey: string;
  fromName: string;
  toKey: string;
  toName: string;
  grams: number;
  oldLitres: number;
  newLitres: number;
  savedLitres: number;
  reason: string;
  isDrink: boolean;
  isVegFriendly: boolean;
}

export interface BreakdownApiResponse {
  items: Array<{ name: string; grams: number }>;
  unclear: boolean;
  dishTitle?: string;
  error?: string;
}

export type AppScreen = 'home' | 'loading' | 'edit' | 'bill' | 'compare' | 'dayroll' | 'method';

export interface DayRollEntry {
  id: string;
  slotLabel: string; // Breakfast | Lunch | Snack | Dinner
  dishTitle: string;
  totalLitres: number;
  isPartial: boolean;
  uncountedCount: number;
  topItemName: string;
  topItemLitres: number;
  addedAt: string;
  items: IngredientItem[];
}
