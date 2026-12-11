import Phaser from 'phaser'
import { archerFrame } from '../animations/archer'
import type { Player } from '../entities/Player'
import { forest } from '../levels/forest'
import { stages, type EnemyKind } from '../levels/stages'
import { useGame } from '../../store/game'
import { chime } from './audio'
import { addDiscovery } from './save'

const enemies = {
  stalker: { hp: 2, speed: 51, range: 49, windup: 500, rest: 900, damage: 16, color: 0x765280 },
  caster: { hp: 3, speed: 33, range: 148, windup: 650, rest: 1250, damage: 18, color: 0x46768a },
  guardian: { hp: 8, speed: 57, range: 170, windup: 740, rest: 1000, damage: 24, color: 0x9b4b50 },
} as const

type Enemy = {
  spawn: (typeof stages)[number]['enemies'][number]
  x: number
  hp: number
  facing: number
  attackFacing: number
  windupEnd: number
  readyAt: number
  flashEnd: number
}
type Shot = { on: boolean; x: number; y: number; vx: number; life: number; damage: number; hostile: boolean }

export class Combat {
  private readonly art: Phaser.GameObjects.Graphics
  private readonly foes: Enemy[]
  private readonly shots: Shot[] = Array.from({ length: 36 }, () => ({
    on: false, x: 0, y: 0, vx: 0, life: 0, damage: 0, hostile: false,
  }))
  private clock = 0
  private bowReady = 0
  private healReady = 0
  private wardEnd = 0
  private boostEnd = 0
  private releaseEnd = 0
  private pointerAim: number | null = null

