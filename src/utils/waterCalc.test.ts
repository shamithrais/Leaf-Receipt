import test from 'node:test';
import assert from 'node:assert/strict';
import rawFoods from '../../data/foods.json';
import type { FoodsDatabase } from '../types/receipt';
import { CROP_DETAILS } from '../data/cropDetails';
import { BOTANICAL_PROFILES } from '../data/botanicalProfiles';
import { SWAP_RULES } from '../data/swaps';
import {
  applySwapToItems,
  calculateBill,
  calculateLineLitres,
  calculateScaledTotals,
  convertEquivalent,
  findAllSwaps,
  findBestSwap,
  getCashierComment,
  getLocalizedFoodName,
  lookupFood,
  summarizeDayRoll,
  validateBreakdownItems,
} from './waterCalc';

const foodsDb = rawFoods as FoodsDatabase;

test('calculateLineLitres matches WFN formula exactly (grams / 1000 * litresPerKg)', () => {
  assert.equal(calculateLineLitres(90, 2497), 224.7);
  assert.equal(calculateLineLitres(7, 18900), 132.3);
  assert.equal(calculateLineLitres(3, 8850), 26.6);
  assert.equal(calculateLineLitres(150, 822), 123.3);
  assert.equal(calculateLineLitres(50, null), null);
});

test('lookupFood resolves aliases and gentle misspellings', () => {
  assert.equal(lookupFood('chawal', foodsDb)?.key, 'rice');
  assert.equal(lookupFood('aloo', foodsDb)?.key, 'potato');
  assert.equal(lookupFood('panner', foodsDb)?.key, 'paneer');
  assert.equal(lookupFood('tamato', foodsDb)?.key, 'tomato');
  assert.equal(lookupFood('mystery unicorn leaf', foodsDb), null);
});

test('calculateBill marks null and unmatched items as not_counted and total as partial', () => {
  const bill = calculateBill(
    [
      { id: '1', name: 'rice', grams: 100 },
      { id: '2', name: 'curry leaves', grams: 2 },
      { id: '3', name: 'mystery spice', grams: 5 },
    ],
    foodsDb,
  );

  assert.equal(bill.isPartial, true);
  assert.equal(bill.uncountedCount, 2);
  assert.equal(bill.lines[0].status, 'counted');
  assert.equal(bill.lines[0].litres, 249.7);
  assert.equal(bill.lines[1].status, 'not_counted');
  assert.equal(bill.lines[1].litres, null);
  assert.equal(bill.lines[2].status, 'not_counted');
  assert.equal(bill.totalLitres, 250);
  assert.equal(bill.buckets, 16.7);
  assert.equal(
    bill.split.greenPct + bill.split.bluePct + bill.split.greyPct,
    100,
    'Expected water split percentages to sum to 100',
  );
});

test('every hand-written swap rule genuinely saves water on equal weights', () => {
  for (const rule of SWAP_RULES) {
    const fromEntry = foodsDb[rule.from];
    const toEntry = foodsDb[rule.to];
    assert.ok(fromEntry && fromEntry.litresPerKg !== null, `Missing from entry: ${rule.from}`);
    assert.ok(toEntry && toEntry.litresPerKg !== null, `Missing to entry: ${rule.to}`);
    assert.ok(
      toEntry.litresPerKg < fromEntry.litresPerKg,
      `Swap ${rule.from} (${fromEntry.litresPerKg}) -> ${rule.to} (${toEntry.litresPerKg}) does not save water`,
    );
  }
});

test('findBestSwap and applySwapToItems pick highest saver and track struck-through original', () => {
  const items = [
    { id: 'a', name: 'rice', grams: 80 },
    { id: 'b', name: 'coffee', grams: 7 },
    { id: 'c', name: 'tomato', grams: 60 },
  ];
  const bill = calculateBill(items, foodsDb);
  const swap = findBestSwap(bill, foodsDb, SWAP_RULES);

  assert.ok(swap, 'Expected a swap suggestion');
  // rice -> barley saves (2497 - 1423) * 0.08 = 85.9 L; coffee -> tea saves (18900 - 8850) * 0.007 = 70.4 L
  assert.equal(swap.fromKey, 'rice');
  assert.equal(swap.toKey, 'barley');
  assert.ok(swap.savedLitres > 80);

  const updated = applySwapToItems(items, swap);
  const afterBill = calculateBill(updated, foodsDb);
  assert.ok(afterBill.totalLitres < bill.totalLitres);
  assert.equal(afterBill.lines[0].isSwappedIn, true);
  assert.equal(afterBill.lines[0].swappedFromName, 'Rice');
});

test('findAllSwaps sorts by savings and respects drink and veg filters', () => {
  const items = [
    { id: 'a', name: 'rice', grams: 80 },
    { id: 'b', name: 'coffee', grams: 7 },
    { id: 'c', name: 'chicken', grams: 120 },
  ];
  const bill = calculateBill(items, foodsDb);
  const allSwaps = findAllSwaps(bill, foodsDb, SWAP_RULES, 'all');
  const drinkSwaps = findAllSwaps(bill, foodsDb, SWAP_RULES, 'drink');
  const vegSwaps = findAllSwaps(bill, foodsDb, SWAP_RULES, 'veg');

  assert.ok(allSwaps.length >= 2);
  for (let i = 1; i < allSwaps.length; i += 1) {
    assert.ok(allSwaps[i - 1].savedLitres >= allSwaps[i].savedLitres);
  }
  assert.ok(drinkSwaps.length >= 1);
  assert.ok(drinkSwaps.every((s) => s.isDrink));
  assert.ok(vegSwaps.every((s) => s.isVegFriendly));
});

