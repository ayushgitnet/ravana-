import Phaser from 'phaser'
import { touch, type Action } from '../systems/input'
import { useGame } from '../../store/game'
import { archerFrame, archerOriginY } from '../animations/archer'
import { PlayerMotion, type PlayerAction, type PlayerState } from '../animations/playerMotion'
import { chime } from '../systems/audio'

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite
  private readonly held = new Set<string>()
  private readonly pressed = new Set<string>()
  private facing = 1
  private dashEnd = 0
  private dashReady = 0
  private groundedAt = -1000
  private jumpAt = -1000
  private readonly motion = new PlayerMotion()
  private lastX: number
  private pose = ''
  private bowLocked = false
  private readonly dust: Phaser.GameObjects.Rectangle[]

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.lastX = x
    this.sprite = scene.physics.add.sprite(x, y, 'archer', 'idle').setOrigin(0.5, archerOriginY).setDepth(6)
    this.dust = Array.from({ length: 5 }, () => scene.add.rectangle(0, 0, 3, 2, 0xb9a276).setDepth(5).setVisible(false))
    this.sprite.setCollideWorldBounds(true)
    const body = this.sprite.body as Phaser.Physics.Arcade.Body
    body.setSize(14, 34).setOffset((archerFrame.width - 14) / 2, archerFrame.height - 34)
    const keyboard = scene.input.keyboard
    const capture = (event: KeyboardEvent) => {
      const codes = Object.values(useGame.getState().settings.bindings)
      return codes.includes(event.code) || ['ArrowLeft', 'ArrowRight'].includes(event.code)
    }
    const down = (event: KeyboardEvent) => {
      if (useGame.getState().paused || useGame.getState().dialogue) return
      if (!capture(event)) return
      event.preventDefault()
      if (!event.repeat) this.pressed.add(event.code)
      this.held.add(event.code)
    }
    const up = (event: KeyboardEvent) => { this.held.delete(event.code) }
    const clear = () => { this.held.clear(); this.pressed.clear(); touch.clear() }
    keyboard?.on('keydown', down)
    keyboard?.on('keyup', up)
    scene.game.events.on(Phaser.Core.Events.BLUR, clear)
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      keyboard?.off('keydown', down)
      keyboard?.off('keyup', up)
      scene.game.events.off(Phaser.Core.Events.BLUR, clear)
      clear()
    })
  }

  interact() { return this.consume('interact') }
  attack() { return this.consume('attack') || this.down('attack') }
  heal() { return this.consume('heal') }
  shield() { return this.consume('shield') }
  get direction() { return this.facing }
  get dashing() { return this.dashEnd > 0 }
  aim(direction: number) { this.facing = direction; this.sprite.setFlipX(direction < 0) }
  action(state: PlayerAction, duration: number) { this.motion.play(state, duration) }
  drawBow(direction: number, duration: number) {
    this.aim(direction)
    this.bowLocked = true
    this.action('bow-draw', duration + 40)
  }
  releaseBow(direction: number) {
    this.aim(direction)
    this.bowLocked = false
    this.action('bow-release', 110)
  }
  cancelBow() { this.bowLocked = false; this.motion.clearBow() }
  cinematic(beat: 'guide' | 'shrine' | 'ending') {
    this.showPose(beat === 'ending' ? 'victory' : beat === 'shrine' ? 'ability' : 'cinematic')
  }

  reset(x: number, y: number) {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body
    body.reset(x, y)
    body.setAllowGravity(true)
    this.groundedAt = this.jumpAt = -1000
    this.dashEnd = 0
    this.lastX = x
    this.bowLocked = false
    this.motion.reset()
  }

  update(now: number, dt: number) {
    const player = this.sprite
    const body = player.body as Phaser.Physics.Arcade.Body
    const grounded = body.blocked.down && body.velocity.y >= 0
    if (grounded && body.velocity.y >= 0) this.groundedAt = now
    if (this.consume('jump')) this.jumpAt = now
    const left = this.down('left') || this.held.has('ArrowLeft')
    const right = this.down('right') || this.held.has('ArrowRight')
    const direction = Number(right) - Number(left)
    const action = this.motion.currentAction
    const anchored = action === 'shield' || action === 'ability' || action === 'recovery'
    if (direction && now >= this.dashEnd && !this.bowLocked && action !== 'bow-release' && !anchored) this.facing = direction
    const state = useGame.getState()
    if (this.consume('dash') && now >= this.dashReady && state.energy >= 25 && !anchored) {
      useGame.setState({ energy: state.energy - 25 })
      this.dashEnd = now + 140
      this.dashReady = now + 650
      body.setVelocityY(0)
    }
    const dashing = now < this.dashEnd
    if (!dashing) this.dashEnd = 0
    body.setAllowGravity(!dashing)
    if (dashing) {
      body.setVelocityX(275 * this.facing)
    } else {
      const desired = anchored ? 0 : direction * (this.bowLocked || this.down('walk') ? 72 : 145)
      const acceleration = grounded ? (direction ? 1250 : 2100) : 1000
      const change = Phaser.Math.Clamp(desired - body.velocity.x, -acceleration * dt / 1000, acceleration * dt / 1000)
      body.setVelocityX(body.velocity.x + change)
      if (!anchored && now - this.jumpAt < 125 && now - this.groundedAt < 105) {
        body.setVelocityY(-375)
        this.jumpAt = this.groundedAt = -1000
        chime('jump')
      }
      if (!this.down('jump') && body.velocity.y < -185 && now - this.groundedAt > 105) {
        body.setVelocityY(body.velocity.y + dt * 0.55)
      }
    }
    player.setFlipX(this.facing < 0).setAlpha(dashing ? 0.72 : 1)
    const travel = player.x - this.lastX
    const pose = this.motion.step(dt, travel, Math.abs(travel) * 1000 / Math.max(dt, 1), body.velocity.y,
      grounded && body.velocity.y >= 0, dashing)
    this.lastX = player.x
    if (pose.landed) this.land()
    this.showPose(pose.state, pose.gait, pose.breath)
    this.pressed.clear()
  }

  private showPose(state: PlayerState, gait = 0, breath = false) {
    const frame = state === 'walk' || state === 'run' ? state + gait : state === 'idle' && breath ? 'breath' : state
    if (this.pose !== frame) {
      this.pose = frame
      this.sprite.setFrame(frame)
    }
  }

  private land() {
    chime('land')
    const scene = this.sprite.scene
    this.dust.forEach((particle, i) => {
      scene.tweens.killTweensOf(particle)
      const offset = i - 2
      particle.setPosition(this.sprite.x + offset * 3, this.sprite.y + archerFrame.feetBelowOrigin - 1)
        .setAlpha(0.55).setVisible(true)
      scene.tweens.add({ targets: particle, x: particle.x + offset * 7, y: particle.y - 4 - Math.abs(offset),
        alpha: 0, duration: 220 + i * 18, onComplete: () => particle.setVisible(false) })
    })
  }

  private down(action: Action) {
    return this.held.has(useGame.getState().settings.bindings[action]) || touch.down(action)
  }

  private consume(action: Action) {
    const tapped = touch.pressed(action)
    return this.pressed.delete(useGame.getState().settings.bindings[action]) || tapped
  }
}
