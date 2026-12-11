import Phaser from 'phaser'
import { touch, type Action } from '../systems/input'
import { useGame } from '../../store/game'
import { archerFrame, archerOriginY } from '../animations/archer'

export class Player {
  readonly sprite: Phaser.Physics.Arcade.Sprite
  private readonly held = new Set<string>()
  private readonly pressed = new Set<string>()
  private facing = 1
  private dashEnd = 0
  private dashReady = 0
  private groundedAt = -1000
  private jumpAt = -1000

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.sprite = scene.physics.add.sprite(x, y, 'archer', 0).setOrigin(0.5, archerOriginY).setDepth(6)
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
  get direction() { return this.facing }
  aim(direction: number) { this.facing = direction; this.sprite.setFlipX(direction < 0) }

  reset(x: number, y: number) {
    const body = this.sprite.body as Phaser.Physics.Arcade.Body
    body.reset(x, y)
    body.setAllowGravity(true)
    this.groundedAt = this.jumpAt = -1000
    this.dashEnd = 0
  }

  update(now: number, dt: number) {
    const player = this.sprite
    const body = player.body as Phaser.Physics.Arcade.Body
    const grounded = body.blocked.down
    if (grounded && body.velocity.y >= 0) this.groundedAt = now
    if (this.consume('jump')) this.jumpAt = now
    const left = this.down('left') || this.held.has('ArrowLeft')
    const right = this.down('right') || this.held.has('ArrowRight')
    const direction = Number(right) - Number(left)
    if (direction && now >= this.dashEnd) this.facing = direction
    const state = useGame.getState()
    if (this.consume('dash') && now >= this.dashReady && state.energy >= 25) {
      useGame.setState({ energy: state.energy - 25 })
      this.dashEnd = now + 140
      this.dashReady = now + 650
      body.setVelocityY(0)
    }
    const dashing = now < this.dashEnd
    body.setAllowGravity(!dashing)
    if (dashing) {
      body.setVelocityX(275 * this.facing)
    } else {
      const weight = Math.min(1, dt * (grounded ? 0.018 : 0.012))
      body.setVelocityX(Phaser.Math.Linear(body.velocity.x, direction * 145, weight))
      if (now - this.jumpAt < 125 && now - this.groundedAt < 105) {
        body.setVelocityY(-375)
        this.jumpAt = this.groundedAt = -1000
      }
      if (!this.down('jump') && body.velocity.y < -185 && now - this.groundedAt > 105) {
        body.setVelocityY(body.velocity.y + dt * 0.55)
      }
    }
    player.setFlipX(this.facing < 0).setAlpha(dashing ? 0.72 : 1)
    if (grounded && Math.abs(body.velocity.x) > 16 && !dashing) player.play('archer-walk', true)
    else player.stop().setFrame(!grounded || dashing ? 5 : 0)
    this.pressed.clear()
  }

  private down(action: Action) {
    return this.held.has(useGame.getState().settings.bindings[action]) || touch.down(action)
  }

  private consume(action: Action) {
    const tapped = touch.pressed(action)
    return this.pressed.delete(useGame.getState().settings.bindings[action]) || tapped
  }
}
