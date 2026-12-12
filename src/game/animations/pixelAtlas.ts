import type Phaser from 'phaser'

export type Crop = readonly [x: number, y: number, width: number, height: number]

export type PixelPose = {
  name: string
  source: string
  crop: Crop
  pivot: number
  scale: number
  widthScale?: number
  heightScale?: number
  lift?: number
  stride?: number
  mask?: readonly (readonly [number, number])[]
  opacityCutoff: number
}

export function makePixelAtlas(scene: Phaser.Scene, key: string, width: number, height: number, poses: readonly PixelPose[]) {
  if (scene.textures.exists(key)) return
  const atlas = scene.textures.createCanvas(key, width * poses.length, height)!
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  const ctx = tile.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'

  poses.forEach((pose, index) => {
    const [x, y, w, h] = pose.crop
    const source = scene.textures.get(pose.source).getSourceImage() as CanvasImageSource
    const scaleX = pose.scale * (pose.widthScale ?? 1)
    const targetW = Math.round(w * scaleX)
    const targetH = Math.round(h * pose.scale * (pose.heightScale ?? 1))
    const left = Math.round(width / 2 - (pose.pivot - x) * scaleX)
    const top = height - targetH - (pose.lift ?? 0)
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    if (pose.mask) {
      ctx.beginPath()
      for (const [pointX, pointY] of pose.mask) {
        ctx.lineTo(left + (pointX - x) * targetW / w, top + (pointY - y) * targetH / h)
      }
      ctx.closePath()
      ctx.clip()
    }
    ctx.drawImage(source, x, y, w, h, left, top, targetW, targetH)
    ctx.restore()
    const pixels = ctx.getImageData(0, 0, width, height)
    if(pose.opacityCutoff)for (let offset = 3; offset < pixels.data.length; offset += 4) {
      pixels.data[offset] = pixels.data[offset] >= pose.opacityCutoff ? 255 : 0
    }
    if (pose.stride) {
      const shins = Math.max(top, height - 12)
      const rowSize = width * 4
      const original = pixels.data.slice(shins * rowSize)
      pixels.data.fill(0, shins * rowSize)
      for (let y = shins; y < height; y++) {
        const shift = Math.round(pose.stride * (y - shins) / (height - shins))
        for (let x = 0; x < width; x++) {
          const color = ((y - shins) * width + x) * 4
          const footX = x + (x < width / 2 ? -shift : shift)
          if (original[color + 3] && footX >= 0 && footX < width) {
            pixels.data.set(original.subarray(color, color + 4), (y * width + footX) * 4)
          }
        }
      }
    }
    atlas.context.putImageData(pixels, index * width, 0)
    atlas.add(pose.name, 0, index * width, 0, width, height)
  })

  atlas.refresh()
}
