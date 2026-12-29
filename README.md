<div align="center">

<img src="docs/readme/hero-banner.svg" alt="Leaf Receipt animated banner — Every meal has a bill you never see" width="100%" />

<br />

<p>
  <img src="docs/readme/screenshots/logo.png" alt="Leaf Receipt logo" width="44" height="44" align="absmiddle" />
  &nbsp;&nbsp;
  <strong>An interactive 3D food-to-water-footprint story &amp; kirana bill generator.</strong>
</p>

<p>
  <img src="https://img.shields.io/badge/React-19-1F5C46?style=flat-square&logo=react&logoColor=F6DCD6" alt="React 19" />
  <img src="https://img.shields.io/badge/Three.js-r188-27348B?style=flat-square&logo=threedotjs&logoColor=FBF1EE" alt="Three.js r188" />
  <img src="https://img.shields.io/badge/TypeScript-7.0-3A7D44?style=flat-square&logo=typescript&logoColor=FBF1EE" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-2B59A2?style=flat-square&logo=tailwindcss&logoColor=FBF1EE" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Foods_Indexed-287_(275_Counted)-B3263A?style=flat-square" alt="287 Foods Indexed" />
  <img src="https://img.shields.io/badge/Languages-EN_|_HI_|_KN_|_TA-634024?style=flat-square" alt="4 Languages" />
</p>

<p>
  <a href="#visual-showcase"><strong>Showcase</strong></a> &nbsp;·&nbsp;
  <a href="#how-it-works"><strong>How It Works</strong></a> &nbsp;·&nbsp;
  <a href="#water-footprint-chart"><strong>Real Meal Data</strong></a> &nbsp;·&nbsp;
  <a href="#features"><strong>Features</strong></a> &nbsp;·&nbsp;
  <a href="#quick-start"><strong>Quick Start</strong></a> &nbsp;·&nbsp;
  <a href="#deploy-to-vercel"><strong>Vercel Deploy</strong></a> &nbsp;·&nbsp;
  <a href="#data-sources--credits"><strong>Data Credits</strong></a>
</p>

</div>

---

## Why Leaf Receipt?

Every plate of food carries an invisible bill paid in rain, groundwater, and clean-up water long before it reaches your kitchen. **Leaf Receipt** turns that invisible number into a tactile **pink kirana bill-book** — opening with a scrollable 3D WebGL journey from a banana-leaf breakfast, straight down into the paddy, black gram, and coconut fields that grew it, and ending in a crisp, tear-off water receipt backed by peer-reviewed **Water Footprint Network** tables.

<div align="center">

| Everyday Water Equivalent | Unit Conversion |
| :---: | :---: |
| **1 Bucket** | `15 L` |
| **1 Minute of Shower** | `9 L` |
| **1 Day of Drinking Water** | `2 L` |

</div>

---

## Visual Showcase

### 1. The 3D Plate-to-Field-to-Bill Story

A real-time Three.js scene styled with warm walnut planks, glossy emerald banana leaves, and brushed gunmetal steel — tuned for crisp contrast on both desktop and mobile viewports, with **Play the story** and **Skip to the bill** controls always within reach.

<table>
  <tr>
    <td width="72%" align="center" valign="top">
      <img src="docs/readme/screenshots/hero-3d-desktop.png" alt="Leaf Receipt 3D banana leaf hero on desktop" width="100%" />
      <br /><sub><b>Desktop Hero</b> — Warm walnut table, procedural banana leaf, dosa, chutney bowl &amp; steel tumbler</sub>
    </td>
    <td width="28%" align="center" valign="top">
      <img src="docs/readme/screenshots/hero-3d-mobile.png" alt="Leaf Receipt 3D hero on mobile viewport" width="100%" />
      <br /><sub><b>Mobile (390×844)</b> — Single-line header &amp; responsive crop</sub>
    </td>
  </tr>
</table>

<br />

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="docs/readme/screenshots/field-rice.png" alt="3D Rice paddy field chapter" width="100%" />
      <br /><sub><b>Rice Paddy</b><br />Golden-hour field chapter</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="docs/readme/screenshots/field-blackgram.png" alt="3D Black gram crop field chapter" width="100%" />
      <br /><sub><b>Black Gram (Urad)</b><br />Legume field chapter</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="docs/readme/screenshots/field-coconut.png" alt="3D Coconut grove chapter" width="100%" />
      <br /><sub><b>Coconut Grove</b><br />Coastal tree chapter</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="docs/readme/screenshots/hero-bill-finale.png" alt="Particle-swarm pink finale receipt" width="100%" />
      <br /><sub><b>Bill Finale</b><br />Logo-stamped pink receipt</sub>
    </td>
  </tr>
