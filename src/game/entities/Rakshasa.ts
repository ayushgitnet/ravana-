import {modes} from '../systems/encounters'
import {useGame} from '../../store/game'
import Phaser from 'phaser'
import { rakshasas } from '../config/rakshasas'
import { forest } from '../levels/forest'
import type { stages } from '../levels/stages'

type Spawn = (typeof stages)[number]['enemies'][number]
type Attack = {
  damage: (amount: number) => void
  bolt: (x: number, y: number, velocity: number, damage: number, color: number) => void
}

export class Rakshasa {
  readonly stats: (typeof rakshasas)[keyof typeof rakshasas]
  readonly sprite: Phaser.GameObjects.Sprite
  private readonly doubles: Phaser.GameObjects.Sprite[] = []
  private readonly shadow: Phaser.GameObjects.Ellipse
  x: number
  hp: number
  feet: number = forest.floor
  private facing = -1
  private directionOfAttack = -1
  private shifted = false
  private distanceWalked = 0
  private windupEnd = 0
  private strikeEnd = 0
  private readyAt = 0
  private flashEnd = 0
  private deathAt = 0
  private frame = 'idle'

  constructor(scene: Phaser.Scene, readonly spawn: Spawn) {
    this.stats = rakshasas[spawn.kind]
    this.hp = this.stats.hp
    this.x = spawn.x
    const texture = 'rakshasa-' + spawn.kind
    this.shadow = scene.add.ellipse(this.x, forest.floor, this.stats.halfWidth * 2, 5, 0x151018, 0.55).setDepth(3)
    this.sprite = scene.add.sprite(this.x, this.feet, texture, 'idle').setOrigin(0.5, 1).setDepth(5)
    if(spawn.kind==='forest'||spawn.kind==='armoured')this.sprite.setScale(1/3)
    if(spawn.id==='giant')this.sprite.setScale(2.2)
    if(spawn.id==='ravana')this.sprite.setScale(1.4)
    if(spawn.id==='khara'||spawn.id==='dushana')this.sprite.setScale(1.25)
    if (spawn.kind === 'maya') {
      this.doubles = [-1, 1].map(() => scene.add.sprite(this.x, this.feet, texture, 'windup')
        .setOrigin(0.5, 1).setDepth(4).setTint(0xbd8fdf).setAlpha(0.26).setVisible(false))
    }
  }

  get alive() { return this.hp > 0 }

  hit(now: number, damage: number, projectileDirection: number) {
    if (!this.alive) return 'miss'
    if (this.guarding(now) && projectileDirection === -this.facing) {
      this.flashEnd = now + 95
      return 'block'
    }
    this.hp = Math.max(0, this.hp - damage)
    this.flashEnd = now + 95
    if (this.hp > 0) return 'hit'
    this.deathAt = now
    return 'defeat'
  }

  overlaps(x: number, y: number) {
    return this.alive && Math.abs(x - this.x) < this.stats.halfWidth
      && y > this.feet - this.stats.height + 4 && y < this.feet
  }

  update(now: number, dt: number, playerX: number, playerFeet: number, attack: Attack) {
    if (!this.alive) return
    const kind = this.spawn.kind
    this.shifted = false
    const distance = Math.abs(playerX - this.x)
    const inLane = Math.abs(playerFeet - forest.floor) < 64
    if (kind === 'flying') {
      const altitude = this.windupEnd ? 8 + Math.max(0, this.windupEnd - now) / this.stats.windup * 32
        : now < this.strikeEnd + 225 ? 8 : 27 + Math.sin(now / 260 + this.spawn.x) * 14
      this.feet = forest.floor - altitude
    }

    if (this.windupEnd) {
      if (now < this.windupEnd) return
      this.windupEnd = 0
      this.strikeEnd = now + 170
      this.readyAt = Math.max(now + this.stats.rest*modes[useGame.getState().settings.difficulty].recovery, this.strikeEnd)
      this.strike(playerX, playerFeet, attack)
      return
    }
    if (now < this.strikeEnd) return
    if (inLane && distance <= this.stats.range) {
      if (now >= this.readyAt) {
        this.facing = Math.sign(playerX - this.x) || this.facing
        this.directionOfAttack = this.facing
        this.windupEnd = now + this.stats.windup
      }
      return
    }

    const [left, right] = this.spawn.patrol
    if (inLane && distance < 190 && (kind === 'forest' || kind === 'armoured' || kind === 'flying')) {
      this.facing = Math.sign(playerX - this.x) || this.facing
    } else if (this.x <= left || this.x >= right) this.facing = this.x <= left ? 1 : -1
    const next = Phaser.Math.Clamp(this.x + this.facing * this.stats.speed * dt / 1000, left, right)
    this.shifted = this.x !== next
    this.distanceWalked += Math.abs(next - this.x)
    this.x = next
  }

