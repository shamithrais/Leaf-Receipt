# Leaf Receipt — Story Photo Shot List (`/assets/story/`)

Drop compressed **WebP** photos into this folder (`public/assets/story/`), then flip `hasRealPhoto: true` for each entry inside `src/data/storyShots.ts`.

Target total across all 8 images: **~1,190 KB** (under the **1.5 MB** budget).
Export at `1920×1080` WebP (quality `72–78`), keeping later scenes lazy-loaded.

| File | Scene | Subject & framing | Calm area for type | Match-cut / motion anchor | Target size |
| --- | --- | --- | --- | --- | --- |
| `01-banana-leaf-plate.webp` | 1 | Strict 90° top-down banana leaf meal: steamed rice mound centre-left, sambar top-right, onion beside sambar, coconut chutney lower-right. | Upper-left dark leaf edge (`Where did your lunch grow?`). | Rice mound centre at **x: 42%, y: 52%** for zoom into Scene 2. | ~185 KB |
| `02-cooked-rice-macro.webp` | 2 | Overhead macro of cooked white rice narrowing into **one crisp grain**. | Pure camera bridge (minimal text). | Single grain centered **x: 50%, y: 50%**, length ~22% viewport height, angle **-18°**. | ~140 KB |
| `03a-paddy-grain-macro.webp` | 3 | Macro of **one raw golden paddy grain** (*Oryza sativa*). | Open muted foliage/earth behind grain. | **Must match** `02-cooked-rice-macro.webp`: **x: 50%, y: 50%**, length ~22%, angle **-18°**. | ~135 KB |
| `03b-paddy-stalk-to-field.webp` | 3 | Golden paddy stalk opening into a wide flooded rice field. | Calm hazy upper-left sky (`Rice · 90 g · 225 L`). | Foreground stalk centered near **x: 50%, y: 54%**. | ~180 KB |
| `04a-lentil-dal-field.webp` | 4 | Low wide shot of feathery lentil (*Lens culinaris*) rows at golden hour. | Upper-left sky (`Lentils · 40 g · 235 L`). | Subtle horizontal parallax. | ~145 KB |
| `04b-onion-field.webp` | 4 | Raised-bed onion (*Allium cepa*) rows with green pipe shoots. | Upper-left horizon (`Onion · 40 g · 11 L`). | Masked by banana-leaf wipe. | ~135 KB |
| `04c-coconut-grove.webp` | 4 | Coastal coconut palm grove (*Cocos nucifera*) in soft morning light. | Pale sky on left (`Coconut · 30 g · 81 L`). | Masked by banana-leaf wipe. | ~140 KB |
| `05-ploughed-field-aerial.webp` | 5 | Dead-overhead aerial of straight horizontal ploughed soil furrows. | Even frame for SVG furrows straightening into ruled pink bill lines. | Furrows level at **0°–4°**. | ~130 KB |

## Shooting notes for mobile crops
Keep key subjects inside the centre `9:16` corridor (`x: 34%–66%`) so narrow phone screens use the exact same images with tighter crops without slicing off the grain or stalk.

## Credits template
Update each photo's `photographer`, `license`, and `sourceUrl` in `src/data/storyShots.ts` when adding real photographs:

- `01-banana-leaf-plate.webp` — Photographer · License (CC BY / Unsplash / Original) · URL
- `02-cooked-rice-macro.webp` — Photographer · License · URL
- `03a-paddy-grain-macro.webp` — Photographer · License · URL
- `03b-paddy-stalk-to-field.webp` — Photographer · License · URL
- `04a-lentil-dal-field.webp` — Photographer · License · URL
- `04b-onion-field.webp` — Photographer · License · URL
- `04c-coconut-grove.webp` — Photographer · License · URL
- `05-ploughed-field-aerial.webp` — Photographer · License · URL