</table>

---

### 2. Minimal Logo Reveal &amp; Live Plant Field Notes

The startup loader waits on real milestones (logo decode, font readiness, and the first rendered WebGL frame) while revealing the Leaf Receipt mark on a serrated pink tear-off slip. When you enter a custom dish, the waiting screen teaches you how the breakdown pipeline works and lets you browse rotating **Plant Field Notes**.

<table>
  <tr>
    <td width="30%" align="center" valign="top">
      <img src="docs/readme/screenshots/loader-reveal.png" alt="Leaf Receipt minimalist logo reveal loader" width="100%" />
      <br /><sub><b>Startup Logo Loader</b> — Real milestone ink progress bar &amp; tear-off exit</sub>
    </td>
    <td width="46%" align="center" valign="top">
      <img src="docs/readme/screenshots/loading-explainer-desktop.png" alt="Desktop custom meal breakdown explainer with Plant Field Notes" width="100%" />
      <br /><sub><b>Custom Bill Explainer (Desktop)</b> — 3-step live tracker &amp; clickable Plant Field Note</sub>
    </td>
    <td width="24%" align="center" valign="top">
      <img src="docs/readme/screenshots/loading-explainer-mobile.png" alt="Mobile custom meal breakdown explainer" width="100%" />
      <br /><sub><b>Mobile Waiting View</b> — Clean stacked layout</sub>
    </td>
  </tr>
</table>

---

### 3. Receipts, Botanical Plant Passports, Meal Battle &amp; Day Roll

Click any ingredient to open its full **Plant Passport** (taxonomy, vegetation, climate, growing regions, and water breakdown), compare meals side-by-side in **Meal Battle**, print a real kirana slip, or track your daily running total in **Day Roll**.

<table>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/readme/screenshots/printed-receipt.png" alt="Printed pink kirana water footprint receipt" width="100%" />
      <br /><sub><b>Printed Kirana Receipt</b> — Logo header, Green/Blue/Grey split, swaps &amp; EN | HI | KN | TA</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/readme/screenshots/plant-passport.png" alt="Botanical Plant Passport modal" width="100%" />
      <br /><sub><b>Botanical Plant Passport</b> — Species, climate, soil, growing zones &amp; water story</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top">
      <img src="docs/readme/screenshots/meal-compare.png" alt="Meal Battle side-by-side comparison" width="100%" />
      <br /><sub><b>Meal Battle Compare</b> — Side-by-side water footprint showdown &amp; savings</sub>
    </td>
    <td width="50%" align="center" valign="top">
      <img src="docs/readme/screenshots/day-roll.png" alt="Today's Day Roll water ledger" width="100%" />
      <br /><sub><b>Day Roll Ledger</b> — Local-only running bill of everything you ate today</sub>
    </td>
  </tr>
</table>

---

## How It Works

Instead of asking a language model to guess water numbers, Leaf Receipt **splits responsibility cleanly**: the model only breaks a custom meal into raw ingredient names and approximate grams, while every litre is computed deterministically from verified **Water Footprint Network** tables. Presets resolve instantaneously without an API call.

<div align="center">
  <img src="docs/readme/pipeline.svg" alt="Animated 4-stage pipeline from Meal Input to Fast Breakdown to Crop Match to Leaf Receipt" width="100%" />
</div>

- **Fast server-side breakdown (`/api/breakdown`)** uses `gemini-3.5-flash-lite` with `thinking_level: 'minimal'`, a compact JSON-only prompt, in-memory LRU caching, and per-IP rate limiting.
- **Honest accounting:** out of **287** indexed foods in `data/foods.json`, **275** have verified litres/kg footprints (with sub-`0.1 L` precision so trace items like salt display `0.03 L` or `< 0.01 L`) and **12** herbs/resins/items lacking reliable global averages are transparently marked `"not counted"` rather than guessed.
- **Zero exposed keys:** `GEMINI_API_KEY` stays strictly server-side in Express (`server.ts`) or Vercel Serverless Functions (`api/breakdown.ts`).

---

## Water Footprint Chart

Every bar below is computed directly from `data/foods.json`, `src/data/cropDetails.ts`, and `src/data/sampleMeals.ts` — split into **Green** (rainwater stored in soil), **Blue** (irrigation surface/groundwater), and **Grey** (freshwater needed to dilute pollutants).

<div align="center">
  <img src="docs/readme/water-split.svg" alt="Animated Green, Blue, and Grey water footprint chart for all 8 preset meals" width="100%" />
</div>

<details>
<summary><strong>View exact preset meal breakdown table (10 dishes)</strong></summary>

<br />

