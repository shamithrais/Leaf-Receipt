import type { SwapRule } from '../types/receipt';

/**
 * Hand-written, sensible, equal-weight meal swaps.
 * Runtime code always verifies the saving from data/foods.json
 * and only displays a swap when newLitres < oldLitres.
 * Swaps never make health claims.
 */
export const SWAP_RULES: SwapRule[] = [
  {
    from: 'beef',
    to: 'chicken',
    reason: 'Swapping beef for an equal weight of chicken keeps the dish hearty with far less water spent on cattle feed.',
  },
  {
    from: 'mutton',
    to: 'chicken',
    reason: 'Poultry uses under half the feed water of sheep or goat meat for the same weight.',
  },
  {
    from: 'pork',
    to: 'chickpeas',
    reason: 'Chickpeas swap cleanly into stews and curries at equal weight for a lower water total.',
  },
  {
    from: 'chicken',
    to: 'tofu',
    reason: 'Pressed soy curd absorbs the same masala or marinade while cutting the meat water count sharply.',
  },
  {
    from: 'paneer',
    to: 'tofu',
    reason: 'Firm tofu holds its cube shape in palak and tikka gravies with roughly half the water footprint of dairy paneer.',
  },
  {
    from: 'cheese',
    to: 'tofu',
    reason: 'Crumbled or cubed tofu replaces part of the cheese weight with much less dairy-feed water.',
  },
  {
    from: 'butter',
    to: 'mustard oil',
    reason: 'Cooking oil replaces butter weight-for-weight in the tadka without concentrated dairy fat.',
  },
  {
    from: 'olive oil',
    to: 'mustard oil',
    reason: 'Rapeseed or mustard oil needs under a third the water of pressed olive oil per equal gram.',
  },
  {
    from: 'sunflower oil',
    to: 'mustard oil',
    reason: 'Using mustard or rapeseed oil instead of sunflower oil cuts oilseed water use by about 37%.',
  },
  {
    from: 'groundnut oil',
    to: 'coconut oil',
    reason: 'Equal weight of coconut oil carries a lower global water average than groundnut oil.',
  },
  {
    from: 'coffee',
    to: 'tea',
    reason: 'Swapping roasted coffee for dry tea leaves cuts the drink crop water dramatically.',
  },
  {
    from: 'milk',
    to: 'oat milk',
    reason: 'Oat drink pours into coffee, tea, or oats using roughly one-fifth the water of cow’s milk.',
  },
  {
    from: 'lentils',
    to: 'chickpeas',
    reason: 'Chickpeas fit the same dal or curry bowl at equal weight with a lower global water average than lentils.',
  },
  {
    from: 'black gram',
    to: 'chickpeas',
    reason: 'Gram flour or split chickpeas swap easily into batters and gravies for less water per kg.',
  },
  {
    from: 'rice',
    to: 'barley',
    reason: 'Barley cooks into a tender grain bowl alongside dal or curry while using over 1,000 L less per kg than milled white rice.',
  },
  {
    from: 'brown rice',
    to: 'maize',
    reason: 'Maize uses a C4 leaf system that needs less water per kg than husked rice.',
  },
  {
    from: 'wheat flour',
    to: 'maize',
    reason: 'Makka flour rotates naturally into flatbreads and porridges with about one-third less water per kg.',
  },
  {
    from: 'pasta',
    to: 'potato',
    reason: 'Fresh potatoes fill the plate with far less water per gram than dry durum pasta.',
  },
  {
    from: 'almond',
    to: 'peanut',
    reason: 'Roasted peanuts give the same crunch in chutneys and snacks with a quarter of the water of almonds.',
  },
  {
    from: 'cashew',
    to: 'peanut',
    reason: 'Peanuts thicken rich gravies just like cashews at a fraction of the water footprint.',
  },
  {
    from: 'mango',
    to: 'banana',
    reason: 'A banana offers sweet ripe fruit for under half the water of an equal weight of mango.',
  },
  {
    from: 'chocolate',
    to: 'banana',
    reason: 'Swapping chocolate for ripe banana in a snack or bowl avoids the high footprint of cacao.',
  },
  {
    from: 'pistachio',
    to: 'peanut',
    reason: 'Peanuts need less than a quarter the water of pistachios — and far less groundwater irrigation.',
  },
  {
    from: 'walnut',
    to: 'peanut',
    reason: 'Swapping walnuts for roasted peanuts saves roughly 6,500 L per kg at equal weight.',
  },
  {
    from: 'hazelnut',
    to: 'peanut',
    reason: 'Peanuts offer crunch for under a third the water footprint of shelled hazelnuts.',
  },
  {
    from: 'sesame oil',
    to: 'coconut oil',
    reason: 'Coconut oil carries less than a quarter the global water footprint of pressed sesame oil.',
  },
  {
    from: 'linseed oil',
    to: 'mustard oil',
    reason: 'Mustard oil takes under half the water of refined linseed oil per equal gram.',
  },
  {
    from: 'pigeon pea',
    to: 'chickpeas',
    reason: 'Chickpeas swap cleanly into curries and dals with a lower global water average than toor dal.',
  },
  {
    from: 'cowpea',
    to: 'chickpeas',
    reason: 'Chickpeas need roughly 40% less water per kg globally than cowpeas (lobia).',
  },
  {
    from: 'mung bean',
    to: 'chickpeas',
    reason: 'Equal weights of chickpeas carry a slightly lower global average than mung beans.',
  },
  {
    from: 'kidney beans',
    to: 'chickpeas',
    reason: 'Swapping rajma for chickpeas trims roughly 875 L per kg of dry pulse.',
  },
  {
    from: 'quinoa',
    to: 'sorghum',
    reason: 'Dryland jowar (sorghum) gives a hearty whole grain for about a third less water than quinoa.',
  },
  {
    from: 'avocado',
    to: 'banana',
    reason: 'Ripe banana blends into bowls or toast spreads with less than half the water of avocado.',
  },
  {
    from: 'fig',
    to: 'banana',
    reason: 'Banana replaces fresh figs at under a quarter the water per equal gram.',
  },
  {
    from: 'dates',
    to: 'banana',
    reason: 'Fresh banana sweetens oats or smoothies without desert groundwater irrigation.',
  },
  {
    from: 'raisins',
    to: 'grapes',
    reason: 'Fresh grapes hold their natural juice, taking a quarter the water of dried raisins per kg.',
  },
  {
    from: 'sheep meat',
    to: 'chicken',
    reason: 'Chicken takes less than half the feed water of lamb or sheep meat per equal weight.',
  },
  {
    from: 'goat meat',
    to: 'chicken',
    reason: 'Poultry carries a lower global water average than goat meat at equal weight.',
  },
  {
    from: 'ghee',
    to: 'mustard oil',
    reason: 'Mustard oil replaces ghee gram-for-gram in tempering without concentrated dairy fat.',
  },
  {
    from: 'carp',
    to: 'tilapia',
    reason: 'Farmed tilapia uses roughly a third of the freshwater per edible kg of farmed carp.',
  },
  {
    from: 'catfish',
    to: 'tilapia',
    reason: 'Tilapia trims pond freshwater use noticeably compared to farmed catfish.',
  },
  {
    from: 'orange juice',
    to: 'orange',
    reason: 'Eating a whole orange instead of pressed juice keeps the pulp and saves over 40% water per kg.',
  },
  {
    from: 'apple juice',
    to: 'apple',
    reason: 'Whole apples carry roughly 25% less water per kg than pressed apple juice.',
  },
  {
    from: 'salt',
    to: 'sea salt',
    reason: 'Solar-evaporated sea salt uses sun and seawater rather than vacuum-mining freshwater.',
  },
];
