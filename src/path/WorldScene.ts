import { lines } from './voices/catalog'
import Phaser from 'phaser'
import { Player } from '../game/entities/Player'
import { CompanionController } from '../game/systems/exploration'
import { preloadPaint, registerPaint } from '../game/animations/painted'
import { useGame } from '../store/game'
import { current, save, has, path, toast, maxEnergy } from './state'
import { world, nearest, type Site, type Room, type Art } from './world'
import { act, visible, lit } from './director'
import { ring, footfall } from './sound'
import temple from '../assets/path/temple.png'
import ashram from '../assets/path/ashram.png'
import elders from '../assets/path/elders.png'
import beings from '../assets/path/beings.png'

const sprite: Record<Art, [string, string | undefined, number]> = {
  arch: ['portal', undefined, 80],
  shrine: ['sanctum', undefined, 64],
  cache: ['rocks', 'cache', 22],
  diya: ['rocks', 'diya', 29],
  sage: ['cast', 'sage', 64],
  sita: ['beings', 'sita', 68],
  peacock: ['beings', 'guardian', 105],
  lakshman: ['brother', '7', 61],
  note: ['elders', 'page', 19],
  herb: ['beings', 'lotus', 26],
  lotus: ['beings', 'lotus', 42],
  seal: ['elders', 'stone', 29],
}
const clamp = Phaser.Math.Clamp
export class WorldScene extends Phaser.Scene {
  hero!: Player
  private room!: Room
  private companion?: CompanionController
  private centre = 288
  private layers: { img: Phaser.GameObjects.Image; base: number; rate: number }[] = []
  private objects: (() => void)[] = []
  private lastSave = 0
  private elapsed = 0
  private walkDistance = 0
  private shot = 0
  private factor = 3
  private casting = false
  preload() {
    preloadPaint(this)
    const { bg } = world[current().room]
    for (const [key, url] of Object.entries({ temple, ashram, beings, elders }))
      if ((key === 'beings' || key === 'elders' || key === bg) && !this.textures.exists(key))
        this.load.image(key, url)
  }
  create() {
    registerPaint(this)
    const elders = this.textures.get('elders')
    if (!elders.has('atri'))
      for (const [key, x, y, w, h] of [
        ['atri', 0, 0, 340, 724],
        ['anasuya', 355, 20, 312, 704],
        ['teacher', 675, 0, 382, 724],
        ['bell', 1059, 65, 333, 536],
        ['page', 1395, 245, 411, 295],
        ['stone', 1806, 207, 366, 346],
      ] as const)
        elders.add(key, 0, x, y, w, h)
    const atlas = this.textures.get('beings')
    if (!atlas.has('guardian'))
      for (const [key, x, w] of [
        ['guardian', 0, 695],
        ['sita', 700, 380],
        ['deer', 1110, 530],
        ['lotus', 1650, 521],
      ] as const)
        atlas.add(key, 0, x, 0, w, 724)
    const s = current()
    this.room = s.room
    this.layers = []
    this.objects = []
    this.companion = undefined
    this.elapsed = 0
    this.lastSave = 0
    this.shot = 0
    this.casting = false
    const place = world[s.room],
      { width, ledges, sites } = place
    this.centre = clamp(s.x, 288, width - 288)
    this.resizeView()
    this.physics.world.setBounds(0, 0, width, 324)
    this.physics.resume()
    this.landscape()
    const ground = this.physics.add.staticGroup()
    const surfaces = [...ledges, [0, width, 254]]
    surfaces.forEach(([a, b, y], j) => {
      const r = this.add.rectangle((a + b) / 2, y + 5, b - a, 10).setVisible(false)
      ground.add(r)
      const body = r.body as Phaser.Physics.Arcade.StaticBody
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false
      if (y !== 254)
        this.add
          .image((a + b) / 2, y, j % 2 ? 'ledge2' : 'ledge')
          .setOrigin(0.5, 0.22)
          .setDisplaySize(b - a + 11, Math.min(55, (b - a) * 0.43))
          .setDepth(2)
          .setTint(place.tint)
    })
    sites.forEach((i) => this.placeSite(i))
    this.hero = new Player(this, s.x, s.feet - 19)
    this.physics.add.collider(this.hero.sprite, ground, undefined, () => {
      const b = this.hero.sprite.body as Phaser.Physics.Arcade.Body
      return b.velocity.y >= 0
    })
    const shadow = this.add.image(0, 0, 'halo').setTint(0x020709).setDisplaySize(61, 10).setDepth(4)
    this.objects.push(() => {
      const p = this.hero.sprite
      shadow.setPosition(p.x, p.y + 18).setAlpha(p.body?.blocked.down ? 0.85 : 0)
      if (has(current(), 'joined')) {
        this.companion ??= new CompanionController(this, this.hero, surfaces)
        const { order, wait } = current()
        if (order === 'Wait' && wait) this.companion.station(wait[1], wait[2], wait[0] === this.room)
        else if (order === 'Interact' && this.room === 'ashram' && p.x > 580) this.companion.station(630, 254)
        else this.companion.update(this.hero, this.time.now)
      }
    })
    const dispose = path.subscribe((v, o) => {
      if (v.panel && !o.panel) this.checkpoint()
      if (o.panel === 'power' && v.s.active && v.s.energy < o.s.energy) this.casting = true
    })
    const store = () => this.checkpoint()
    window.addEventListener('pagehide', store)
    this.events.once('shutdown', () => {
      dispose()
      window.removeEventListener('pagehide', store)
    })
    this.pan(0)
    if (!useGame.getState().settings.reduced) this.cameras.main.fadeIn(490, 3, 14, 17)
  }
  private resizeView() {
    this.factor = { low: 2, medium: 3, high: 4 }[useGame.getState().settings.graphics]
    const f = this.factor
    this.scale.resize(576 * f, 324 * f)
    this.cameras.main
      .setSize(576 * f, 324 * f)
      .setZoom(f)
      .setBounds(0, 0, world[this.room].width, 324)
      .centerOn(this.centre, 162)
  }
  private layer(img: Phaser.GameObjects.Image, rate: number) {
    this.layers.push({ img, base: img.x, rate })
    return img
  }
  private landscape() {
    const { width, bg, tint } = world[this.room],
      { graphics, reduced } = useGame.getState().settings
    const nature = bg === 'valley' || bg === 'ashram'
    this.layer(
      this.add
        .image(-3, -4, bg)
        .setOrigin(0)
        .setDisplaySize(584 + (width - 576) * 0.16, 333)
        .setTint(tint)
        .setDepth(-9),
      0.16,
    )
    const mist = this.layer(
      this.add
        .image(300, 171, 'halo')
        .setDisplaySize(940, 154)
        .setTint(0xaadacc)
        .setDepth(-8)
        .setAlpha(0.19)
        .setBlendMode('ADD'),
      0.32,
    )
    if (!reduced) this.tweens.add({ targets: mist, y: 133, alpha: 0.08, duration: 5600, yoyo: true, repeat: -1 })
    if (nature) {
      this.layer(
        this.add.image(-50, 0, 'banyan').setOrigin(0).setDisplaySize(349, 254).setDepth(-6).setTint(0x697f74),
        0.58,
      )
      const deer = this.add.image(156, 257, 'beings', 'deer').setOrigin(0.5, 1).setScale(0.067).setDepth(-3)
      if (!reduced) this.tweens.add({ targets: deer, angle: 4, duration: 1700, yoyo: true, repeat: -1 })
    }
    if (this.room === 'falls' || this.room === 'grove') {
      const fall = this.room === 'falls'
      for (let j = 0; j < 18; j++) {
        const ripple = this.layer(
          this.add
            .image((fall ? 416 : 230) + j * (fall ? 1.5 : 23), fall ? 10 + j * 13 : 228 + (j % 4) * 3, 'halo')
            .setDisplaySize(fall ? 24 : 80, fall ? 141 : 2)
            .setDepth(-5)
            .setTint(0xa0faff)
            .setAlpha(0.35)
            .setBlendMode('ADD'),
          fall ? 1 : 0.72,
        )
        if (!reduced)
          this.tweens.add({
            targets: ripple,
            y: ripple.y + (fall ? 80 : 3),
            duration: 750 + j * 38,
            repeat: -1,
            alpha: 0,
          })
      }
    }
    for (let j = 0; j < width + 200; j += 244) {
      const vine = this.layer(
        this.add
          .image(j, -8, 'grove', 'vine')
          .setOrigin(0.5, 0)
          .setDisplaySize(126, 107)
          .setDepth(-1)
          .setTint(tint),
        0.82,
      )
      if (!reduced) this.tweens.add({ targets: vine, angle: 4, duration: 2200 + j, yoyo: true, repeat: -1 })
      this.layer(
        this.add
          .image(j + 80, 340, 'plant')
          .setOrigin(0.5, 1)
          .setDisplaySize(157, 89)
          .setFlipX(j % 488 === 0)
          .setDepth(8)
          .setTint(0x405a52),
        1.22,
      )
    }
    for (let x = 0; x < width; x += 394)
      this.add
        .image(x - 10, 254, 'rocks', 'bank')
        .setOrigin(0, 57 / 280)
        .setDisplaySize(420, 94)
        .setDepth(1)
        .setTint(tint)
        .setFlipX(x % 788 === 0)
    for (let j = 0; j < { low: 18, medium: 43, high: 72 }[graphics]; j++) {
      const n = Phaser.Math.Between(3, 10)
      const fly = this.layer(
        this.add
          .image(Math.random() * width, 48 + Math.random() * 260, 'firefly')
          .setDisplaySize(n, n)
          .setBlendMode('ADD')
          .setDepth(7)
          .setAlpha(0.43),
        0.55 + Math.random() * 0.64,
      )
      if (!reduced)
        this.tweens.add({
          targets: fly,
          y: fly.y - 55,
          alpha: 0.05,
          duration: 2400 + Math.random() * 4800,
          yoyo: true,
          repeat: -1,
        })
    }
  }
  private placeSite(i: Site) {
    let [key, frame, h] = sprite[i.art]
    let base = i.y
    if (i.id === 'atri' || i.id === 'teacher') {
      key = 'elders'
      frame = i.id
      if (i.id === 'atri')
        this.add
          .image(i.x + 26, i.y + 2, 'elders', 'anasuya')
          .setOrigin(0.5, 1)
          .setScale(0.085)
          .setDepth(3)
    }
    if (i.id === 'pair') {
      key = 'elders'
      frame = 'bell'
      h = 46
      base -= 52
      this.add.image(630, base, 'elders', 'bell').setOrigin(0.5, 1).setDisplaySize(30, 48).setDepth(3)
    }
    if (i.id === 'leafA' || i.id === 'archiveGift') {
      key = 'elders'
      frame = 'page'
      h = 20
    }
    const img = this.add
      .image(i.x, base + 3, key, frame)
      .setOrigin(0.5, 1)
      .setDepth(3)
    img.setScale(h / img.height)
    if (i.id === 'teacher' || i.id === 'sage') img.setFlipX(true)
    if (i.art === 'lakshman') img.setOrigin(0.5, 0.95).setFlipX(true)
    const glow = this.add
      .image(i.x, base - h * 0.58, 'halo')
      .setDepth(3.1)
      .setBlendMode('ADD')
      .setDisplaySize(h * 1.6, h * 1.6)
    const label = i.mark ?? (i.art === 'seal' ? '✧' : i.art === 'note' ? '✧' : '')
    const mark = label
      ? this.add
          .text(i.x, base - h - 3, label, {
            font: '13px Georgia',
            color: '#fff3ad',
            stroke: '#24182b',
            strokeThickness: 3,
          })
          .setResolution(4)
          .setOrigin(0.5, 1)
          .setDepth(5)
      : null
    if (!useGame.getState().settings.reduced) {
      if (['sage', 'sita', 'peacock', 'lotus'].includes(i.art))
        this.tweens.add({
          targets: img,
          y: img.y - (i.art === 'peacock' ? 9 : 1.4),
          duration: 1570,
          repeat: -1,
          yoyo: true,
        })
      this.tweens.add({ targets: glow, alpha: 0.5, duration: 1020, repeat: -1, yoyo: true })
    }
    this.objects.push(() => {
      const s = current(),
        show = visible(s, i)
      const sealed = (i.need && !has(s, i.need)) || (i.id === 'brother' && !has(s, 'freed'))
      const idle = i.mark && !lit(s, i)
      img.setVisible(show).setTint(idle ? 0x454751 : sealed ? 0xa596bb : 0xffffff)
      glow
        .setVisible(show && !idle)
        .setTint(sealed ? 0x7134f0 : i.art === 'herb' ? 0x27be96 : lit(s, i) ? 0xffaf26 : 0x614422)
      mark?.setVisible(show)
    })
  }
  private pan(dt: number) {
    const { width } = world[this.room],
      p = this.hero.sprite
    const reduced = useGame.getState().settings.reduced
    const dx = p.x - this.centre + (reduced ? 0 : (p.body?.velocity.x ?? 0) * 0.32)
    this.centre = clamp(this.centre + (dx - clamp(dx, -26, 26)) * (1 - Math.exp(-dt / 132)), 288, width - 288)
    const cam = this.cameras.main,
      target = path.getState().panel === 'talk' && !reduced ? 1.08 : 1
    cam
      .setZoom(cam.zoom + (this.factor * target - cam.zoom) * (1 - Math.exp(-dt / 260)))
      .centerOn(this.centre, 162)
    for (const { img, base, rate } of this.layers) img.x = base + (this.centre - 288) * (1 - rate)
  }
  private checkpoint() {
    const p = this.hero.sprite,
      s = current()
    if (s.room !== this.room || !p.body?.blocked.down) return
    const feet = Math.round(p.y + 19)
    if (s.x !== p.x || s.feet !== feet || this.elapsed > 5000) {
      save({ x: p.x, feet, minutes: s.minutes + this.elapsed / 60000 })
      this.elapsed = 0
    }
  }
  update(now: number, dt: number) {
    const { s, panel: overlay } = path.getState()
    if (s.room !== this.room) {
      this.scene.restart()
      return
    }
    if (this.factor !== { low: 2, medium: 3, high: 4 }[useGame.getState().settings.graphics]) this.resizeView()
    this.pan(dt)
    if (overlay) {
      this.physics.pause()
      if (overlay === 'talk') this.hero.cinematic('guide', dt)
      return
    }
    if (this.physics.world.isPaused) this.physics.resume()
    this.elapsed += dt
    this.objects.forEach((update) => update())
    const p = this.hero.sprite,
      site = nearest(this.room, p.x, p.y + 19, (i) => visible(s, i))
    if ((site?.title ?? '') !== path.getState().focus) path.setState({ focus: site?.title ?? '' })
    if (site?.id === 'dial' && !has(s,'dial') && !has(s,'dialClue') && useGame.getState().settings.puzzleHints) {
      save({},'dialClue')
      path.setState({ cue: lines.dial_clue })
    }
    if (this.hero.interact() && site) {
      this.checkpoint()
      this.hero.gesture(
        site.id === 'rest' ? 'meditate' : site.art === 'herb' || site.art === 'cache' ? 'collect' : 'touch',
      )
      ring()
      act(site)
      return
    }
    if (this.casting) {
      this.casting = false
      this.hero.action('ability', 430)
      const halo = this.add.image(p.x, p.y, 'halo').setDisplaySize(38, 38).setBlendMode('ADD').setDepth(8)
      this.tweens.add({
        targets: halo,
        displayWidth: 190,
        displayHeight: 190,
        alpha: 0,
        duration: 850,
        onComplete: () => halo.destroy(),
      })
    }
    if (this.hero.attack() && now > this.shot) {
      this.shot = now + 1100
      if (s.arrows) {
        save({ arrows: s.arrows - 1 })
        this.hero.releaseBow(this.hero.direction)
        const target = world[s.room].sites
          .filter((i) => visible(s, i) && (i.x - p.x) * this.hero.direction > 30)
          .sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]
        const spark = this.add
          .image(p.x, p.y - 12, 'firefly')
          .setDisplaySize(22, 22)
          .setBlendMode('ADD')
          .setDepth(10)
        this.tweens.add({
          targets: spark,
          x: target?.x ?? p.x + 200 * this.hero.direction,
          y: (target?.y ?? p.y) - 32,
          duration: 490,
          onComplete: () => {
            spark.destroy()
            if (target) toast(target.title)
          },
        })
      } else toast('Rest at the sacred tree to replenish light arrows.')
    }
    if (p.body?.blocked.down) {
      this.walkDistance += (Math.abs(p.body.velocity.x) * dt) / 1000
      if (this.walkDistance > 24) {
        this.walkDistance = 0
        footfall(world[s.room].bg === 'valley')
      }
    }
    this.hero.wind = s.active === 'Vayu'
    if (useGame.getState().energy !== current().energy) useGame.setState({ energy: current().energy })
    this.hero.update(now, dt)
    const remaining = useGame.getState().energy
    if (remaining !== current().energy) save({ energy: remaining })
    if (now - this.lastSave > 700) {
      this.checkpoint()
      this.lastSave = now
      if (s.order === 'Assist' && has(s, 'joined') && current().energy < maxEnergy(s))
        save({ energy: Math.min(maxEnergy(s), current().energy + 2) })
    }
  }
}