| Preset Meal | Total Water | Buckets (`15 L`) | Green (Rain) | Blue (Irrigation) | Grey (Clean-up) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Chicken biryani | **1,204 L** | 80 | 79% | 11% | 10% |
| 2 masala dosa &amp; filter coffee\* | **844 L** | 56 | 81% | 11% | 8% |
| Paneer tikka with roti | **844 L** | 56 | 80% | 11% | 9% |
| Margherita pizza | **827 L** | 55 | 79% | 13% | 8% |
| Idli sambar\* | **636 L** | 42 | 78% | 11% | 11% |
| Dal tadka &amp; 2 roti | **533 L** | 36 | 79% | 9% | 12% |
| Rava idli\* | **449 L** | 30 | 78% | 13% | 9% |
| Masala chai &amp; toast | **356 L** | 24 | 80% | 12% | 8% |
| Rava upma\* | **269 L** | 18 | 73% | 15% | 12% |
| 1 fresh apple | **123 L** | 8 | 68% | 16% | 16% |

<sub>\*Partial total — includes curry leaves, which remain honestly marked <em>not counted</em>.</sub>

</details>

---

## Features

<table>
  <tr>
    <td width="50%" valign="top">

- **Scrollable 3D Hero Story** — Continuous Three.js camera from banana leaf to crop fields to a particle-swarm pink receipt, with `Play the story` &amp; `Skip to the bill`.
- **Custom Dish Breakdown** — Type any meal and watch raw ingredients resolve via `/api/breakdown`, with client + server caching and instant shortcuts for built-in presets.
- **Interactive Kirana Receipt** — Toggle portion multipliers (`×1`, `×2`, `×4`, `Yearly 52×`), simulate food waste with `Left on plate`, and inspect Green/Blue/Grey splits.
- **Tear-Off Carbon Stub** — Tactile perforation interaction, rubber-stamp accents, and print-ready `@media print` styling.
- **One-Tap Ingredient Swaps** — 44 verified equal-weight swaps let you replace high-water staples with lower-footprint alternatives and watch totals update live.

    </td>
    <td width="50%" valign="top">

- **4 Languages** — Instant switching across English (`EN`), Hindi (`HI`), Kannada (`KN`), and Tamil (`TA`).
- **Botanical Plant Passports** — Rich plant cards for all 287 foods covering taxonomy, vegetation type, ideal climate, soil, harvest season, and regional growth.
- **Meal Battle Mode** — Pit two meals head-to-head to visualize total litres, bucket counts, and composition differences.
- **Today's Day Roll** — Persistent local-only daily receipt roll stored in `localStorage` (no account or database required).
- **Accessible Motion &amp; Export** — Respects `prefers-reduced-motion`, adapts tightly for mobile screens, and exports clean PNG receipts via `html2canvas-pro`.

    </td>
  </tr>
</table>

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 7, Vite 8, Tailwind CSS v4 |
| **3D &amp; Motion** | Three.js `r188`, Motion `15` |
| **Export &amp; Icons** | `html2canvas-pro`, `lucide-react` |
| **Backend &amp; Serverless** | Express 4 (`server.ts`), Vercel Functions (`api/breakdown.ts`) |
| **AI Breakdown** | `@google/genai` (`gemini-3.5-flash-lite`, server-side only) |
| **Testing** | Node built-in test runner via `tsx --test` |

---

## Project Structure

