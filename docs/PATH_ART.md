# Story Mode · illustration register

All new paintings in `src/assets/path` are generated for this adaptation. Reuse the body animation sheets, painted terrain atlas, foregrounds, fireflies, lighting textures, valley and cave described in [the forest asset guide](../ASSET_REQUIREMENTS.md). The dormant stage and SVG cinema notes in that guide describe the earlier builds. Runtime cutouts are registered in WorldScene and painted.ts. Dialogue crops are in path.css.

| File | Source pixels | Alpha | Frames | Anchor | Current use |
|---|---|---|---|---|---|
| court.png | 1672 × 941 | no | four equal panels | centre of each quadrant | Ayodhya panorama, royal family, whispered counsel and two boons, in reading order |
| exile.png | 2172 × 724 | no | two horizontal strips | 46% horizontal focus, top then bottom | Acceptance and departure, pan inside a wide letterbox |
| ../backgrounds/forest.png | 1774 × 887 | no | one | centre | Forest reveal, title and forest gameplay |
| reunion.png | 1672 × 941 | no | one | upper centre | The brothers embrace after the guardian releases Lakshman |
| temple.png | 1672 × 941 | no | one | horizon centre | Mural and temple court, shared by the inner chamber and archive |
| ashram.png | 1672 × 941 | no | one | horizon centre | Hermitage at dusk |
| beings.png | 2172 × 724 | yes | four cutouts | lower centre | Mayuraksha, Sita, spotted deer, luminous lotus |
| elders.png | 2172 × 724 | yes | six cutouts | feet or prop base | Atri, Anasuya, Vishwamitra, bell, palm leaves and lotus stone |

## Replacement priorities

These are open art requests. No bespoke face acting or hand-cleaned in-betweens are implied by the camera animation.

| Filename under src/assets | Size per frame | Alpha | Frames | Anchor | Intended improvement |
|---|---|---|---|---|---|
| portraits/{ram,lakshman,sita,aruna,atri,anasuya,vishwamitra}.png | 512 × 768 | yes | 4 each | chest bottom centre | Dedicated listening, concern, relief, and resolve expressions in place of current atlas crops |
| animations/mayuraksha.png | 512 × 512 | yes | 12 | talons at 256,480 | Individually painted feather spread, call and release |
| animations/lakshman-actions.png | 384 × 540 | yes | 12 | feet at 192,514 | Companion command, bell and conversation poses |
| environments/{archive,sanctum,prism,roost,shrine,memory}.webp | 1920 × 1080 | no | 1 each | centre | Replace shared regional plates with individual architecture |
| cinematics/shot-{01..07}-{near,far}.webp | 2560 × 1440 | near only | 1 per plane | centre | Independent parallax planes and larger film masters for each shot |

## Art direction and generation prompts

Opening shot 7 reuses the painted forest. Its replacement brief is a widescreen moonlit Dandakaranya river with deep teal banyans framing distant ancient temple spires, golden haze, fireflies and clean central negative space for a separately typeset title. No figures or writing.

### court.png

Widescreen landscape image with EXACTLY FOUR EQUAL 16:9 widescreen film stills in a strict 2x2 grid touching edge to edge, no gutters, no text. Top left: magnificent ancient Ayodhya bustling citizens and temple palaces in honey sunrise, elderly bearded white-haired king Dasharatha golden crown and ruby red robes on balcony watching. Top right: joyful formal family portrait in a palace, king Dasharatha seated in the center, THREE queens in red, blue and green silk saris, FOUR young adult Indian princes standing and one adult young bride Sita in crimson silk beside her husband Ram. Bottom left: palace interior, expressive older grey haired Manthara whispering in the ear of queen Kaikeyi in peacock teal sari and gold jewelry, queen looks troubled. Bottom right: the same teal dressed queen holding up two fingers before the white bearded king, sorrowful king weeps head in hands, deep blue evening light, brass lamps. Fill every quadrant with a separate complete stunning illustration.

### exile.png