  private strike(playerX: number, playerFeet: number, attack: Attack) {
    const { kind, patrol } = this.spawn
    const facing = this.directionOfAttack
    const { color, damage, range } = this.stats
    const side = Math.sign(playerX - this.x)
    if(this.spawn.id==='ravana'&&this.hp<=5){
      attack.bolt(this.x+facing*20,forest.floor-14,facing*155,damage,0xff9342)
      if(this.hp<=2)attack.bolt(this.x+facing*44,forest.floor-58,facing*155,damage,0xea94ff)
      return
    }
    if (kind === 'forest' || kind === 'armoured') {
      if (side === facing && Math.abs(playerX - this.x) <= range + 4 && Math.abs(playerFeet - forest.floor) < 25) {
        attack.damage(damage)
      }
      this.x = Phaser.Math.Clamp(this.x + facing * 13, patrol[0], patrol[1])
    } else if (kind === 'flying') {
      attack.bolt(this.x + facing * 17, this.feet - 21, facing * 200, damage, color)
    } else if (kind === 'guardian' && this.hp <= this.stats.hp / 2) {
      attack.bolt(this.x + 22, forest.floor - 13, 187, damage, color)
      attack.bolt(this.x - 22, forest.floor - 13, -187, damage, color)
    } else {
      attack.bolt(this.x + facing * 17, forest.floor - 26, facing * (kind === 'guardian' ? 181 : 148), damage, color)
      if (kind === 'elite') attack.bolt(this.x + facing * 35, forest.floor - 65, facing * 158, damage, color)
    }
  }

  private guarding(now: number) {
    return this.spawn.kind === 'armoured' && !this.windupEnd && now >= this.readyAt
  }

  render(art: Phaser.GameObjects.Graphics, now: number) {
    if (!this.alive && !this.sprite.visible) return
    if(this.alive&&this.spawn.id==='ravana'){
      const color=this.hp>5?0xffc65e:this.hp>2?0xfe723c:0xd585ff
      for(let i=-4;i<=4;i++){
        const x=this.x+i*17,y=this.feet-112+Math.abs(i)*7+Math.sin(now/260+i)*3
        art.fillStyle(color,.35).fillCircle(x,y,12)
        art.fillStyle(0x412538).fillCircle(x,y,8)
        art.fillStyle(color).fillTriangle(x-8,y-5,x,y-21,x+8,y-5).fillRect(x-6,y-2,4,2).fillRect(x+2,y-2,4,2)
      }
    }
    this.shadow.setPosition(Math.round(this.x), forest.floor)
    if (!this.alive) {
      const progress = Math.min(1, (now - this.deathAt) / 360)
      this.shadow.setAlpha(1 - progress)
      this.sprite.setPosition(Math.round(this.x), Math.round(this.feet - progress * 12))
        .setVisible(progress < 1).setAlpha(1 - progress).setTint(0xf6d29c)
      this.doubles.forEach(copy => copy.setVisible(false))
      this.setFrame('defeat')
      for (let i = 0; i < 5 && progress < 1; i++) {
        art.fillStyle(this.stats.color, 1 - progress)
          .fillRect(this.x + (i - 2) * progress * 17, this.feet - 37 - progress * (8 + 6 * i), 2, 2)
      }
      return
    }

    const hot = this.windupEnd !== 0
    const attacking = now < this.strikeEnd
    const gait = this.spawn.kind === 'flying' ? now / 150 : this.distanceWalked / 7
    const frame = hot ? 'windup' : attacking ? 'strike' : now < this.readyAt && !this.shifted ? 'recover'
      : this.shifted || this.spawn.kind === 'flying' ? 'move' + (Math.floor(gait) % 2)
        : Math.floor(now / 480) % 4 === 2 ? 'breath' : 'idle'
    this.setFrame(frame)
    this.sprite.setPosition(Math.round(this.x), Math.round(this.feet)).setFlipX(this.facing < 0)
    if (now < this.flashEnd) this.sprite.setTint(0xffdf9a)
    else if (this.sprite.isTinted) this.sprite.clearTint()
    const showDoubles = hot || attacking
    this.doubles.forEach((copy, i) => {
      copy.setPosition(this.x + (i === 0 ? -1 : 1) * 32, this.feet)
        .setFlipX(this.facing < 0).setVisible(showDoubles)
    })
    const y = this.feet - this.stats.height - 6
    art.fillStyle(0x1c161e, 0.9).fillRect(this.x - 15, y, 30, 5)
    art.fillStyle(this.stats.color).fillRect(this.x - 14, y + 1, 28 * this.hp / this.stats.hp, 2)
    if (this.guarding(now)) {
      art.lineStyle(1, this.stats.color, 0.65).lineBetween(this.x + 16 * this.facing, this.feet - 35,
        this.x + 21 * this.facing, this.feet - 25)
    }
    if (this.spawn.kind === 'elite') {
      art.lineStyle(1, this.stats.color, hot ? 0.56 : 0.22).strokeEllipse(this.x, this.feet - 24, 49, 62)
    }
    if (hot) {
      const progress = 1 - Math.max(0, this.windupEnd - now) / this.stats.windup
      const x = this.x + (this.stats.halfWidth + 7) * this.directionOfAttack
      art.lineStyle(1, this.stats.color, 0.86).strokeCircle(x, this.feet - 27, 7 - progress * 4)
      art.fillStyle(this.stats.color, 0.65).fillRect(this.x - 13, y + 5, 26 * progress, 1)
    }
  }

  private setFrame(frame: string) {
    if (this.frame !== frame) {
      this.frame = frame
      this.sprite.setFrame(frame)
    }
  }
}