```text
.
├── api/
│   └── breakdown.ts               # Self-contained Vercel serverless endpoint (287 synced foods)
├── data/
│   └── foods.json                 # 287 foods (275 counted footprints, 12 uncounted)
├── docs/readme/                   # Animated SVGs & verified README screenshots
├── public/assets/aistudio/        # Transparent Leaf Receipt brand logo & media assets
├── src/
│   ├── components/
│   │   ├── AppLoader.tsx          # Minimal logo reveal loader tied to real milestones
│   │   ├── StoryHero.tsx          # Three.js story host & pink finale bill
│   │   ├── PrintedReceipt.tsx     # Kirana bill view, tear stub, swaps & languages
│   │   ├── PlantPassportModal.tsx # Botanical Plant Passport modal
│   │   ├── LoadingScribble.tsx    # 3-step explainer + rotating Plant Field Notes
│   │   ├── MealBattleView.tsx     # Side-by-side meal comparison view
│   │   ├── DayRollView.tsx        # Local daily running bill ledger
│   │   ├── IngredientEditor.tsx   # Live gram editing & custom ingredient tweaks
│   │   ├── HeroBillPad.tsx        # Quick-entry meal pad & preset chips
│   │   ├── WaterSplitBar.tsx      # Green / Blue / Grey stacked bar
│   │   ├── MethodPage.tsx         # Transparent calculation methodology view
│   │   ├── PlantCashier.tsx       # Illustrated cashier character
│   │   └── HandIcons.tsx          # Custom hand-drawn icon set
│   ├── data/
│   │   ├── botanicalProfiles.ts   # Taxonomy, vegetation & growing info
│   │   ├── cropDetails.ts         # Regional crop notes & water profiles
│   │   ├── sampleMeals.ts         # 10 built-in preset meals
│   │   └── swaps.ts               # 44 verified equal-weight swap rules
│   ├── utils/
│   │   ├── leafReceiptScene.ts    # Three.js r188 scene, lighting & camera choreography
│   │   ├── breakdownService.ts    # Shared Gemini Flash-Lite service + LRU cache + rate limit
│   │   ├── waterCalc.ts           # Deterministic Green/Blue/Grey calculator
│   │   ├── heroStoryData.ts       # Story meal totals & field captions
│   │   ├── foods.ts               # Food lookup helpers
│   │   ├── dayRoll.ts             # localStorage roll persistence
│   │   ├── waterCalc.test.ts      # Water calculation unit tests
│   │   └── heroStoryData.test.ts  # Hero story data consistency tests
│   └── App.tsx                    # App shell, navigation, caching & preset shortcut
├── server.ts                      # Express dev/prod server mounting Vite middleware
├── vercel.json                    # SPA rewrite routing non-/api paths to index.html
├── .env.example                   # Environment variable template (no secrets)
└── package.json
```

---

## Quick Start

### 1. Clone &amp; install

```bash
git clone <your-repo-url>
cd leaf-receipt
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and add your Gemini API key (used **only** on the server to break custom dish names into raw grams):

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

> **Security note:** Never commit `.env` or hardcode API keys in client code. Preset meals work completely offline without a key.

### 3. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`. The Express server mounts Vite middleware in dev and serves `/api/breakdown` directly.

### 4. Run unit tests &amp; type-check

```bash
npx tsx --test src/utils/heroStoryData.test.ts src/utils/waterCalc.test.ts
npm run lint
npm run build
```

---

## Deploy to Vercel

This repo is pre-configured for zero-friction Vercel deployment:

1. Push the repository to GitHub and import it into **Vercel**.
2. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` (keep it as a server-side secret — no `VITE_` prefix).
3. Vercel automatically detects `vercel.json`, which routes non-`/api/*` requests to `index.html`. `api/breakdown.ts` is fully self-contained with all **287** ingredient names synced inline and requires no local JSON bundling.
4. Deploy — custom meal breakdowns run fast via `/api/breakdown` with in-memory caching, and built-in presets load immediately.

---

## Data Sources &amp; Credits

- **Crops &amp; Derived Products (WFN):** Mekonnen, M. M. &amp; Hoekstra, A. Y. (2011), *The green, blue and grey water footprint of crops and derived crop products*, HESS / WFN Report Series No. 47.
- **Livestock &amp; Dairy (WFN):** Mekonnen, M. M. &amp; Hoekstra, A. Y. (2010), *The green, blue and grey water footprint of farm animals and animal products*, UNESCO-IHE WFN Report Series No. 48.
- **Aquaculture &amp; Seafood:** Gephart, J. A. et al. (2021), *Environmental performance of blue foods*, *Nature* 597, 360–365 (via Our World in Data, farm-gate freshwater use).
- **Mineral Salt (LCA):** Zoutman / Ekopak peer-reviewed industry LCA — **11 L/kg** (`11.3 m³/t`) for vacuum-evaporated mined table salt vs. **0.2 L/kg** (`0.18 m³/t`) for solar-evaporated sea salt.
- **Methodology Transparency:** Group entries (e.g., cardamom/nutmeg/mace under FAO 702; coriander/fennel/star anise under FAO 711) and explicit proxies (e.g., turmeric from ginger, ghee from butter, paneer from cheese) are labeled on the receipt and Method page. **12** items without verified published global averages (*curry leaves, asafoetida, saffron, bay leaf, fenugreek seed, poppy seed, carom seed, nigella seed, tamarind, kokum, amchur, honey*) remain honestly marked `"not counted"`.
- **Botanical Profiles:** Compiled in `src/data/botanicalProfiles.ts` and `src/data/cropDetails.ts` for educational Plant Passports and waiting-screen field notes.
- **Visual Design:** Inspired by everyday South Asian **pink kirana bill-books**, ruled ledger lines, rubber stamps, and banana-leaf meals.

---

<div align="center">
  <img src="docs/readme/footer-wave.svg" alt="Leaf Receipt serrated tear-off footer — Every meal starts in soil, rain, and sunlight" width="100%" />
</div>
