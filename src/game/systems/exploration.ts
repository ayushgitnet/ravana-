import type Phaser from 'phaser'
import { archerOriginY } from '../animations/archer'
import type { Player } from '../entities/Player'
import { search, type Trial } from '../levels/search'
import { forest, sanctuary, terraces } from '../levels/forest'
import { stages } from '../levels/stages'
import type { Run } from './save'
import { useGame } from '../../store/game'
import { chime } from './audio'
import { tell, events, chapters, type Line } from '../story'

export const blessings = [
  ['◈', 'Dharma Kavach', 'Ward for six seconds', 20],
  ['≋', 'Vayu', 'Higher jumps for ten seconds', 25],
  ['✹', 'Agni', 'Kindle a nearby lamp', 20],
  ['❀', 'Varuna', 'Raise water steps at river gaps', 25],
  ['☀', 'Celestial Radiance', 'Dissolve nearby hostile magic', 30],
  ['✧', 'Sanjeevani', 'Restore 50 health once per stage', 40],
  ['◉', 'Divya Drishti', 'Reveal the veiled path', 25],
  ['✦', 'Hanuman', 'Call Hanuman to lift paired seals', 30],
] as const
export function unlocked(run: Run, i: number) {
  if (i === 7) return run.stage >= 13
  if (i === 6) return run.sight
  if (i === 5) return run.motes.length >= 2 && !run.recovered
  if (i === 4) return run.stage >= 1
  if (i === 3) return run.shrine
  if (i === 2) return run.motes.length > 0
  return run.accepted
}
export function lampHint(r: Run, id: string, active: number[]): Line | undefined {
  if (!r.accepted) return ['Speak to the sage at the start first.', 'पहले आरंभ में ऋषि से बात करें।']
  if (r.stage === 1 && id === 'watch' && !r.lamps.includes('cascade')) return chapters[1].hint
  if (r.stage === 2 && id === 'sanctum' && !active[6]) return chapters[2].hint
  const hint = chapters[r.stage].hint
  if (r.stage >= 3 && stages[r.stage].lamps[r.lamps.length]?.id !== id) return hint
  if (r.stage >= 10) {
    const trial = search[r.stage - 10].sites[r.lamps.length]?.[0]
    const power: Partial<Record<Trial, number>> = {
      ward: 0,
      wind: 1,
      fire: 2,
      water: 3,
      light: 4,
      sight: 6,
      friend: 7,
    }
    const required = power[trial]
    if (required !== undefined && !active[required]) return hint
    if ((trial === 'spark' || trial === 'herb' || trial === 'stone') && r.motes.length <= r.lamps.length)
      return hint
  }
  if (r.stage === 3 && !active[id === 'water' ? 3 : 2]) return hint
  if (r.stage === 4 && r.motes.length < 3) return hint
  if ((r.stage === 5 || r.stage === 9) && !active[6]) return hint
  if (r.stage === 6 && (r.motes.length <= r.lamps.length || (id === 'crown' && !active[0]))) return hint
}
export function readyForGate(r: Run) {
  return r.accepted && r.shrine
}

const restingSurfaces: readonly (readonly number[])[] = [
  ...forest.ledges,
  ...terraces,
  ...forest.ground.map(([a, b]) => [a, b, forest.floor]),
  [sanctuary, sanctuary + 576, forest.floor],
]

export function restingPlace(x: number, feet: number, flip: boolean, surfaces = restingSurfaces) {
  const surface = surfaces.find(([a, b, y]) => Math.abs(y - feet) < 3 && x >= a - 7 && x <= b + 7)
  if (!surface) return
  const [a, b, y] = surface
  const offset = flip ? 34 : -34
  const near = x + offset
  const other = x - offset
  const side = near < a + 5 || near > b - 5 ? other : near
  return { x: Math.max(a + 5, Math.min(side, b - 5)), y: y - 19 }
}

