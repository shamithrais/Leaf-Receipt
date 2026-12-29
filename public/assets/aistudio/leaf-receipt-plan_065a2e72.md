# Leaf Receipt: Hackathon Plan

> **Every meal has a bill you never see. Leaf Receipt prints it.**

No plan can guarantee a win. This one aims to score well on every judging point with something that works.

## 1. Key facts

| Item | Detail |
|---|---|
| Event | CrackleHacks (theme: Plants) |
| Deadline | Dec 30, 5:00 pm EST = **Dec 31, 3:30 am IST** |
| Your target | Submit by **Dec 31, 12:00 am IST** |
| Team | Solo or up to 4, high school students |
| Rule | Build during Dec 20–30; no previously finished projects |
| Scoring | 4 criteria, 10 points each, 40 total |

## 2. The idea

Type any food. See the plants behind it, the estimated water it took to produce, and one change that would lower it. The result prints as a shop receipt.

**Problem:** we see the food, not the crops and water behind it.
**User:** students and families choosing everyday meals.
**Twist:** not a dashboard or a chatbot, but a bill from nature.

## 3. User journey

1. Land on a blank receipt: "What did you eat?"
2. Type "2 masala dosa and filter coffee".
3. Check the guessed ingredients and grams. Edit any of them.
4. Press **Print bill**.
5. The receipt prints line by line.
6. Tap a line to see its plant.
7. Press **Swap**: the old total is crossed out and the new one appears.
8. Save the receipt as an image or start a meal battle.

## 4. Features

### Must have
- Free-text food entry
- AI ingredient breakdown
- Editable ingredients and grams
- Receipt with litres per line and total
- "Not counted" label for unmatched items, with the total marked partial
- Manual ingredient picker if the AI fails
- "How we calculate" page

### Should have
- One swap suggestion per meal
- Meal battle (two receipts side by side)
- Download as image
- Bucket view (state that 1 bucket = 15 L in your app)

### Only if time remains
- Plant cashier: a talking leaf with short, friendly comments
- Plant passport: crop name, scientific name, family, one fact
- Tear-to-reveal animation
- Print sound with a mute button

Avoid: login, photo recognition, database, leaderboards.

## 5. Look and feel

**Concept:** a kirana store bill book, filled in by hand, resting on kraft paper.

### Colours
| Token | Hex | Use |
|---|---|---|
| `--paper` | `#F6DCD6` | Bill pages |
| `--ink` | `#27348B` | Handwriting, body text |
| `--print` | `#1F5C46` | Printed headers and ruled lines |
| `--stamp` | `#B3263A` | Stamp, errors, strike-throughs |
| `--kraft` | `#B8946A` | Table background |

### Type (Google Fonts)
| Font | Use | Size on phone |
|---|---|---|
| Rozha One | Shop name, section titles | 40 / 26 px |
| Kalam | Handwritten entries and totals | 20 / 32 px |
| Hind | Buttons, forms, explanations | 16–18 px |

### Rules
- No gradients, glass effects, glows or rows of identical rounded cards
- Flat shadows only where paper lifts off the table
- Tilt decorations, never text people must read
- Spacing in steps of 8 px; ruled lines every 40 px
- Buttons look like printed tickets, at least 48 px tall
- Icons drawn by hand and scanned
- Your own photos of paper, kraft and a leaf print (compressed, under 150 KB each)

## 6. Screens

### Hero
The hero is a working bill pad, so people can start at once.
```
┌─────────────────────────┐
│      LEAF RECEIPT       │
│  Every meal has a bill  │
│    you never see.       │
│                         │
│  What did you eat?      │
│  ______________________ │
│  (dosa) (biryani) (tea) │
│      [ Add it up ]      │
│                  (leaf) │
└─────────────────────────┘
```
Entrance, 1.2 s in total: pad drops onto the table, shop name is revealed left to right, tagline writes itself, leaf stamp presses in the corner. The input works from the first moment.

### Check ingredients
Pencil-style list with minus and plus buttons, a remove cross and "Add item".

### Bill
Columns for item, grams and litres; total; stamp; then Swap, Compare, Save.

### Compare
Two carbon copies. Side by side on laptop, swipe on phone, with arrow buttons too.