Widescreen landscape, exactly TWO 3.5:1 panoramic horizontal cinematic illustrations, one on TOP of the other touching, equally tall, no text, no margins. TOP HALF image: palace interior. Adult prince Ram in golden saffron dhoti, red scarf, black high topknot with palms folded before sorrowful elderly white-bearded crowned Dasharatha in red robes. Sita in red sari and Lakshman with green dhoti and gold sash behind Ram looking at him in support. Intimate emotional scene. BOTTOM HALF different image: wide cinematic composition of same trio walking to right from Ayodhya through palace gate to the forest, sorrowful crowd of waving citizens behind, orange sunset, golden hills. Keep main characters in central half horizontally.

### temple.png

Panoramic wide 16:9 ancient mysterious underground Indian temple interior side view background painting for an adventure game. Intricate dark sandstone pillars, staircases, beautiful narrative murals of moon sun and lotus, huge carved lotus medallion above an ornate central door with golden seams, tiny golden oil lamps, amber shafts of light from opening in high ceiling, blue teal shadows, foreground open walkable floor left to right, layered depth. No people, no UI.

### ashram.png

Panoramic wide 16:9 sacred forest ashram in Panchavati at sunrise, hand painted side view animation background. Traditional old thatched Indian cottages with rangoli and flower garlands, gentle spotted deer, distant sacred river and misty forest mountains, huge twisting banyan tree, glowing morning sun filtering through leaves, green foliage warm amber atmosphere, quiet sanctuary, clear space in foreground. No people, no UI.

### beings.png

Wide transparent game sprite atlas. Exactly four distinct isolated full body illustrations on one horizontal row, evenly spaced with generous clear space between characters. First on left a majestic supernatural peacock illusion guardian, peacock head, large fan of indigo and turquoise feathers with luminous gold eye markings, mystical original fantasy creature. Second a graceful fully clothed adult Indian woman Mata Sita in red and gold sari, black braid, jewelry, standing facing left. Third a graceful spotted golden Indian deer standing, side view. Fourth a small bouquet of magical glowing turquoise blue lotus flowers and leaves on stems. Clear silhouettes, each shown fully from top to bottom. Transparent background, no ground, no text.

### elders.png

Transparent wide horizontal game sprite sheet, six isolated objects in one row with generous clear space between each. Traditional Indian miniature painting rendered in detailed painterly graphic novel illustration, soft ambient golden light from top left and subtle outlines. Respectful Ramayana forest setting. Left to right, first a full body elderly Indian sage Atri white long beard in fully draped ivory garment and rust shawl, contemplative, standing facing left. Second his wife the wise elderly Indian lady Anasuya standing in elegant plain ivory sari with gold border, grey hair in bun, holding a little clay bowl of water, kind face. Third the ancient teacher Vishwamitra, standing tall, middle aged dark beard, knotted hair, dressed in flowing saffron robes holding walking stick. Fourth an isolated hanging ornate ancient brass Indian temple bell on a short chain decorated with marigold garlands. Fifth an ancient palm leaf manuscript tied with vermilion thread. Sixth a stone engraved with a luminous golden lotus carving. First three characters standing same height barefoot, fully visible from head to feet. The other three objects separate with visible transparent spacing. No scenery, ground, frames or text. Transparent background.

### reunion.png

Wide landscape cinematic painting 16:9. An intimate emotional reunion in a luminous Indian secret cave. Original hand-painted, painterly detail in the tradition of Indian narrative illustration, warm golden highlights on faces, deep midnight teal and muted indigo cavern with shafts of moonlight, ancient temple carved stone, a waterfall and small glowing lotus flowers. Central composition of ONLY two adult brothers, waist up in the upper middle of the frame, Shri Ram and Lakshman, equal tall athletic young adult Indian men, warm brown skin, black hair up in long topknots, tiny vertical tilak, traditional gold earrings, fine rudraksha necklaces, simple fully draped sacred traditional forest clothing. Shri Ram on left wears saffron orange fabric with gold edge, Lakshman on right wears deep forest green with golden fabric. They clasp each other's shoulders with deep relief, looking at one another, expressive grateful smiles and tears of joy. Very soft graceful magical peacock feathers dissolving into sparks around them. Keep all faces fully visible in top half and lower third dark. Respectful. No lettering, no border, no UI.
