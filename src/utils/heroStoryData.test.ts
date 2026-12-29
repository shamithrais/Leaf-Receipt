import test from 'node:test';
import assert from 'node:assert/strict';
import { HERO_STORY_DATA, formatHeroLitres } from './heroStoryData';

test('formatHeroLitres matches integer >= 100 and single decimal below 100', () => {
  assert.equal(formatHeroLitres(224.73), '225');
  assert.equal(formatHeroLitres(151.92), '152');
  assert.equal(formatHeroLitres(12.825), '12.8');
  assert.equal(formatHeroLitres(80.61), '80.6');
});

test('3D hero story data reads exact real breakfast preset figures from foods.json', () => {
  assert.equal(HERO_STORY_DATA.rows.length, 9);
  assert.equal(HERO_STORY_DATA.totalLitres, 844);
  assert.equal(HERO_STORY_DATA.isPartial, true);
  assert.ok(HERO_STORY_DATA.uncountedNames.some((n) => /curry/i.test(n)));
  assert.equal(HERO_STORY_DATA.captions.rice.grams, 90);
  assert.equal(HERO_STORY_DATA.captions.rice.litres, '225');
  assert.equal(HERO_STORY_DATA.captions.blackGram.grams, 30);
  assert.equal(HERO_STORY_DATA.captions.onion.grams, 45);
  assert.equal(HERO_STORY_DATA.captions.coconut.grams, 30);
});
