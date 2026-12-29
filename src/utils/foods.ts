import rawFoods from '../../data/foods.json';
import type { FoodsDatabase } from '../types/receipt';

export const FOODS_DB: FoodsDatabase = rawFoods as FoodsDatabase;

export const FOOD_NAMES_LIST: string[] = Object.keys(FOODS_DB).sort((a, b) =>
  a.localeCompare(b),
);

export const COUNTED_FOOD_COUNT = Object.values(FOODS_DB).filter(
  (entry) => entry.litresPerKg !== null,
).length;

export const UNCOUNTED_FOOD_COUNT = Object.values(FOODS_DB).filter(
  (entry) => entry.litresPerKg === null,
).length;
