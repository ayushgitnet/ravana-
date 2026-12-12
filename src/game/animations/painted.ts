import type Phaser from 'phaser'
import type { PlayerState } from './playerMotion'
import halo from '../../assets/lighting/halo.svg'
import firefly from '../../assets/particles/firefly.svg'
import rites from '../../assets/animations/rites.png'
import brother from '../../assets/animations/lakshman.png'
import run from '../../assets/animations/ram.png'
import idle from '../../assets/animations/idle.png'
import cast from '../../assets/characters/cast.png'
import valley from '../../assets/backgrounds/forest.png'
import cave from '../../assets/environments/cave.png'
import grove from '../../assets/foregrounds/trees.png'
import rocks from '../../assets/terrain/terrain.png'

export function preloadPaint(scene: Phaser.Scene) {
  for (const [name, url] of Object.entries({
    halo,
    firefly,
    run,
    idle,
    rites,
    brother,
    cast,
    valley,
    cave,
    grove,
    rocks,
  })) {
    if (!scene.textures.exists(name)) scene.load.image(name, url)
  }
}

// Source pixels and registration points. The physical sprite never changes size.
type Region = [number, number, number, number]
const parts: Record<string, Record<string, Region>> = {
  rocks: {
    bank: [0, 0, 1536, 280],
    crag: [72, 293, 712, 314],
    step: [905, 296, 506, 270],
    shrine: [28, 555, 428, 450],
    diya: [482, 746, 158, 255],
    cache: [666, 786, 300, 216],
    arch: [1017, 540, 475, 463],
  },
  grove: { tree: [0, 0, 1240, 897], vine: [1280, 0, 472, 406], ferns: [922, 403, 830, 494] },
  cast: { brother: [0, 0, 449, 720], sage: [545, 0, 388, 720], draw: [1440, 0, 732, 720] },
  run: {
    r0: [18, 0, 318, 344],
    r1: [375, 0, 305, 344],
    r2: [729, 0, 318, 344],
    r3: [1085, 0, 363, 344],
    r4: [0, 358, 373, 343],
    r5: [374, 358, 330, 343],
    r6: [725, 358, 342, 343],
    r7: [1085, 358, 341, 343],
    rise: [345, 706, 330, 373],
    fall: [698, 701, 352, 287],
    land: [1064, 770, 354, 316],
  },
  brother: {},
  rites: {},
  idle: {},
}
export function registerPaint(scene: Phaser.Scene) {
  // Clip irregular silhouettes at atlas boundaries once, outside the render loop.
  for (const [name, key, area, outline] of [
    ['banyan', 'grove', parts.grove.tree, 'M0 0H1240V365H898V897H0Z'],
    ['plant', 'grove', parts.grove.ferns, 'M0 0H680V32H830V494H0Z'],
    ['sanctum', 'rocks', parts.rocks.shrine, 'M0 57H144V0H260V56H428V450H0Z'],
    ['portal', 'rocks', parts.rocks.arch, 'M0 40H154V0H475V463H0Z'],
    ['ledge', 'rocks', parts.rocks.crag, 'M0 0H712V314H240V253H132V314H0Z'],
    ['ledge2', 'rocks', parts.rocks.step, 'M0 0H506V210H308V270H0Z'],
  ] as const) {
    if (scene.textures.exists(name)) continue
    const [x, y, w, h] = area
    const tex = scene.textures.createCanvas(name, w, h)!
    tex.context.clip(new Path2D(outline))
    tex.context.drawImage(scene.textures.get(key).getSourceImage() as HTMLImageElement, -x, -y)
    tex.refresh()
  }
  for (let i = 0; i < 8; i++) {
    parts.idle[i] = parts.rites[i] = [(i % 4) * 443, i < 4 ? 0 : 444, 443, 441]
    parts.brother[i] = [(i % 4) * 384, i < 4 ? 0 : 484, 384, i < 4 ? 470 : 540]
  }
  for (const [key, areas] of Object.entries(parts)) {
    const texture = scene.textures.get(key)
    for (const [name, rect] of Object.entries(areas)) if (!texture.has(name)) texture.add(name, 0, ...rect)
  }
}

const hips = [192, 190, 179, 193, 191, 200, 182, 186]
const floors = [334, 332, 330, 299, 298, 334, 332, 330]
const walk = [230, 230, 232, 229, 230, 230, 230, 230]
export class PaintedActor {
  private art: Phaser.GameObjects.Image
  private gesture?: { type: 'collect' | 'meditate' | 'touch'; elapsed: number }
  gestureStart(type: 'collect' | 'meditate' | 'touch') {
    this.gesture = { type, elapsed: 0 }
  }
  private clock = 0
  private distance = 0
  private last = 0
  private pose: PlayerState = 'idle'
  constructor(scene: Phaser.Scene) {
    this.art = scene.add.image(0, 0, 'idle', '0').setDepth(6)
  }
  render(p: Phaser.GameObjects.Sprite, state: PlayerState, dt: number) {
    if (this.pose !== state) {
      this.clock = 0
      this.pose = state
    }
    this.clock += dt
    const dx = Math.abs(p.x - this.last)
    if (dx < 12) this.distance += dx
    this.last = p.x
    const frame = (key: string, name: string, x: number, y: number, scale: number) => {
      const art = this.art
      if (art.texture.key !== key || art.frame.name !== name) art.setTexture(key, name)
      art
        .setOrigin(x / art.width, y / art.height)
        .setScale(scale)
        .setFlipX(p.flipX)
      // Phaser flips around the origin. Keep the pelvis over the physics body.
      art.setPosition(p.x, p.y + 19).setAlpha(p.alpha)
    }
    const rite = (i: number) =>
      frame(
        'rites',
        String(i),
        [240, 215, 218, 220, 221, 195, 230, 220][i],
        [430, 430, 430, 430, 407, 407, 395, 395][i],
        0.146,
      )
    if (this.gesture) {
      const g = this.gesture
      g.elapsed += dt
      if (g.elapsed > (g.type === 'meditate' ? 1350 : 480) || state !== 'idle') this.gesture = undefined
      else if (g.type === 'meditate') return rite(g.elapsed < 180 ? 4 : g.elapsed < 930 ? 6 : 7)
      else return rite(g.type === 'touch' ? 2 : g.elapsed < 140 ? 4 : 5)
    }
    if (state === 'cinematic') rite(this.clock < 240 ? 0 : 1)
    else if (state === 'ability' || state === 'shield') rite(this.clock < 140 ? 2 : 3)
    else if (state === 'run' || state === 'dash') {
      const n = state === 'dash' ? 3 : Math.floor(this.distance / 8) % 8
      frame('run', 'r' + n, hips[n], floors[n], 0.184)
    } else if (state === 'jump') frame('run', 'rise', 192, 354, 0.17)
    else if (state === 'fall') frame('run', 'fall', 196, 275, 0.18)
    else if (state === 'land' || state === 'recovery') frame('run', 'land', 199, 307, 0.17)
    else if (state === 'bow-draw' || state === 'bow-release') frame('cast', 'draw', 336, 704, 0.086)
    else {
      const n =
        state === 'walk'
          ? 4 + (Math.floor(this.distance / 9) % 4)
          : [0, 1, 2, 3, 2, 1][Math.floor(this.clock / 155) % 6]
      frame('idle', String(n), walk[n], 426, 0.148)
    }
  }
}
