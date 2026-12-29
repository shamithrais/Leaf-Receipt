import type { IngredientItem } from '../types/receipt';

export interface PresetMeal {
  id: string;
  chipLabel: string;
  query: string;
  dishTitle: string;
  items: Omit<IngredientItem, 'id'>[];
}

/**
 * Deterministic presets used for quick-try chips and Meal Battle comparisons.
 * Numbers represent realistic raw (uncooked) ingredient weights per serving.
 */
export const PRESET_MEALS: PresetMeal[] = [
  {
    id: 'dosa',
    chipLabel: 'dosa',
    query: '2 masala dosa and filter coffee',
    dishTitle: '2 masala dosa & filter coffee',
    items: [
      { name: 'rice', grams: 90 },
      { name: 'black gram', grams: 30 },
      { name: 'potato', grams: 120 },
      { name: 'onion', grams: 45 },
      { name: 'coconut', grams: 30 },
      { name: 'sunflower oil', grams: 12 },
      { name: 'coffee', grams: 7 },
      { name: 'milk', grams: 110 },
      { name: 'sugar', grams: 8 },
      { name: 'curry leaves', grams: 2 },
    ],
  },
  {
    id: 'biryani',
    chipLabel: 'biryani',
    query: 'chicken biryani',
    dishTitle: 'Chicken biryani',
    items: [
      { name: 'rice', grams: 100 },
      { name: 'chicken', grams: 150 },
      { name: 'yogurt', grams: 60 },
      { name: 'onion', grams: 60 },
      { name: 'tomato', grams: 45 },
      { name: 'butter', grams: 15 },
      { name: 'ginger', grams: 8 },
      { name: 'garlic', grams: 8 },
      { name: 'cardamom', grams: 2 },
    ],
  },
  {
    id: 'tea',
    chipLabel: 'tea',
    query: 'masala chai and toast',
    dishTitle: 'Masala chai & toast',
    items: [
      { name: 'tea', grams: 3 },
      { name: 'milk', grams: 120 },
      { name: 'sugar', grams: 10 },
      { name: 'ginger', grams: 4 },
      { name: 'bread', grams: 60 },
      { name: 'butter', grams: 10 },
    ],
  },
  {
    id: 'idli',
    chipLabel: 'idli sambar',
    query: 'idli sambar',
    dishTitle: 'Idli sambar',
    items: [
      { name: 'rice', grams: 75 },
      { name: 'black gram', grams: 25 },
      { name: 'lentils', grams: 35 },
      { name: 'tomato', grams: 50 },
      { name: 'onion', grams: 40 },
      { name: 'carrot', grams: 40 },
      { name: 'sunflower oil', grams: 8 },
      { name: 'curry leaves', grams: 2 },
    ],
  },
  {
    id: 'paneer',
    chipLabel: 'paneer tikka',
    query: 'paneer tikka with roti',
    dishTitle: 'Paneer tikka with roti',
    items: [
      { name: 'paneer', grams: 100 },
      { name: 'yogurt', grams: 50 },
      { name: 'capsicum', grams: 60 },
      { name: 'onion', grams: 50 },
      { name: 'wheat flour', grams: 90 },
      { name: 'butter', grams: 12 },
      { name: 'chili', grams: 3 },
    ],
  },
  {
    id: 'pizza',
    chipLabel: 'pizza',
    query: 'margherita pizza',
    dishTitle: 'Margherita pizza',
    items: [
      { name: 'bread', grams: 150 },
      { name: 'cheese', grams: 90 },
      { name: 'tomato', grams: 85 },
      { name: 'olive oil', grams: 10 },
      { name: 'garlic', grams: 4 },
    ],
  },
  {
    id: 'dalroti',
    chipLabel: 'dal & roti',
    query: 'dal tadka and 2 roti',
    dishTitle: 'Dal tadka & 2 roti',
    items: [
      { name: 'lentils', grams: 50 },
      { name: 'wheat flour', grams: 80 },
      { name: 'tomato', grams: 50 },
      { name: 'onion', grams: 40 },
      { name: 'butter', grams: 10 },
      { name: 'garlic', grams: 6 },
    ],
  },
  {
    id: 'apple',
    chipLabel: 'apple',
    query: '1 apple',
    dishTitle: '1 fresh apple',
    items: [
      { name: 'apple', grams: 150 },
    ],
  },
];
