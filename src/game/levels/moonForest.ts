import Phaser from 'phaser'
import { useGame } from '../../store/game'
import { forest, sanctuary, terraces } from './forest'
import { registerPaint } from '../animations/painted'

export { sanctuary, terraces }
export const resolution = () => ({ low: 2, medium: 3, high: 4 })[useGame.getState().settings.graphics]

export class MoonForest {
  private layers: { image: Phaser.GameObjects.Image; x: number; speed: number }[] = []
  private centre = 288
  private lead = 0
  private reduced?: boolean
  private ambience: Phaser.Tweens.Tween[] = []
  private factor = resolution()
  private cave = false
  private zoom = 1
  constructor(private scene: Phaser.Scene) {
    registerPaint(scene)
    const { graphics, reduced } = useGame.getState().settings
    const rng = new Phaser.Math.RandomDataGenerator(['sarayu'])
    const camera = scene.cameras.main
    camera.setZoom(this.factor).setRoundPixels(false)
    this.room(false, 66)
    const plane = (
      x: number,
      y: number,
      key: string,
      frame: string | undefined,
      w: number,
      h: number,
      speed: number,
      depth: number,
    ) => {
      const image = scene.add.image(x, y, key, frame).setDisplaySize(w, h).setDepth(depth)
      this.layers.push({ image, x, speed })
      return image
    }
    // The sky, distant ridges and temple share a continuous painted horizon.
    plane(318, 181, 'valley', undefined, 802, 370, 0.08, -6).setTint(0xb5dfcd)
    scene.add
      .image(sanctuary + 288, 162, 'cave')
      .setDisplaySize(580, 327)
      .setDepth(-6)
    for (let i = 0; i < 7; i++) {
      const fog = plane(i * 195, 145 + Math.sin(i) * 36, 'halo', undefined, 410, 82, 0.29, -5)
        .setTint(0x90dcba)
        .setAlpha(0.21)
        .setBlendMode('ADD')
      if (!reduced)
        scene.tweens.add({
          targets: fog,
          y: fog.y + 17,
          alpha: 0.08,
          duration: 6400 + i * 660,
          yoyo: true,
          repeat: -1,
        })
    }
    for (const [x, y, w] of [
      [-14, 113, 435],
      [683, 103, 463],
      [1020, 117, 405],
      [1510, 102, 525],
    ]) {
      plane(x, y, 'banyan', undefined, w, w * 0.73, 0.56, -4)
        .setFlipX(x === 683)
        .setTint(0x739891)
    }
    for (let i = 0; i < 12; i++) {
      const w = rng.between(120, 232)
      plane(i * 172, 252 + rng.between(-8, 20), 'plant', undefined, w, w * 0.58, 0.81, -2)
        .setFlipX(i % 2 === 0)
        .setTint(0x789e90)
    }
    const vines = [126, 525, 751, 1130, 1390, 1750, 2080]
    vines.forEach((x, i) => {
      const vine = plane(x, -12, 'grove', 'vine', 135 + (i % 3) * 32, 101 + (i % 2) * 25, 0.94, 2)
        .setOrigin(0.5, 0)
        .setTint(0x92b091)
      if (!reduced)
        scene.tweens.add({
          targets: vine,
          angle: i % 2 ? 4 : -4,
          duration: 3800 + i * 195,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut',
        })
    })
    for (const [a, b] of [...forest.ground, [sanctuary, sanctuary + 576]]) {
      scene.add
        .image((a + b) / 2, 254, 'rocks', 'bank')
        .setOrigin(0.5, 57 / 280)
        .setDisplaySize(b - a + 6, 111)
        .setDepth(2)
        .setTint(0xb6c7b9)
        .setFlipX(a === 654 || a === 1578)
    }
    ;[...forest.ledges, ...terraces].forEach(([a, b, y], i) => {
      const w = b - a + 5
      scene.add
        .image((a + b) / 2, y, i % 2 ? 'ledge2' : 'ledge')
        .setOrigin(0.5, 0.22)
        .setDisplaySize(w, w * (i % 2 ? 0.5 : 0.44))
        .setDepth(2)
        .setTint(0xc1cfc3)
    })
    for (let i = 0; i < 17; i++) {
      const w = rng.between(135, 252)
      if ([4, 7, 11].includes(i)) continue
      const fern = plane(i * 158, 345 + rng.between(-4, 25), 'plant', undefined, w, w * 0.56, 1.13, 8)
        .setTint(0x486666)
        .setFlipX(i % 2 === 0)
      if (!reduced)
        scene.tweens.add({ targets: fern, angle: 2, duration: rng.between(3300, 5100), yoyo: true, repeat: -1 })
    }
    this.ambience = scene.tweens.getTweens()
    scene.add
      .image(forest.guide, 255, 'cast', 'sage')
      .setOrigin(0.5, 1)
      .setScale(0.082)
      .setFlipX(false)
      .setDepth(5)
    // The river sits below the walkable lip, leaving crossing silhouettes clear.
    for (const x of [585, 1041, 1498]) {
      scene.add.image(x, 309, 'halo').setDisplaySize(310, 128).setTint(0x0b2632).setDepth(1)
      for (let i = 0; i < 11; i++) {
        const ripple = scene.add
          .image(x + rng.between(-48, 48), 278 + i * 4, 'halo')
          .setDisplaySize(rng.between(18, 62), 2)
          .setTint(0x80dfdf)
          .setAlpha(0.5)
          .setDepth(1)
        if (!reduced)
          scene.tweens.add({
            targets: ripple,
            x: ripple.x + 32,
            alpha: 0.04,
            duration: rng.between(900, 2700),
            repeat: -1,
            yoyo: true,
          })
      }
    }
    const shafts = graphics === 'low' ? 2 : 6
    for (let i = 0; i < shafts; i++) {
      const ray = plane(270 + i * 30, 96, 'halo', undefined, 19 + 14 * (i % 3), 421, 0.16, 3)
        .setAngle(31)
        .setTint(0xffcc6a)
        .setAlpha(0.105)
        .setBlendMode('ADD')
      if (!reduced)
        scene.tweens.add({ targets: ray, alpha: 0.035, duration: 3500 + i * 670, repeat: -1, yoyo: true })
    }
    for (let i = 0; i < (reduced ? 0 : graphics === 'low' ? 6 : 19); i++) {
      const drop = scene.add
        .image(sanctuary + 332 + rng.between(-6, 6), 76, 'halo')
        .setDepth(-1)
        .setDisplaySize(1.6, 27)
        .setAlpha(0.4)
        .setBlendMode('ADD')
      scene.tweens.add({ targets: drop, y: 286, duration: 1050, delay: i * 63, repeat: -1, ease: 'Quad.in' })
    }
    for (let i = 0; i < (reduced ? 0 : graphics === 'low' ? 8 : 32); i++) {
      const leaf = scene.add
        .image(rng.between(20, 2200), rng.between(0, 100), 'grove', 'vine')
        .setCrop(95, 8, 54, 80)
        .setScale(0.066)
        .setTint(0xe0be68)
        .setDepth(7)
      scene.tweens.add({
        targets: leaf,
        angle: 270,
        y: 260,
        x: leaf.x + 66,
        alpha: 0,
        duration: rng.between(5300, 9900),
        repeat: -1,
      })
    }
  }