### How we calculate
The back of the bill: formula, sources, assumptions, what is not counted.

### States
| State | What shows | Words |
|---|---|---|
| Empty | Blank ruled page | "What did you eat today?" |
| Loading | Pen scribbling | "Adding it up…" |
| AI error | Torn note | "Couldn't read that dish. Add the items yourself." |
| Not food | Question mark in margin | "That doesn't look like food. Try a dish name." |
| Unmatched item | Dotted line | "Not counted" |

## 7. Motion

**Library:** Motion (formerly Framer Motion). Its plain JavaScript version works without React.
```js
import { animate, stagger, inView } from "https://cdn.jsdelivr.net/npm/motion@11.11.13/+esm";

animate(".bill-row",
  { opacity: [0, 1], clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
  { delay: stagger(0.18), duration: 0.35 });
```

### Timing
- Taps: 100–150 ms
- Panels in and out: 250–350 ms (exits faster than entrances)
- Writing a row: 350 ms
- Easing: `[0.22, 1, 0.36, 1]`; springs only for paper and stamp

### Tier 1: build these
| Moment | In | Out |
|---|---|---|
| Page load | Pad drops and settles | — |
| Screen change | New page slides up from the pad | Old page flips up and fades |
| Bill rows | Written left to right, one by one | Fade |
| Total | Counts up | — |
| Stamp | Scales 1.6 to 1, small pad shake | — |
| Swap | Strike line draws, new item writes above | Old total dims, stays readable |
| Buttons | Press down 2 px | Spring back |
| Errors | Note slides in | Slides out |

### Tier 2: if on schedule
| Moment | Effect |
|---|---|
| Example chips | Wobble once when picked, then fly into the input |
| Add ingredient | Row opens its space, then writes in |
| Remove ingredient | Struck through, then row closes |
| Loading | Pen scribble loop using an SVG path |
| Compare | Second copy slides out from under the first |
| Bucket view | Hand-drawn buckets fill one by one |
| Method page | Bill flips over |
| Scroll | Notes and leaf sketches reveal once |

### Tier 3: only with spare time
- Tear along the dotted line to reveal hidden water
- Talking leaf peeks in from the edge
- Falling leaf when a swap saves water
- Paper, pen and stamp sounds, off by default

### Motion rules
- Animate `transform`, `opacity`, `clip-path` and SVG strokes
- Never block typing or tapping
- Tap the bill to skip writing
- With `prefers-reduced-motion`, show the final state at once
- Nothing loops except loading
- If the library fails to load, everything must still be visible

## 8. Tech

| Part | Choice |
|---|---|
| Front end | HTML, CSS, JavaScript |
| Server | One Vercel serverless function |
| AI | Groq API, a current model that supports JSON output (check their docs) |
| Data | `foods.json` in the repo |
| Motion | Motion (plain JavaScript version) |
| Image export | html2canvas |
| Hosting | Vercel |

### Files
```
leaf-receipt/
  index.html
  style.css
  app.js
  data/foods.json
  api/breakdown.js
  README.md
```

### AI instruction
```
You turn a meal description into raw ingredients.
Return only JSON:
{"items":[{"name":"rice","grams":60}],"unclear":false}
Use raw (uncooked) weights for one normal serving, times the quantity.
Prefer names from this list: <names from foods.json>.
Never estimate water use.
If the text is not food, return {"items":[],"unclear":true}.
```

### Server checks
- Store the key as an environment variable, never in GitHub
- Limit input to 200 characters
- Limit repeat requests
- Reject bad JSON and negative or huge gram values
- Show the manual picker on any error

## 9. Data

Source: Water Footprint Network reports by Mekonnen and Hoekstra, one for crops and one for animal products.

Entry format (fill the numbers from the reports):
```json
{
  "rice": {
    "aliases": ["chawal", "akki"],
    "plant": "Oryza sativa",
    "litresPerKg": null,
    "source": ""
  }
}
```

**Formula:** `litres = grams / 1000 × litresPerKg`

- 1 cubic metre per tonne equals 1 litre per kg
- Match processing level: paddy and milled rice differ
- Cover the ingredients of your demo meals first, then grow to 60–80
- Skip `null` entries and mark them "not counted"
- Say that figures are mostly global averages
- The total counts rain water, irrigation water and water needed to dilute pollution. Explain this on the method page
- Label dairy, egg and meat as animal products

