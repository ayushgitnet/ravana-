import type Phaser from 'phaser'
import { makePixelAtlas, type Crop, type PixelPose } from './pixelAtlas'

export const archerFrame = { width: 68, height: 61, feetBelowOrigin: 19 } as const
export const archerOriginY = (archerFrame.height - archerFrame.feetBelowOrigin) / archerFrame.height

// The horizontal pivot follows the hips through the stride, rather than the
// center of the sprite bounds, which shifts with the bow and loose cloth.
const originals: readonly { crop: Crop; pivot: number }[] = [
  { crop: [119, 10, 146, 320], pivot: 178 },
  { crop: [438, 30, 273, 290], pivot: 578 },
  { crop: [859, 20, 191, 310], pivot: 972 },
  { crop: [1200, 33, 303, 288], pivot: 1358 },
  { crop: [88, 351, 202, 321], pivot: 190 },
  { crop: [456, 346, 225, 266], pivot: 562 },
  { crop: [826, 362, 246, 304], pivot: 970 },
  { crop: [1212, 431, 239, 234], pivot: 1343 },
  { crop: [75, 686, 217, 330], pivot: 160 },
  { crop: [436, 692, 241, 323], pivot: 546 },
  { crop: [844, 740, 216, 270], pivot: 962 },
  { crop: [1255, 691, 164, 324], pivot: 1322 },
]

function heroPose(name: string, index: number, change: Partial<PixelPose> = {}): PixelPose {
  return { name, source: 'archer-poses', ...originals[index], scale: 0.173, opacityCutoff: 209, ...change }
}

export function makeArcher(scene: Phaser.Scene, key: 'archer' | 'lakshman') {
  const { width, height } = archerFrame
  if (key === 'lakshman') {
    makePixelAtlas(scene, key, width, height, [
      { name: 'idle', source: 'forest-princes', crop: [968, 71, 368, 915], pivot: 1141, scale: 0.056, opacityCutoff: 141 },
    ])
    return
  }

  const strides = [1, 2, 3, 4]
  makePixelAtlas(scene, key, width, height, [
    heroPose('idle', 0), heroPose('breath', 0, { heightScale: 0.978 }),
    ...strides.map((frame, i) => heroPose('walk' + i, frame, { widthScale: 0.83 })),
    ...strides.map((frame, i) => heroPose('run' + i, frame)),
    heroPose('jump', 5, { lift: 7 }), heroPose('fall', 6, { lift: 2 }), heroPose('land', 7),
    heroPose('dash', 3, { heightScale: 0.90, lift: 1 }),
    heroPose('bow-draw', 8), heroPose('bow-release', 9),
    heroPose('ability', 10), heroPose('shield', 10, { heightScale: 0.95 }),
    heroPose('recovery', 7, { widthScale: 0.92 }), heroPose('victory', 11), heroPose('cinematic', 0),
  ])
}

export const bowNock = { forward: 20, aboveFeet: 40 } as const