test('getLocalizedFoodName returns Hindi, Kannada, and Tamil labels', () => {
  assert.equal(getLocalizedFoodName('rice', 'rice', 'en'), 'Rice');
  assert.equal(getLocalizedFoodName('rice', 'rice', 'hi'), 'Chawal');
  assert.equal(getLocalizedFoodName('rice', 'rice', 'kn'), 'Akki');
  assert.equal(getLocalizedFoodName('rice', 'rice', 'ta'), 'Arisi');
  assert.equal(getLocalizedFoodName(null, 'mystery spice', 'hi'), 'Mystery spice');
});

test('calculateScaledTotals handles multiplier, yearly (52x), and waste percentage', () => {
  const single = calculateScaledTotals(300, 1, false, 0);
  assert.equal(single.scaledLitres, 300);
  assert.equal(single.wastedLitres, 0);
  assert.equal(single.annualLitres, 15600);

  const doubledWaste = calculateScaledTotals(300, 2, false, 25);
  assert.equal(doubledWaste.scaledLitres, 600);
  assert.equal(doubledWaste.wastedLitres, 150);
  assert.equal(doubledWaste.wastedBuckets, 10);

  const yearly = calculateScaledTotals(300, 1, true, 10);
  assert.equal(yearly.scaledLitres, 15600);
  assert.equal(yearly.wastedLitres, 1560);

  const bill = calculateBill([{ id: '1', name: 'rice', grams: 100 }], foodsDb);
  const note = getCashierComment(bill, null, 25, 2);
  assert.ok(note.includes('125 L'), `Expected scaled waste note to include 125 L, got: ${note}`);
});

test('convertEquivalent converts litres to buckets, shower minutes, and drinking days', () => {
  assert.equal(convertEquivalent(150, 'buckets').value, 10);
  assert.equal(convertEquivalent(90, 'shower').value, 10);
  assert.equal(convertEquivalent(20, 'drinking').value, 10);
});

test('summarizeDayRoll combines meals and highlights top ingredient driver', () => {
  const summary = summarizeDayRoll([
    {
      id: '1',
      slotLabel: 'Breakfast',
      dishTitle: 'Masala Dosa',
      totalLitres: 260,
      isPartial: false,
      uncountedCount: 0,
      topItemName: 'Rice',
      topItemLitres: 200,
      addedAt: '8:30 am',
      items: [],
    },
    {
      id: '2',
      slotLabel: 'Lunch',
      dishTitle: 'Paneer Bowl',
      totalLitres: 640,
      isPartial: true,
      uncountedCount: 1,
      topItemName: 'Paneer',
      topItemLitres: 455,
      addedAt: '1:15 pm',
      items: [],
    },
  ]);

  assert.equal(summary.totalLitres, 900);
  assert.equal(summary.buckets, 60);
  assert.equal(summary.isPartial, true);
  assert.equal(summary.biggestMeal?.dishTitle, 'Paneer Bowl');
  assert.equal(summary.topDriver?.name, 'Paneer');
});

test('every food in foods.json has crop details with valid green/blue/grey shares', () => {
  for (const key of Object.keys(foodsDb)) {
    const detail = CROP_DETAILS[key];
    assert.ok(detail, `Missing CROP_DETAILS entry for: ${key}`);
    assert.ok(detail.localNames.hi && detail.localNames.kn && detail.localNames.ta, `Missing localNames for ${key}`);
    assert.ok(detail.region && detail.season, `Missing region/season for ${key}`);
    const sum = detail.gbg[0] + detail.gbg[1] + detail.gbg[2];
    if (foodsDb[key].litresPerKg === 0) {
      assert.ok(sum === 0 || sum === 100, `Unexpected gbg sum for zero-freshwater item ${key}: ${sum}`);
    } else {
      assert.equal(sum, 100, `Expected gbg sum 100 for ${key}, got ${sum}`);
    }
  }
});

test('every food in foods.json has complete botanical, climate, and origin profile', () => {
  for (const key of Object.keys(foodsDb)) {
    const profile = BOTANICAL_PROFILES[key];
    assert.ok(profile, `Missing BOTANICAL_PROFILES entry for: ${key}`);
    const requiredFields = [
      'lifecycle',
      'plantType',
      'vegetation',
      'partUsed',
      'climate',
      'rainfall',
      'soil',
      'sunlight',
      'growthCycle',
      'origin',
      'topGrowers',
      'description',
    ] as const;
    for (const field of requiredFields) {
      assert.ok(
        typeof profile[field] === 'string' && profile[field].trim().length > 0,
        `Missing or empty "${field}" in BOTANICAL_PROFILES for: ${key}`,
      );
    }
  }
});

test('validateBreakdownItems rejects negative, huge, and malformed weights', () => {
  assert.equal(validateBreakdownItems('not-an-array').valid, false);
  assert.equal(validateBreakdownItems([{ name: 'rice', grams: -10 }]).valid, false);
  assert.equal(validateBreakdownItems([{ name: 'rice', grams: 99999 }]).valid, false);
  assert.equal(validateBreakdownItems([{ name: 123, grams: 50 }]).valid, false);

  const ok = validateBreakdownItems([{ name: '  Rice ', grams: 60.4 }]);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.items, [{ name: 'rice', grams: 60 }]);
});