  constructor(private readonly scene: Phaser.Scene, private readonly player: Player,
    private readonly onDamage: (amount: number) => void) {
    const { run } = useGame.getState()
    this.foes = stages[run.stage].enemies.filter(spawn => !run.defeated.includes(spawn.id))
      .map(spawn => ({ spawn, x: spawn.x, hp: enemies[spawn.kind].hp, facing: -1,
        attackFacing: -1, windupEnd: 0, readyAt: 0, flashEnd: 0 }))
    this.art = scene.add.graphics().setDepth(7)
    const aim = (pointer: Phaser.Input.Pointer) => {
      const state = useGame.getState()
      if (pointer.leftButtonDown() && !pointer.wasTouch && !state.paused && !state.dialogue) {
        this.pointerAim = scene.cameras.main.getWorldPoint(pointer.x, pointer.y).x
      }
    }
    scene.input.on('pointerdown', aim)
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.input.off('pointerdown', aim))
  }

  onRespawn() {
    this.wardEnd = this.clock + 1400
    this.pointerAim = null
    for (const shot of this.shots) shot.on = false
  }

  update(delta: number) {
    const dt = Math.min(delta, 40)
    this.clock += dt
    const now = this.clock
    const state = useGame.getState()
    const sprite = this.player.sprite
    const height = sprite.y + archerFrame.feetBelowOrigin
    const boosted = now < this.boostEnd
    const attack = this.player.attack()
    const heal = this.player.heal()
    if ((attack || this.pointerAim !== null) && now >= this.bowReady) {
      const facing = this.pointerAim === null ? this.player.direction : Math.sign(this.pointerAim - sprite.x) || this.player.direction
      this.player.aim(facing)
      this.launch(sprite.x + facing * 14, height - 28, facing * 360, boosted ? 2 : 1, false)
      this.bowReady = now + (boosted ? 160 : 310)
      this.releaseEnd = now + 105
      chime('bow')
    }
    this.pointerAim = null
    if (heal && now >= this.healReady && state.energy >= 40 && state.health < 100) {
      this.healReady = now + 3600
      useGame.setState({ health: Math.min(100, state.health + 35), energy: state.energy - 40 })
      state.notify('healed')
      this.wardEnd = Math.max(this.wardEnd, now + 420)
      chime('shrine')
    }
    this.art.clear()
    if (now < this.releaseEnd) {
      const x = sprite.x + 13 * this.player.direction
      const y = height - 28
      this.art.fillStyle(boosted ? 0xffd65d : 0xfff2be, 0.78)
        .fillTriangle(x - 4, y, x + 4, y - 3, x + 4, y + 3)
    }
    for (const enemy of this.foes) {
      if (enemy.hp > 0) this.updateFoe(enemy, dt, sprite.x, height)
    }
    for (const shot of this.shots) {
      if (!shot.on) continue
      shot.x += shot.vx * dt / 1000
      shot.life -= dt
      if (shot.life <= 0 || shot.x < 0 || shot.x > forest.width) { shot.on = false; continue }
      if (shot.hostile) {
        if (Math.abs(sprite.x - shot.x) < 12 && shot.y > height - 34 && shot.y < height) {
          shot.on = false
          this.hurt(shot.damage)
          continue
        }
      } else {
        const hit = this.foes.find(foe => foe.hp > 0 && Math.abs(foe.x - shot.x) < (foe.spawn.kind === 'guardian' ? 19 : 13)
          && shot.y > forest.floor - (foe.spawn.kind === 'guardian' ? 51 : 38) && shot.y < forest.floor)
        if (hit) {
          shot.on = false
          hit.hp -= shot.damage
          hit.flashEnd = now + 115
          chime('hit')
          if (hit.hp <= 0) {
            const current = useGame.getState()
            current.updateRun(addDiscovery(current.run, 'defeated', hit.spawn.id))
            this.scene.cameras.main.shake(100, 0.0016)
          }
          continue
        }
      }
      this.drawShot(shot)
    }
    for (const enemy of this.foes) if (enemy.hp > 0) this.drawFoe(enemy)
    this.drawGifts()
    if (now < this.wardEnd) {
      this.art.lineStyle(1, 0xf6c96c, 0.38).strokeCircle(sprite.x, height - 24, 24)
    }
    const seconds = Math.max(0, Math.ceil((this.boostEnd - now) / 1000))
    if (seconds !== useGame.getState().boostSeconds) useGame.setState({ boostSeconds: seconds })
  }

  private updateFoe(enemy: Enemy, dt: number, x: number, feet: number) {
    const stats = enemies[enemy.spawn.kind]
    const distance = Math.abs(x - enemy.x)
    const inLane = Math.abs(feet - forest.floor) < 65
    if (enemy.windupEnd) {
      if (this.clock < enemy.windupEnd) return
      enemy.windupEnd = 0
      enemy.readyAt = this.clock + stats.rest
      if (enemy.spawn.kind !== 'stalker') {
        this.launch(enemy.x + enemy.attackFacing * 18, forest.floor - 25,
          enemy.attackFacing * (enemy.spawn.kind === 'guardian' ? 196 : 152), stats.damage, true)
      } else if (distance < stats.range + 4 && Math.sign(x - enemy.x) === enemy.attackFacing && Math.abs(feet - forest.floor) < 26) {
        this.hurt(stats.damage)
      }
      return
    }
    if (inLane && distance <= stats.range) {
      if (this.clock >= enemy.readyAt) {
        enemy.facing = Math.sign(x - enemy.x) || enemy.facing
        enemy.attackFacing = enemy.facing
        enemy.windupEnd = this.clock + stats.windup
      }
      return
    }
    const [left, right] = enemy.spawn.patrol
    if (inLane && distance < 200) enemy.facing = Math.sign(x - enemy.x) || enemy.facing
    else if (enemy.x <= left || enemy.x >= right) enemy.facing = enemy.x <= left ? 1 : -1
    enemy.x = Phaser.Math.Clamp(enemy.x + enemy.facing * stats.speed * dt / 1000, left, right)
  }

  private launch(x: number, y: number, vx: number, damage: number, hostile: boolean) {
    const shot = this.shots.find(entry => !entry.on)
    if (shot) Object.assign(shot, { on: true, x, y, vx, life: hostile ? 1650 : 950, damage, hostile })
  }

  private hurt(damage: number) {
    if (this.clock < this.wardEnd) return
    this.wardEnd = this.clock + 850
    this.onDamage(damage)
  }

  private drawShot({ x, y, vx, damage, hostile }: Shot) {
    const side = Math.sign(vx)
    if (hostile) {
      this.art.fillStyle(0x9b547d, 0.47).fillCircle(x, y, 7)
      this.art.fillStyle(0xeeb5e9).fillCircle(x, y, 3)
    } else {
      this.art.lineStyle(2, damage > 1 ? 0xffd866 : 0xf5eac1).lineBetween(x - side * 12, y, x, y)
      this.art.fillStyle(0xffecae).fillTriangle(x + side * 4, y, x - side * 2, y - 3, x - side * 2, y + 3)
    }
  }

  private drawFoe(enemy: Enemy) {
    const { color, hp } = enemies[enemy.spawn.kind]
    const x = Math.round(enemy.x)
    const y = forest.floor
    const scale = enemy.spawn.kind === 'guardian' ? 1.45 : 1
    const pulse = Math.floor(this.clock / 160) % 2
    const hot = enemy.windupEnd !== 0
    const cloth = this.clock < enemy.flashEnd ? 0xfaf0c1 : color
    const px = (left: number, top: number, width: number, height: number, tint: number) => {
      this.art.fillStyle(tint).fillRect(Math.round(x + left * scale), Math.round(y + top * scale),
        Math.round(width * scale), Math.round(height * scale))
    }
    this.art.fillStyle(0x100e16, 0.6).fillEllipse(x, y, 29 * scale, 6)
    px(-9, -38 + pulse, 18, 17, 0x21192c)
    px(-9, -40 + pulse, 3, 7, cloth)
    px(6, -40 + pulse, 3, 7, cloth)
    px(-12, -43 + pulse, 3, 5, cloth)
    px(9, -43 + pulse, 3, 5, cloth)
    px(-12, -26 + pulse, 24, 12, cloth)
    px(-15, -20 + pulse, 30, 8, 0x392a4e)
    px(-14, -24 + pulse, 5, 3, cloth)
    px(9, -24 + pulse, 5, 3, cloth)
    px(-8, -17, 16, 2, enemy.spawn.kind === 'guardian' ? 0xd4a361 : cloth)
    px(-10, -14, 20, 8, 0x282039)
    px(-10 - pulse, -6, 7, 5, 0x35273c)
    px(4 + pulse, -6, 7, 5, 0x21182b)
    px(enemy.facing > 0 ? 1 : -7, -32 + pulse, 6, 2, hot ? 0xffde9f : 0xd593c5)
    if (enemy.spawn.kind === 'caster') px(enemy.facing * 15 - 1, -27, 3, 22, cloth)
    if (hot) this.art.lineStyle(1, 0xf4bc86, 0.74).strokeCircle(x + 19 * enemy.attackFacing, y - 26, 7)
    this.art.fillStyle(0x1e1727).fillRect(x - 13, y - 53 * scale, 26, 4)
    this.art.fillStyle(hot ? 0xf4bd78 : 0xc67b9c).fillRect(x - 12, y - 53 * scale + 1, 24 * enemy.hp / hp, 2)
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
        notify(heal ? 'healed' : 'boosted')
        chime(heal ? 'shrine' : 'lamp')
      }
    }
  }
}
