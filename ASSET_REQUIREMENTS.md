# RAVANA V4 · Art and replacement guide

For The Path of Dharma see [the current illustration register, prompts and open art requests](docs/PATH_ART.md). The following inventory describes the V4 pilot.

Paths are relative to `src/assets/`. Raster sizes are width × height in source pixels. Alpha means RGBA with transparent gutters and soft edges. Anchors refer to the visible object. Keep anatomy, scale, foot contacts and light direction consistent across a sequence. All new paintings in this pilot are original generated artwork. They have not received a final animator's cleanup pass.

## Supplied art

| File | Size | Alpha | Frames | Anchor | Visual role and status |
|---|---|---|---|---|---|
| backgrounds/forest.png | 1774 × 887 | No | 1 | Centre | Moonlit Dandakaranya, distant Indian temples, river and mist. Live in title and first trail. Sky and distant architecture share this plate. |
| environments/cave.png | 1672 × 941 | No | 1 | Centre | Lotus Hollow, violet rock, carved lotus, waterfall and pool. Live with separate waterfall highlights. |
| foregrounds/trees.png | 1752 × 897 | Yes | 3 cutouts | Roots at ground, vines top centre, fern base | Banyan, vines and undergrowth. Live at several depths. Leaves reuse a small crop. |
| terrain/terrain.png | 1536 × 1024 | Yes | 7 cutouts | Moss lip at collision height, props bottom centre | Root bank, two tapered ledges, shrine, diya, cache and arch. Live. Sunken blue steps reuse a ledge. |
| characters/cast.png | 2172 × 724 | Yes | 4 cutouts | Feet, with custom horizontal pivots | Sage and Ram's drawn pose live. Standing brothers retained as reference. |
| animations/idle.png | 1774 × 887 | Yes | 4 idle + 4 walk | Pelvis X, soles Y | Ram, saffron dhoti and windblown scarf. Live. Walk needs additional passing poses. |
| animations/ram.png | 1448 × 1086 | Yes | 8 run + 1 spare + 3 airborne/landing | Per-frame pelvis and foot baselines | Live distance-driven run, dash, takeoff, fall and landing. Some foot sliding and varying poses remain. |
| animations/rites.png | 1774 × 887 | Yes | 8 | Feet or seated base | Greeting, bowing, reaching, blessing, kneeling, collection and meditation. Live, with short pose holds. |
| animations/lakshman.png | 1536 × 1024 | Yes | 6 jog + 1 leap + 1 rest | Pelvis X, feet Y | Green and gold companion. Live. Jumps share one pose. |
| rakshasa-roster.png, rakshasa-actions.png | 1536 × 1024 each | Yes | 6 characters per sheet | Feet | Existing art retained. Forest and armoured atlases sampled at triple density. Most motion still derives from two source drawings. |
| particles/firefly.svg | 64 × 64 | Yes | 1 | Centre | Amber pollen, recycled across ambient loops. Live. |
| lighting/halo.svg | 128 × 128 | Yes | 1 | Centre | Tintable falloff for fog, shafts, magic and water. Live. |
| interface/lotus.svg | 48 × 48 | Yes | 1 | Centre | Tab emblem. Health lotuses and energy wheel are inline vector artwork in ForestUI.tsx with dynamic fill. |
| portraits/rishi.css | 201 × 270 maximum CSS pixels | Yes | 1 | Bottom centre | Live portrait clipped from cast.png. |
| audio/moonTheme.ts | 8 notes at 940 ms per beat | N/A | 1 loop | First beat | Original synthesized title motif after user input. No recorded instruments. |
| cinematics/prologue.css | 960 × 540 logical stage | Transparent overlays | Timed transforms | SVG coordinates | Existing prologue motion and silhouette staging retained. |

## Requested production replacements and later regions

These filenames are proposed delivery targets. None are required by the current runtime. Dimensions for sequences are **per frame**. Pack into atlas pages of at most 2048 × 2048 with 4 px gutters, matching JSON frame names and explicit sole pivots.

| File | Size | Alpha | Frames | Anchor | Visual role and status |
|---|---|---|---|---|---|
| animations/ram-stride.webp | 448 × 448 | Yes | 16 run + 12 walk | Planted foot and pelvis | Pending in-betweens, alternating leads, consistent topknot and scarf. |
| animations/ram-actions.webp | 512 × 448 | Yes | 12 bow + 8 magic + 6 landing + 8 interaction | Pelvis above ground | Pending follow-through and weight transfer. Current bow draw and release share art. |
| animations/lakshman-travel.webp | 384 × 512 | Yes | 12 run + 8 leap + 6 idle | Feet | Pending complete independent companion cycle. |
| animations/rishi.webp | 384 × 512 | Yes | 8 | Staff contact | Pending speaking and breathing. Current sage is a still cutout. |
| animations/forest-guard.webp, animations/royal-guard.webp | 448 × 448 | Yes | 32 each | Feet | Pending independent idle, patrol, anticipation, recovery and magical dissolution. |
| characters/hanuman.webp | 512 × 512 | Yes | 36 | Feet | Later act. Painted Vanara, airborne motion and tail follow-through. |
| characters/ravana.webp | 768 × 768 | Yes | 32 | Throne axis and feet | Later act. Ten-crown manifestation and changing expressions. |
| backgrounds/sky.webp | 2560 × 1440 | No | 1 | Centre | Pending independent moon and cloud-free sky. |
| backgrounds/clouds.webp, backgrounds/ridges.webp, backgrounds/temples.webp | 2560 × 1440 | Yes | 1 each | Shared horizon | Pending separately painted cloud, mountain and architecture planes. |
| terrain/riverbanks.webp | 1536 × 384 | Yes | 4 variants | Top moss contact line | Pending bespoke undercuts, ruins and bridges to reduce repeated banks. |
| terrain/diya.webp | 192 × 256 | Yes | 1 unlit + 8 lit | Base | Pending distinct unlit bowl and animated wick. Currently indicated by glow and tint. |
| particles/leaves.webp | 128 × 128 | Yes | 12 | Stem | Pending dedicated tumbling leaf art. |
| interface/gifts.webp | 128 × 128 | Yes | 8 | Centre | Pending painted resource icons. Existing combat pickups retained. |
| portraits/voices.webp | 640 × 800 | Yes | 4 per speaker | Bottom centre | Pending expressions for major speakers. |
| environments/panchavati.webp, environments/rakshasa-caves.webp, environments/lanka.webp | 2560 × 1440 | No | 1 each | Centre | Deferred amber settlement, violet crystal caves and obsidian-gold Lanka. |
| cinematics/ayodhya.webp | 2560 × 1440 | No | 1 | Centre | Deferred painted replacement for prologue palace backdrop. |
| audio/forest.ogg | Stereo 48 kHz | N/A | Seamless loop | Downbeat | Pending commissioned or licensed ambient score. |

## Integration

- Replace like-for-like files under the listed paths. For changed crops update the source rectangles and silhouette masks in `game/animations/painted.ts`. Do not resize the hidden Arcade body.
- Ram's distance cycle and registration live in PaintedActor. Lakshman's frame pivots live in CompanionController. MoonForest sets terrain lip offsets, parallax, lighting and room bounds. PlayerMotion retains timing and action priority.
- Keep uncompressed source masters outside the deployed bundle. Preview at all three internal resolutions, facing both directions, in motion, in silhouette and on narrow ledges. Check for neighbouring atlas pixels and shadows crossing gaps.
