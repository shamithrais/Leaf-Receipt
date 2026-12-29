import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { COUNTED_FOOD_COUNT, FOODS_DB, FOOD_NAMES_LIST, UNCOUNTED_FOOD_COUNT } from '../utils/foods';
import { BUCKET_LITRES, capitalize } from '../utils/waterCalc';

interface MethodPageProps {
  onBack: () => void;
  reducedMotion: boolean;
}

export function MethodPage({ onBack, reducedMotion }: MethodPageProps) {
  const uncountedKeys = FOOD_NAMES_LIST.filter((k) => FOODS_DB[k].litresPerKg === null);

  return (
    <motion.section
      aria-label="How we calculate"
      initial={reducedMotion ? false : { opacity: 0, rotateY: -12, y: 12 }}
      animate={{ opacity: 1, rotateY: 0, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[740px] mx-auto bill-paper pad-stack bill-margin-rule px-6 sm:px-10 pt-8 pb-10 ruled-lines"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[var(--print)] pb-4">
        <div>
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[var(--print)]">
            Back of the bill · Sources &amp; limits
          </p>
          <h2 className="font-display text-[34px] sm:text-[40px] leading-tight text-[var(--print)] mt-0.5">
            How we calculate
          </h2>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="ticket-btn ticket-btn-secondary inline-flex items-center gap-2 px-5 text-sm font-semibold cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to bill
        </button>
      </div>

      {/* Formula */}
      <div className="mt-6">
        <h3 className="font-display text-[24px] text-[var(--print)]">1. The formula</h3>
        <div className="mt-2 border-2 border-dashed border-[var(--print)] bg-[#FBF1EE] px-5 py-4">
          <p className="font-hand text-[24px] sm:text-[26px] text-[var(--ink)] tabular-nums">
            litres = (grams ÷ 1,000) × litresPerKg
          </p>
          <p className="text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed">
            In the published reports, <strong>1 cubic metre per tonne (m³/ton)</strong> equals{' '}
            <strong>1 litre per kilogram (L/kg)</strong>. We weigh raw (uncooked) ingredients before
            soaking or boiling so figures match the crop reports.
          </p>
        </div>
        <p className="mt-3 text-sm text-[var(--ink)] leading-relaxed">
          Example check: 90 g of milled white rice uses{' '}
          <span className="tabular-nums font-semibold">(90 ÷ 1,000) × 2,497 = 224.7 L</span>.
          One standard household bucket equals <strong>{BUCKET_LITRES} litres</strong>, so that rice
          alone equals 15.0 buckets.
        </p>
      </div>

      {/* Three types of water */}
      <div className="mt-8 pt-4 border-t border-[var(--print)]/30">
        <h3 className="font-display text-[24px] text-[var(--print)]">2. What is inside the number</h3>
        <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
          Every figure adds together three kinds of water tracked by the Water Footprint Network:
        </p>
        <dl className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="border-t-2 border-[var(--print)] pt-2">
            <dt className="font-semibold text-[var(--print)]">Green water (rain)</dt>
            <dd className="text-[var(--ink)] mt-1 leading-relaxed">
              Rainwater held in the soil and soaked up directly by crop roots. For many dryland grains
              like millet, this is the largest share.
            </dd>
          </div>
          <div className="border-t-2 border-[var(--ink)] pt-2">
            <dt className="font-semibold text-[var(--ink)]">Blue water (irrigation)</dt>
            <dd className="text-[var(--ink)] mt-1 leading-relaxed">
              Surface water from rivers, canals, and groundwater pumped to irrigate fields or water livestock.
            </dd>
          </div>
          <div className="border-t-2 border-[var(--stamp)] pt-2">
            <dt className="font-semibold text-[var(--stamp)]">Grey water (dilution)</dt>
            <dd className="text-[var(--ink)] mt-1 leading-relaxed">
              Estimated fresh water needed to dilute fertilizers and agricultural runoff back to safe standards.
            </dd>
          </div>
        </dl>
      </div>

      {/* AI vs Data */}
      <div className="mt-8 pt-4 border-t border-[var(--print)]/30">
        <h3 className="font-display text-[24px] text-[var(--print)]">3. Role of AI vs published data</h3>
        <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
          The AI only breaks your typed dish into guessed raw ingredients and gram weights — which you
          can edit freely before printing. The AI <strong>never estimates water use</strong>. Every
          litre on the receipt comes directly from our fixed local ledger ({COUNTED_FOOD_COUNT} counted
          items and {UNCOUNTED_FOOD_COUNT} transparently uncounted items).
        </p>
      </div>

      {/* Animal products & processing */}
      <div className="mt-8 pt-4 border-t border-[var(--print)]/30">
        <h3 className="font-display text-[24px] text-[var(--print)]">4. Honest assumptions &amp; limits</h3>
        <ul className="mt-2 space-y-2 text-sm text-[var(--ink)] leading-relaxed list-disc pl-5">
          <li>
            <strong>Global averages:</strong> figures are worldwide production averages, not specific to
            one farm, state, or season.
          </li>
          <li>
            <strong>Processing levels matter:</strong> milled white rice (2,497 L/kg) and husked brown
            rice (2,172 L/kg) carry different entries because milling removes husk and bran.
          </li>
          <li>
            <strong>Animal products are labeled clearly:</strong> dairy, eggs, and meat include the
            water used to grow the pasture, hay, soy, and maize fed to the animals.
          </li>
          <li>
            <strong>Portion guesses:</strong> restaurant recipes and oil amounts vary wildly. Always
            tweak the grams to match your plate.
          </li>
          <li>
            <strong>About swaps:</strong> swaps compare <em>equal weights</em> strictly using our
            data and appear only when water actually drops. We never claim a swap is healthier.
          </li>
          <li>
            <strong>Rainwater nuance:</strong> crops like millet (4,478 L/kg global average) grow
            mostly on natural rainfall in dry soils, so a high total does not always mean heavy
            groundwater pumping.
          </li>
          <li>
            <strong>Green / Blue / Grey splits:</strong> the three-colour breakdown bar uses
            approximate global percentage shares from the same WFN reports to show whether a meal
            leans on rainfall, irrigation, or fertilizer dilution.
          </li>
          <li>
            <strong>Everyday equivalents:</strong> the torn-off stub converts litres using simple
            fixed benchmarks — 1 bucket = {BUCKET_LITRES} L, 1 minute of shower = 9 L, and 1 day of
            drinking water = 2 L.
          </li>
          <li>
            <strong>Today&apos;s Bill Roll privacy:</strong> saved meals stay strictly in this
            browser&apos;s local storage with no account or server copy.
          </li>
        </ul>
      </div>

      {/* What is NOT counted */}
      <div className="mt-8 pt-4 border-t border-[var(--stamp)]/45">
        <h3 className="font-display text-[24px] text-[var(--stamp)]">5. What is not counted</h3>
        <p className="mt-2 text-sm text-[var(--ink)] leading-relaxed">
          Cooking water (boiling rice, washing vegetables), kitchen gas/electricity, packaging, and
          transport are outside these crop tables. Ingredients without a verified Water Footprint
          Network value stay visible on a dotted line as <strong>&ldquo;Not counted&rdquo;</strong>,
          and the receipt total is marked <strong>partial</strong>:
        </p>
        <p className="mt-2 font-hand text-[19px] text-[var(--stamp)]">
          Currently marked not counted in our ledger:{' '}
          {uncountedKeys.map(capitalize).join(', ')}, plus any custom ingredient you type that does not
          match our list.
        </p>
      </div>

      {/* Citations */}
      <div className="mt-8 pt-4 border-t-2 border-[var(--print)] text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
        <p className="font-semibold text-[var(--print)] mb-1">Primary data sources</p>
        <p>
          1. Mekonnen, M. M. &amp; Hoekstra, A. Y. (2011).{' '}
          <em>The green, blue and grey water footprint of crops and derived crop products.</em>{' '}
          Hydrology and Earth System Sciences, 15, 1577–1600 (WFN Report Series No. 47).
        </p>
        <p className="mt-1.5">
          2. Mekonnen, M. M. &amp; Hoekstra, A. Y. (2010).{' '}
          <em>The green, blue and grey water footprint of farm animals and animal products.</em>{' '}
          UNESCO-IHE Value of Water Research Report Series No. 48.
        </p>
        <p className="mt-1.5">
          3. Gephart, J. A. et al. (2021).{' '}
          <em>Environmental performance of blue foods.</em> Nature, 597, 360–365 (farm-gate
          freshwater use for farmed carp, catfish, tilapia, shrimp, and salmon via Our World in Data).
        </p>
        <p className="mt-1.5">
          4. Zoutman / Ekopak peer-reviewed industry LCA:{' '}
          <em>~11.3 m³/t (11 L/kg)</em> freshwater for vacuum-evaporated mined table salt vs.{' '}
          <em>~0.18 m³/t (0.2 L/kg)</em> for solar-evaporated sea salt.
        </p>
        <p className="mt-2">
          Explicit group &amp; proxy notes: cardamom, nutmeg, mace, and black cardamom share WFN FAO 702
          (34,319 L/kg); coriander seed, cumin, caraway, fennel, anise, star anise, and juniper share
          FAO 711 (8,280 L/kg); guava and mangosteen share the FAO mango/guava group (1,800 L/kg);
          regional Indian vegetables absent as individual rows use the official WFN 2011 global
          vegetables benchmark (~300 L/kg) and regional fruits use the global fruits benchmark
          (~960 L/kg); turmeric uses ginger (1,657 L/kg) as a <em>Zingiberaceae</em> rhizome proxy;
          ghee uses butter (5,553 L/kg) and paneer uses cheese (5,060 L/kg); milk drinks, coconut milk,
          khoa, buttermilk, and masala blends use explicit ingredient ratios noted in their Plant
          Passport. Wild marine capture fish, bivalves, and farmed seaweeds show 0 L/kg direct
          freshwater.
        </p>
      </div>
    </motion.section>
  );
}
