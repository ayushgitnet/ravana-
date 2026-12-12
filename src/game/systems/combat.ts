import {events,tell} from '../story'
import Phaser from 'phaser'
import { archerFrame, bowNock } from '../animations/archer'
import { arrowRules } from '../config/arrows'
import type { Player } from '../entities/Player'
import { Rakshasa } from '../entities/Rakshasa'
import { forest } from '../levels/forest'
import { stages } from '../levels/stages'
import { useGame } from '../../store/game'
import { chime } from './audio'
import { BowCycle, bowTiming } from './bowCycle'
import { addDiscovery, finishEnemy, regenerateArrow, spendArrow } from './save'

type Shot = { on: boolean; x: number; y: number; vx: number; vy: number; life: number; damage: number; hostile: boolean; color: number }

export class Combat {
  private readonly art: Phaser.GameObjects.Graphics
  private readonly foes: Rakshasa[]
  private readonly shots: Shot[] = Array.from({ length: 36 }, () => ({
    on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, damage: 0, hostile: false, color: 0,
  }))
  private readonly bow = new BowCycle()
  private readonly enemyAttack = {
    damage: (amount: number) => this.hurt(amount),
    bolt: (x: number, y: number, vx: number, damage: number, color: number) => this.launch(x, y, vx, 0, damage, true, color),
  }
  private clock = 0
  private shieldReady = 0
  private quiverReady = 0
  private warningReady = 0
  private healReady = 0
  private wardEnd = 0
  private boostEnd = 0
  private releaseEnd = 0
  private releaseDirection = 1
  private postureUntil = 0
  private guardHintAt = 0
  private pitch = 0
  private pointerAim: Phaser.Math.Vector2 | null = null