## 10. Swap rules

Keep swaps hand-written so they stay sensible.
- Compare equal weights
- Suggest only foods that fit the same meal, for example rice to millet
- Calculate the saving from your data
- Show a swap only if it actually saves water
- Do not claim it is healthier

## 11. Schedule (IST)

| Time | Task | Done when |
|---|---|---|
| Dec 29, first 2 hours | Repo, data for 15 ingredients | Totals are correct by hand check |
| Dec 29, next 3 hours | Receipt and manual picker | Works without AI |
| Dec 29, next 2 hours | Groq function | Typed food prints a receipt |
| Dec 29, then | Deploy and **sleep** | Public link opens on a phone |
| Dec 30, 9 am–12 pm | More data, editing, look and Tier 1 motion | 60 ingredients |
| Dec 30, 12–3 pm | Swap and method page | Sources visible |
| Dec 30, 3–6 pm | Meal battle, image save, Tier 2 if on time | All work on a phone |
| Dec 30, 6–8 pm | Testing; **feature freeze** | Test list passes |
| Dec 30, 8–10 pm | Video, screenshots, README | Video uploaded |
| Dec 30, 10 pm–12 am | Submit and check links | Submission confirmed |

If you fall behind, cut meal battle first, then image save.

## 12. Test list

- [ ] "idli sambar", "pizza", "chicken biryani", "apple"
- [ ] Misspelling: "panner tika"
- [ ] Not food: "my shoe"
- [ ] Empty input and very long input
- [ ] AI switched off: manual picker works
- [ ] One receipt line checked with a calculator
- [ ] Phone screen, and a private browser window
- [ ] Reduced motion on: everything still shows
- [ ] Keyboard only: every button reachable with visible focus
- [ ] Saved image includes fonts and textures
- [ ] No key anywhere in the repo history

## 13. Demo video (about 2:15)

| Time | Show | Say |
|---|---|---|
| 0:00 | Plate, then receipt | "You paid for lunch. But what did nature pay?" |
| 0:15 | Type a meal | "Type any food." |
| 0:30 | Edit ingredients | "AI guesses the recipe. You correct it." |
| 0:45 | Print | "The water numbers come from published data, not the AI." |
| 1:10 | Swap | "One change, and here's the saving." |
| 1:30 | Meal battle | "Compare before you choose." |
| 1:50 | Method page | "These are estimates, and here is what we can't count." |
| 2:05 | Final receipt | "Every meal has a bill. Now you can read it." |

## 14. Devpost description (draft)

Edit this so it matches what you actually built.

**Inspiration:** We see food on the plate, not the plants and water behind it.

**What it does:** Turns any typed meal into a receipt showing its ingredients, estimated water footprint and a lower-water swap.

**How we built it:** HTML, CSS, JavaScript, a serverless function, Groq for ingredient breakdown and Water Footprint Network data for calculations.

**Challenges:** (write your real ones)

**What we learned:** (write your real ones)

**Limits:** Recipes and portions are guesses; water figures are averages; some ingredients are not counted.

**What's next:** Regional data, Indian languages, weekly totals.

**Credits:** Data, fonts, libraries, AI services and AI coding help.

## 15. Scoring map

| Criterion | What earns points |
|---|---|
| Creativity | Receipt format, swap, meal battle |
| Technical | AI plus verified data, editing, fallback |
| Impact and theme | Plants behind every line, a practical swap, honest sources |
| Design and presentation | One consistent receipt style, strong video hook |

## 16. Graphify prize (optional)

After the app works, run Graphify on your repo, add a screenshot of the code graph to the README, and explain how it helped. Skip it if you are short on time.

## 17. Final submission checklist

- [ ] Project name and description
- [ ] Public GitHub repo with README and setup steps
- [ ] Demo video, 2–3 minutes, viewable when logged out
- [ ] Screenshots
- [ ] Technologies listed
- [ ] Credits
- [ ] Live link
- [ ] Graphify prize box ticked, only if used
- [ ] Press **Submit** and confirm it is not left as a draft