export class CompanionController {
  private figure: Phaser.GameObjects.Sprite
  private stride = 0
  private lastMove = 0
  private trail: { x: number; y: number; flip: boolean }[] = []
  constructor(scene: Phaser.Scene, hero: Player, private surfaces = restingSurfaces) {
    if (useGame.getState().run.stage === 0) {
      this.figure = scene.add
        .sprite(hero.sprite.x - 34, hero.sprite.y, 'brother', '7')
        .setOrigin(0.5, 0.68)
        .setScale(0.118)
        .setDepth(4)
      return
    }
    this.figure = scene.add
      .sprite(hero.sprite.x - 32, hero.sprite.y, 'lakshman', 'idle')
      .setOrigin(0.5, archerOriginY)
      .setDepth(4)
  }
  update(hero: Player, time: number) {
    if (hero.hanuman || hero.lakshman) {
      this.figure.setVisible(false)
      return
    }
    this.figure.setVisible(true)
    const p = hero.sprite,
      f = this.figure
    if ([5, 7, 10, 11, 26].includes(useGame.getState().run.stage)) {
      f.setVisible(p.x > 390)
    }
    const last = this.trail.at(-1)
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 3) {
      this.trail.push({ x: p.x, y: p.y, flip: p.flipX })
    }
    if (Math.abs(f.x - p.x) > 175 || f.y > 285) {
      this.trail = []
      f.setPosition(p.x - 34, p.y)
    }
    const step = this.trail.length > 9 ? this.trail.shift() : undefined
    if (f.texture.key === 'brother') {
      const target = this.trail.length > 0 ? this.trail[0] : undefined
      const change = step ? Math.abs(step.x - f.x) : 0
      if (step) {
        this.stride += Math.min(12, change)
        this.lastMove = time
        f.setPosition(step.x, step.y).setFlipX(step.flip)
      }
      // A distance-only trail freezes mid-jump when its leader stops moving.
      if (!step && time - this.lastMove > 80 && p.body?.blocked.down && Math.abs(p.body.velocity.x) < 8) {
        const rest = restingPlace(p.x, p.y + 19, p.flipX,this.surfaces)
        if (rest) {
          const k = 1 - Math.exp(-Math.min(70, f.scene.game.loop.delta) / 65)
          f.setPosition(f.x + (rest.x - f.x) * k, f.y + (rest.y - f.y) * k)
          if (Math.hypot(f.x - rest.x, f.y - rest.y) < 1) {
            f.setPosition(rest.x, rest.y)
            this.trail.length = 0
          }
        }
      }
      const air = target && Math.abs(target.y - f.y) > 1.25 && Math.abs(p.y - f.y) > 1.25
      const n = air ? 6 : time - this.lastMove < 90 ? Math.floor(this.stride / 9) % 6 : 7
      const scale = n === 7 ? 0.118 : 0.128
      f.setFrame(String(n)).setScale(scale)
      f.setOrigin(
        [179, 174, 186, 192, 188, 186, 181, 195][n] / 384,
        ([440, 440, 447, 438, 503, 489, 458, 514][n] - 19 / scale) / f.height,
      )
      return
    }
    if (step) f.setPosition(step.x, step.y).setFlipX(step.flip)
    f.setScale(1, 1 + 0.023 * Math.sin(time / (step ? 40 : 330))).setAngle(step ? (step.flip ? -5 : 5) : 0)
  }
  station(x:number,y:number,visible=true){
    this.trail=[]
    this.figure.setVisible(visible).setPosition(x,y-19).setFrame('7').setOrigin(.5,(514-19/.118)/540).setScale(.118)
  }
  assist(x: number, y: number) {
    const f = this.figure
    if (f.texture.key === 'brother') return
    f.scene.tweens.add({ targets: f, x: x - 26, y: y - 26, duration: 300, ease: 'Sine.easeOut', yoyo: true })
  }
}

export class DivineAbilityManager {
  remaining = Array<number>(8).fill(0)
  private spans: Phaser.GameObjects.Image[] = []
  private steps: Phaser.GameObjects.Rectangle[] = []
  constructor(
    private scene: Phaser.Scene,
    private hero: Player,
    platforms: Phaser.Physics.Arcade.StaticGroup,
  ) {
    const { run } = useGame.getState()
    const ground = stages[run.stage].ground
    const gaps = ground.slice(1).map(([a], i) => (a + ground[i][1]) / 2)
    for (const x of gaps) {
      const step = scene.add.rectangle(x, 252, 174, 7, 0x66e4ff, 0.72).setDepth(3).setVisible(false)
      if (run.stage === 0) {
        step.setAlpha(0)
        this.spans.push(
          scene.add
            .image(x, 249, 'ledge')
            .setOrigin(0.5, 0.22)
            .setDisplaySize(174, 46)
            .setTint(0x72edff)
            .setAlpha(0.8)
            .setVisible(false)
            .setDepth(3),
        )
      }
      platforms.add(step)
      ;(step.body as Phaser.Physics.Arcade.StaticBody).enable = false
      this.steps.push(step)
    }
  }
  update(dt: number) {
    this.remaining.forEach((n, i) => (this.remaining[i] = Math.max(0, n - dt)))
    for (const step of this.steps) {
      const run = useGame.getState().run
      const built = run.stage === 22 && this.steps.indexOf(step) < run.lamps.length
      step.setVisible(built || this.remaining[3] > 0)
      if (built) step.setFillStyle(0xdca761)
      ;(step.body as Phaser.Physics.Arcade.StaticBody).enable = step.visible
    }
    this.spans.forEach((span) => span.setVisible(this.remaining[3] > 0))
    const power = useGame.getState().activePower
    if (power !== null && !this.remaining[power]) useGame.setState({ activePower: null })
    this.hero.wind = this.remaining[1] > 0
  }
  cast(i: number) {
    const s = useGame.getState(),
      [symbol, name, , cost] = blessings[i]
    if (!unlocked(s.run, i) || s.energy < cost) return false
    useGame.setState({ energy: s.energy - cost, activePower: i })
    if (i === 5) {
      s.updateRun({ ...s.run, recovered: true })
      useGame.setState({ health: Math.min(100, s.health + 50) })
    }
    this.remaining[i] = [6000, 10000, 10000, 12000, 6000, 0, 20000, 12000][i]
    this.hero.action('ability', 350)
    const { x, y } = this.hero.sprite
    const text = this.scene.add
      .text(x, y - 46, symbol + ' ' + name, {
        font: 'bold 13px Georgia',
        color: '#fff5ad',
        stroke: '#34211b',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(10)
    this.scene.tweens.add({ targets: text, y: y - 82, alpha: 0, duration: 1700, onComplete: () => text.destroy() })
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8
      const dot = this.scene.add.circle(x, y, 2, 0xffd456).setDepth(9)
      this.scene.tweens.add({
        targets: dot,
        x: x + Math.cos(a) * 48,
        y: y + Math.sin(a) * 48,
        alpha: 0,
        duration: 650,
        onComplete: () => dot.destroy(),
      })
    }
    chime('gate')
    return true
  }
}
export function acceptQuest() {
  const s = useGame.getState(),
    r = s.run
  const sight = r.sight || (r.stage === 2 && r.motes.length > 0)
  s.updateRun({ ...r, accepted: true, sight })
  tell(sight && !r.sight ? events.sight : chapters[r.stage].hint, true)
}