  constructor(private readonly scene: Phaser.Scene, private readonly player: Player,
    private readonly onDamage: (amount: number) => void) {
    const { run } = useGame.getState()
    this.foes = stages[run.stage].enemies.filter(spawn => !run.defeated.includes(spawn.id))
      .map(spawn => new Rakshasa(scene, spawn))
    this.art = scene.add.graphics().setDepth(7)
    const aim = (pointer: Phaser.Input.Pointer) => {
      const state = useGame.getState()
      if (pointer.leftButtonDown() && !pointer.wasTouch && !state.wheel && !state.paused && !state.dialogue) {
        this.pointerAim = scene.cameras.main.getWorldPoint(pointer.x, pointer.y)
      }
    }
    scene.input.on('pointerdown', aim)
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.input.off('pointerdown', aim))
  }

  onRespawn() {
    this.wardEnd = this.clock + 1400
    this.releaseEnd = 0
    this.cancelBow()
    for (const shot of this.shots) shot.on = false
  }

  cancelBow() {
    this.bow.cancel()
    this.player.cancelBow()
    this.pointerAim = null
  }

  update(delta: number, radiant=false) {
    const dt = Math.min(delta, 40)
    this.clock += dt
    const sprite = this.player.sprite
    this.regenerateQuiver()
    this.updateActions()
    this.art.clear()

    for (const enemy of this.foes) {
      enemy.update(this.clock, dt, sprite.x, sprite.y + archerFrame.feetBelowOrigin, this.enemyAttack)
    }
    for (const shot of this.shots) {
      if(radiant&&shot.hostile&&Math.abs(shot.x-sprite.x)<130)shot.on=false
      if (!shot.on) continue
      this.advanceShot(shot, dt)
      if (shot.on) this.drawShot(shot)
    }
    for (const enemy of this.foes) enemy.render(this.art, this.clock)
    this.drawGifts()

    const feet = sprite.y + archerFrame.feetBelowOrigin
    if (this.clock < this.releaseEnd) {
      const x = sprite.x + bowNock.forward * this.releaseDirection
      const y = feet - bowNock.aboveFeet
      this.art.fillStyle(this.clock < this.boostEnd ? 0xffd65d : 0xfff2be, 0.78)
        .fillTriangle(x - 4, y, x + 4, y - 3, x + 4, y + 3)
    }
    if (this.clock < this.wardEnd) {
      this.art.lineStyle(1, 0xf6c96c, 0.48).strokeCircle(sprite.x, feet - 24, 24)
    }
    const seconds = Math.max(0, Math.ceil((this.boostEnd - this.clock) / 1000))
    if (seconds !== useGame.getState().boostSeconds) useGame.setState({ boostSeconds: seconds })
  }

  private regenerateQuiver() {
    const state = useGame.getState()
    if (!state.run.akshayaTarkash || state.run.arrows >= arrowRules.akshaya.reserve) {
      this.quiverReady = 0
      return
    }
    if (!this.quiverReady) this.quiverReady = this.clock + arrowRules.akshaya.interval
    if (this.clock >= this.quiverReady) {
      state.updateRun(regenerateArrow(state.run))
      this.quiverReady = this.clock + arrowRules.akshaya.interval
    }
  }

  private updateActions() {
    const now = this.clock
    const state = useGame.getState()
    const attack = this.player.attack()
    const heal = this.player.heal()
    const shield = this.player.shield()
    if(useGame.getState().wheel)return
    if (this.player.dashing && this.bow.drawing) this.cancelBow()
    if (shield && now >= this.shieldReady && state.energy >= 20) {
      this.cancelBow()
      this.shieldReady = now + 1500
      this.postureUntil = now + 550
      this.wardEnd = Math.max(this.wardEnd, now + 550)
      useGame.setState({ energy: state.energy - 20 })
      this.player.action('shield', 550)
      chime('shield')
    } else if (heal && now >= this.healReady && state.energy >= 40 && state.health < 100) {
      this.cancelBow()
      this.healReady = now + 3600
      this.postureUntil = now + 420
      useGame.setState({ health: Math.min(100, state.health + 35), energy: state.energy - 40 })
      state.notify('healed')
      this.wardEnd = Math.max(this.wardEnd, now + 420)
      this.player.action('ability', 420)
      chime('shrine')
    } else if (!this.player.dashing && now >= this.postureUntil && (attack || this.pointerAim)) {
      this.drawBow()
    }
    this.pointerAim = null
    const released = this.bow.release(now)
    if (released !== null) this.releaseArrow(released)
  }

  private drawBow() {
    const now = this.clock
    const state = useGame.getState()
    if (!this.player.hanuman&&!state.run.arrows) {
      if (now >= this.warningReady) {
        this.warningReady = now + 2200
        state.notify('noArrows')
      }
      return
    }
    const { x, y } = this.player.sprite
    const target = this.pointerAim
    const facing = target ? Math.sign(target.x - x) || this.player.direction : this.player.direction
    const timing = now < this.boostEnd ? bowTiming.sunfire : bowTiming.standard
    if (!this.bow.begin(now, facing, timing)) return
    const fromY = y + archerFrame.feetBelowOrigin - bowNock.aboveFeet
    this.pitch = target ? Phaser.Math.Clamp((target.y - fromY) / Math.max(55, Math.abs(target.x - x)), -0.57, 0.40) : 0
    this.player.drawBow(facing, timing.draw)
    chime('draw')
  }

  private releaseArrow(facing: number) {
    const state = useGame.getState()
    const sprite = this.player.sprite
    const boosted = this.clock < this.boostEnd
    const y = sprite.y + archerFrame.feetBelowOrigin - bowNock.aboveFeet
    const speed = 360 / Math.hypot(1, this.pitch)
    if ((!state.run.arrows&&!this.player.hanuman) || !this.launch(sprite.x + facing * bowNock.forward, y, facing * speed,
      this.pitch * speed, boosted ? 2 : 1, false, boosted||this.player.hanuman ? 0xffd866 : 0xf5eac1)) {
      this.player.cancelBow()
      return
    }
    if(!this.player.hanuman)state.updateRun(spendArrow(state.run))
    this.player.releaseBow(facing)
    this.releaseEnd = this.clock + 105
    this.releaseDirection = facing
    chime('bow')
  }

  private launch(x: number, y: number, vx: number, vy: number, damage: number, hostile: boolean, color: number) {
    const shot = this.shots.find(entry => !entry.on)
    if (!shot) return false
    Object.assign(shot, { on: true, x, y, vx, vy, life: hostile ? 1720 : 970, damage, hostile, color })
    return true
  }

  private advanceShot(shot: Shot, dt: number) {
    shot.life -= dt
    if (shot.life <= 0) { shot.on = false; return }
    const steps = Math.max(1, Math.ceil(dt / 14))
    for (let i = 0; i <= steps && shot.on; i++) {
      if (i > 0) {
        shot.x += shot.vx * dt / (steps * 1000)
        shot.y += shot.vy * dt / (steps * 1000)
      }
      if (shot.x < 0 || shot.x > forest.width || shot.y < 0 || shot.y >= forest.floor) {
        shot.on = false
      } else if (shot.hostile) {
        const sprite = this.player.sprite
        const feet = sprite.y + archerFrame.feetBelowOrigin
        if (Math.abs(sprite.x - shot.x) < 12 && shot.y > feet - 35 && shot.y < feet) {
          shot.on = false
          this.hurt(shot.damage)
        }
      } else {
        const hit = this.foes.find(foe => foe.overlaps(shot.x, shot.y))
        if (!hit) continue
        shot.on = false
        const result = hit.hit(this.clock, shot.damage, Math.sign(shot.vx))
        chime(result === 'block' ? 'shield' : 'hit')
        if (result === 'block' && this.clock >= this.guardHintAt) {
          useGame.getState().notify('guarded')
          this.guardHintAt = this.clock + 2400
        }
        if (result === 'defeat') {
          const current = useGame.getState()
          current.updateRun(finishEnemy(current.run, hit.spawn.id, hit.stats.tier))
          if(!useGame.getState().settings.reduced)this.scene.cameras.main.shake(100, 0.0016)
        }
      }
    }
  }

  private hurt(damage: number) {
    if (this.clock < this.wardEnd) return
    this.wardEnd = this.clock + 850
    this.postureUntil = this.clock + 220
    this.cancelBow()
    this.player.action('recovery', 220)
    this.onDamage(damage)
  }

  private drawShot({ x, y, vx, vy, color, hostile }: Shot) {
    if (hostile||this.player.hanuman) {
      this.art.fillStyle(color, 0.45).fillCircle(x, y, 6)
      this.art.fillStyle(color).fillCircle(x, y, 2)
      return
    }
    const length = Math.hypot(vx, vy)
    const dx = vx / length
    const dy = vy / length
    this.art.lineStyle(2, color).lineBetween(x - dx * 12, y - dy * 12, x, y)
    this.art.fillStyle(0xffecae).fillTriangle(x + dx * 4, y + dy * 4,
      x - dx * 2 + dy * 3, y - dy * 2 - dx * 3, x - dx * 2 - dy * 3, y - dy * 2 + dx * 3)
  }

  private drawGifts() {
    const { run, health, notify, updateRun } = useGame.getState()
    const sprite = this.player.sprite
    for (const gift of stages[run.stage].gifts) {
      if (run.gifts.includes(gift.id)) continue
      const y = gift.y + Math.sin(this.clock / 280) * 3
      const heal = gift.kind === 'heal'
      const color = heal ? 0x8ee1b1 : 0xffc052
      this.art.fillStyle(color, 0.27).fillCircle(gift.x, y, 10)
      if (heal) {
        this.art.fillStyle(color).fillRect(gift.x - 1, y - 5, 3, 11).fillRect(gift.x - 5, y - 1, 11, 3)
      } else {
        this.art.fillStyle(color).fillTriangle(gift.x, y - 8, gift.x - 5, y + 2, gift.x + 5, y + 2)
        this.art.fillStyle(color).fillTriangle(gift.x, y + 8, gift.x - 5, y + 2, gift.x + 5, y + 2)
      }
      if (heal && health >= 100) continue
      if (Math.abs(sprite.x - gift.x) < 15 && Math.abs(sprite.y - gift.y) < 21) {
        const current = useGame.getState()
        updateRun(addDiscovery(current.run, 'gifts', gift.id))
        if (heal) useGame.setState({ health: Math.min(100, current.health + 50) })
        else this.boostEnd = this.clock + 8000
        if(heal)tell(events.herb)
        notify(heal ? 'healed' : 'boosted')
        chime(heal ? 'shrine' : 'lamp')
      }
    }
  }
}
