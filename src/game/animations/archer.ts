import type Phaser from 'phaser'

export const archerFrame = { width: 42, height: 56, feetBelowOrigin: 19 } as const
export const archerOriginY = (archerFrame.height - archerFrame.feetBelowOrigin) / archerFrame.height

const poses = {
  archer: { x: 200, y: 40, width: 376, height: 946, drawHeight: 54 },
  lakshman: { x: 968, y: 71, width: 368, height: 915, drawHeight: 52 },
} as const

// Each frame shares the same foot anchor. Motion is applied to the lower legs
// at the final pixel resolution so the small shifts keep hard sprite edges.
const steps = [
  { back: 0, front: 0, liftBack: 0, liftFront: 0 },
  { back: -4, front: 3, liftBack: 0, liftFront: 0 },
  { back: -1, front: 0, liftBack: 2, liftFront: 0 },
  { back: 2, front: -3, liftBack: 0, liftFront: 0 },
  { back: 0, front: 2, liftBack: 0, liftFront: 2 },
  { back: -2, front: 3, liftBack: 3, liftFront: 2 },
] as const

export function makeArcher(scene: Phaser.Scene, key: keyof typeof poses) {
  if (scene.textures.exists(key)) return

  const { width, height } = archerFrame
  const pose = poses[key]
  const source = scene.textures.get('forest-princes').getSourceImage() as HTMLImageElement
  const base = document.createElement('canvas')
  base.width = width
  base.height = height
  const pixels = base.getContext('2d', { willReadFrequently: true })!
  const drawWidth = Math.round(pose.width / pose.height * pose.drawHeight)
  pixels.imageSmoothingEnabled = true
  pixels.imageSmoothingQuality = 'high'
  pixels.drawImage(source, pose.x, pose.y, pose.width, pose.height,
    Math.floor((width - drawWidth) / 2), height - pose.drawHeight, drawWidth, pose.drawHeight)

  const raster = pixels.getImageData(0, 0, width, height)
  for (let i = 3; i < raster.data.length; i += 4) {
    raster.data[i] = raster.data[i] >= 128 ? 255 : 0
  }
  pixels.putImageData(raster, 0, 0)

  const atlas = scene.textures.createCanvas(key, width * steps.length, height)!
  const ctx = atlas.context
  ctx.imageSmoothingEnabled = false
  const shin = height - 10
  const split = Math.floor(width / 2)

  steps.forEach((step, frame) => {
    const offset = width * frame
    ctx.drawImage(base, 0, 0, width, shin, offset, 0, width, shin)
    for (let y = shin; y < height; y++) {
      const weight = (y - shin) / (height - shin - 1)
      const backX = Math.round(step.back * weight)
      const frontX = Math.round(step.front * weight)
      ctx.drawImage(base, 0, y, split, 1, offset + backX, y - Math.round(step.liftBack * weight), split, 1)
      ctx.drawImage(base, split, y, width - split, 1, offset + split + frontX, y - Math.round(step.liftFront * weight), width - split, 1)
    }
    atlas.add(frame, 0, offset, 0, width, height)
  })
  atlas.refresh()
  scene.anims.create({
    key: key + '-walk',
    frames: [1, 2, 3, 4].map(frame => ({ key, frame })),
    frameRate: 10,
    repeat: -1,
  })
}
