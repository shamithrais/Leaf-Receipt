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
      { name: 'ghee', grams: 15 },
      { name: 'ginger', grams: 8 },
      { name: 'garlic', grams: 8 },
      { name: 'mint leaves', grams: 6 },
      { name: 'garam masala', grams: 3 },
      { name: 'cardamom', grams: 2 },
      { name: 'salt', grams: 3 },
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
      { name: 'cardamom', grams: 1 },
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
      { name: 'broken rice', grams: 75 },
      { name: 'black gram', grams: 25 },
      { name: 'pigeon pea', grams: 35 },
      { name: 'drumstick', grams: 45 },
      { name: 'tomato', grams: 40 },
      { name: 'shallot', grams: 35 },
      { name: 'sambar powder', grams: 5 },
      { name: 'sunflower oil', grams: 8 },
      { name: 'mustard seed', grams: 2 },
      { name: 'curry leaves', grams: 2 },
      { name: 'salt', grams: 3 },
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
      { name: 'ghee', grams: 12 },
      { name: 'turmeric', grams: 2 },
      { name: 'dried chili', grams: 2 },
      { name: 'salt', grams: 3 },
    ],
  },
  {
    id: 'pizza',
    chipLabel: 'pizza',
    query: 'margherita pizza',
    dishTitle: 'Margherita pizza',
    items: [
      { name: 'maida', grams: 110 },
      { name: 'cheese', grams: 90 },
      { name: 'tomato', grams: 85 },
      { name: 'olive oil', grams: 10 },
      { name: 'garlic', grams: 4 },
      { name: 'salt', grams: 2 },
    ],
  },
  {
    id: 'dalroti',
    chipLabel: 'dal & roti',
    query: 'dal tadka and 2 roti',
    dishTitle: 'Dal tadka & 2 roti',
    items: [
      { name: 'pigeon pea', grams: 50 },
      { name: 'wheat flour', grams: 80 },
      { name: 'tomato', grams: 50 },
      { name: 'onion', grams: 40 },
      { name: 'ghee', grams: 10 },
      { name: 'cumin seed', grams: 3 },
      { name: 'turmeric', grams: 2 },
      { name: 'garlic', grams: 6 },
      { name: 'coriander leaves', grams: 5 },
      { name: 'salt', grams: 3 },
    ],
  },
  {
    id: 'ravaidli',
    chipLabel: 'rava idli',
    query: 'rava idli',
    dishTitle: 'Rava idli',
    items: [
      { name: 'rava', grams: 90 },
      { name: 'yogurt', grams: 80 },
      { name: 'carrot', grams: 25 },
      { name: 'chana dal', grams: 6 },
      { name: 'cashew', grams: 8 },
      { name: 'ghee', grams: 8 },
      { name: 'mustard seed', grams: 2 },
      { name: 'curry leaves', grams: 2 },
      { name: 'coriander leaves', grams: 5 },
      { name: 'salt', grams: 2 },
    ],
  },
  {
    id: 'upma',
    chipLabel: 'upma',
    query: 'upma',
    dishTitle: 'Rava upma',
    items: [
      { name: 'rava', grams: 85 },
      { name: 'onion', grams: 40 },
      { name: 'green peas', grams: 25 },
      { name: 'carrot', grams: 25 },
      { name: 'ghee', grams: 8 },
      { name: 'chana dal', grams: 5 },
      { name: 'mustard seed', grams: 2 },
      { name: 'ginger', grams: 4 },
      { name: 'curry leaves', grams: 2 },
      { name: 'salt', grams: 2 },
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