  glow(x: number, y: number, size: number, color = 0xffa231) {
    const light = this.scene.add
      .image(x, y, 'halo')
      .setDisplaySize(size, size)
      .setTint(color)
      .setDepth(5)
      .setBlendMode('ADD')
    if (!useGame.getState().settings.reduced)
      this.scene.tweens.add({ targets: light, alpha: 0.53, duration: 920, yoyo: true, repeat: -1 })
    return light
  }

  prop(x: number, y: number, kind: 'shrine' | 'diya' | 'arch' | 'cache') {
    const [w, h] = { shrine: [75, 79], diya: [21, 34], arch: [76, 89], cache: [34, 24] }[kind]
    const key = kind === 'shrine' ? 'sanctum' : kind === 'arch' ? 'portal' : 'rocks'
    const image = this.scene.add
      .image(x, y + 3, key, key === 'rocks' ? kind : undefined)
      .setOrigin(0.5, 1)
      .setDisplaySize(w, h)
      .setDepth(4)
    const glow = this.glow(
      x + (kind === 'shrine' ? 4 : 0),
      y - (kind === 'arch' ? 36 : kind === 'cache' ? 10 : 24),
      w * 0.97,
    )
    let previous: boolean | undefined
    return (lit: boolean) => {
      if (previous === lit) return
      previous = lit
      glow.setVisible(lit)
      image.setTint(kind === 'cache' ? (lit ? 0x626a69 : 0xffffff) : lit ? 0xffffff : 0xb3b5ac)
    }
  }

  room(cave: boolean, x: number) {
    this.cave = cave
    const left = cave ? sanctuary : 0,
      width = cave ? 576 : forest.width
    this.scene.physics.world.setBounds(left, 0, width, 324, true, true, false, false)
    this.scene.cameras.main.setBounds(left, 0, width, 324)
    this.centre = Phaser.Math.Clamp(x, left + 288, left + width - 288)
    this.lead = 0
    this.scene.cameras.main.centerOn(this.centre, 162)
    this.scene.cameras.main.fadeIn(useGame.getState().settings.reduced ? 1 : 460, 7, 18, 23)
  }

  update(player: Phaser.Physics.Arcade.Sprite, delta: number) {
    const camera = this.scene.cameras.main
    const { settings, dialogue } = useGame.getState()
    const dt = Math.min(60, delta)
    const next = resolution()
    if (this.factor !== next) {
      this.factor = next
      this.scene.scale.resize(576 * next, 324 * next)
      camera.setSize(576 * next, 324 * next)
    }
    if (this.reduced !== settings.reduced) {
      this.reduced = settings.reduced
      for (const tween of this.ambience) tween.timeScale = settings.reduced ? 0 : 1
    }
    const k = 1 - Math.exp(-dt / 155)
    this.lead += (Phaser.Math.Clamp(player.body!.velocity.x * 0.38, -55, 55) - this.lead) * k
    const target = player.x + (settings.reduced ? 0 : this.lead)
    const offset = target - this.centre
    if (!this.cave)
      this.centre = Phaser.Math.Clamp(
        this.centre + (offset - Phaser.Math.Clamp(offset, -16, 16)) * k,
        288,
        forest.width - 288,
      )
    this.zoom += ((settings.reduced ? 1 : dialogue ? 1.24 : 1.045) - this.zoom) * k * 0.52
    camera.setZoom(this.factor * this.zoom).centerOn(this.centre, 162 + Math.max(0, this.zoom - 1.045) * 106)
    for (const layer of this.layers) {
      layer.image.setVisible(!this.cave)
      if (!this.cave) layer.image.x = layer.x + (this.centre - 288) * (1 - layer.speed)
    }
  }
}
