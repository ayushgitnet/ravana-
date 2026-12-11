import Phaser from 'phaser'
import backdrop from '../../assets/dandakaranya.png'
import princes from '../../assets/forest-princes.png'
import ramPoses from '../../assets/shri-ram-poses.png'
import rakshasaRoster from '../../assets/rakshasa-roster.png'
import rakshasaActions from '../../assets/rakshasa-actions.png'
import { useGame, type Prompt } from '../../store/game'
import { archerFrame, archerOriginY, makeArcher } from '../animations/archer'
import { installRakshasaArt } from '../animations/rakshasaAtlas'
import { viewport } from '../config/viewport'
import { Player } from '../entities/Player'
import { forest } from '../levels/forest'
import { stages } from '../levels/stages'
import { Combat } from '../systems/combat'
import { altar, drawChest, drawForest, drawGate } from '../levels/forestArt'
import { chime, forestMusic, stopMusic } from '../systems/audio'
import { addDiscovery, advanceRun, gateReady, openSupply, refillAtShrine } from '../systems/save'

type Landmark = { x: number; y: number; prompt: Prompt; activate: () => void; available?: () => boolean }

export class ForestScene extends Phaser.Scene {
  private player!: Player
  private combat!: Combat
  private stageIndex = 0
  private gateLight!: (ready: boolean) => void
  private transitioning = false
  private playerShadow!: Phaser.GameObjects.Ellipse
  private regenAt = 0
  private landmarks: Landmark[] = []
  private motes: { id: string; x: number; y: number; sprite: Phaser.GameObjects.Image }[] = []

  constructor() { super('dandakaranya') }

  preload() {
    if (!this.textures.exists('forest')) this.load.image('forest', backdrop)
    if (!this.textures.exists('lakshman')) this.load.image('forest-princes', princes)
    if (!this.textures.exists('archer')) this.load.image('archer-poses', ramPoses)
    if (!this.textures.exists('rakshasa-forest')) {
      this.load.image('rakshasa-roster', rakshasaRoster)
      this.load.image('rakshasa-actions', rakshasaActions)
    }
  }

  create() {
    const state = useGame.getState()
    this.stageIndex = state.run.stage
    this.transitioning = false
    const stage = stages[this.stageIndex]
    this.physics.world.setBounds(0, 0, forest.width, viewport.height, true, true, false, false)
    this.cameras.main.setBounds(0, 0, forest.width, viewport.height)
    drawForest(this, stage)
    makeArcher(this, 'archer')
    makeArcher(this, 'lakshman')
    installRakshasaArt(this)
    for (const source of ['forest-princes', 'archer-poses', 'rakshasa-roster', 'rakshasa-actions']) {
      if (this.textures.exists(source)) this.textures.remove(source)
    }
    if (this.stageIndex === 0) {
      this.add.ellipse(forest.guide, forest.floor - 1, 23, 5, 0x181611, 0.55).setDepth(3)
      this.add.sprite(forest.guide, forest.floor - archerFrame.feetBelowOrigin, 'lakshman', 'idle')
        .setOrigin(0.5, archerOriginY).setDepth(4).setFlipX(true)
    }
    this.player = new Player(this, state.run.shrine ? stage.shrine : forest.start,
      forest.floor - archerFrame.feetBelowOrigin)
    this.playerShadow = this.add.ellipse(0, 0, 23, 5, 0x181611, 0.55).setDepth(5).setVisible(false)
    const ground = this.physics.add.staticGroup()
    for (const [left, right] of stage.ground) {
      const block = this.add.rectangle((left + right) / 2, forest.floor + 36, right - left, 72).setVisible(false)
      ground.add(block)
    }
    this.physics.add.collider(this.player.sprite, ground)
    const platforms = this.physics.add.staticGroup()
    for (const [left, right, y] of stage.ledges) {
      const platform = this.add.rectangle((left + right) / 2, y + 6, right - left, 12).setVisible(false)
      platforms.add(platform)
    }
    this.physics.add.collider(this.player.sprite, platforms, undefined, (player, platform) => {
      const body = (player as Phaser.Physics.Arcade.Sprite).body as Phaser.Physics.Arcade.Body
      const ledge = platform as Phaser.GameObjects.Rectangle
      const top = ledge.y - ledge.height / 2
      return body.velocity.y >= 0 && body.prev.y + body.height <= top + 4
    })
    this.cameras.main.startFollow(this.player.sprite, true, 0.11, 1, -44, 0).fadeIn(550, 14, 20, 14)

    this.combat = new Combat(this, this.player, amount => this.takeDamage(amount))
    const shrine = altar(this, stage.shrine, forest.floor, true)
    this.gateLight = drawGate(this, stage.gate)
    shrine(state.run.shrine)
    this.gateLight(gateReady(state.run))
    this.landmarks = [
      { x: stage.shrine, y: forest.floor, prompt: 'shrine', activate: () => {
        const current = useGame.getState()
        const stocked = refillAtShrine({ ...current.run, shrine: true })
        const stored = current.updateRun(stocked)
        current.notify(stored ? (stocked.arrows > current.run.arrows ? 'restocked' : 'saved') : 'saveFailed')
        shrine(true)
        useGame.setState({ health: 100, energy: 100 })
        if (!current.run.shrine && this.stageIndex === 0) useGame.setState({ dialogue: 'shrine' })
        chime('shrine')
      }},
      { x: stage.gate, y: forest.floor, prompt: 'gate', activate: () => {
        const current = useGame.getState()
        if (!gateReady(current.run)) { current.notify('locked'); return }
        chime('gate')
        if (this.stageIndex === stages.length - 1) {
          useGame.setState({ dialogue: 'ending' })
          return
        }
        this.transitioning = true
        const stored = current.updateRun(advanceRun(current.run))
        useGame.setState({ health: 100, energy: 100, boostSeconds: 0, prompt: null, notice: null })
        if (!stored) current.notify('saveFailed')
        this.scene.restart()
      }},
    ]
    if (this.stageIndex === 0) this.landmarks.push({ x: forest.guide, y: forest.floor, prompt: 'guide',
      activate: () => useGame.setState({ dialogue: 'guide' }) })
    for (const supply of stage.supplies) {
      const chest = drawChest(this, supply.x, state.run.chests.includes(supply.id))
      this.landmarks.push({ x: supply.x, y: forest.floor, prompt: 'chest',
        available: () => !useGame.getState().run.chests.includes(supply.id),
        activate: () => {
          const current = useGame.getState()
          const next = openSupply(current.run, supply.id)
          if (next === current.run) { current.notify('fullQuiver'); return }
          const stored = current.updateRun(next)
          chest(true)
          current.notify(stored ? 'restocked' : 'saveFailed')
          chime('arrows')
        } })
    }
    for (const lamp of stage.lamps) {
      const light = altar(this, lamp.x, lamp.y)
      light(state.run.lamps.includes(lamp.id))
      this.landmarks.push({ x: lamp.x, y: lamp.y, prompt: 'light', activate: () => {
        const current = useGame.getState()
        const run = addDiscovery(current.run, 'lamps', lamp.id)
        if (run === current.run) return
        const stored = current.updateRun(run)
        current.notify(stored ? 'lamp' : 'saveFailed')
        light(true)
        this.gateLight(gateReady(run))
        chime('lamp')
      }})
    }
    if (!this.textures.exists('forest-mote')) {
      const dot = this.add.graphics()
      dot.fillStyle(0xeec36e, 0.18).fillCircle(5, 5, 5)
      dot.fillStyle(0xffd782, 0.9).fillCircle(5, 5, 2)
      dot.generateTexture('forest-mote', 10, 10)
      dot.destroy()
    }
    this.motes = stage.motes.filter(mote => !state.run.motes.includes(mote.id)).map(mote => {
      const sprite = this.add.image(mote.x, mote.y, 'forest-mote').setDepth(5).setScale(1.7)
      this.tweens.add({ targets: sprite, y: mote.y - 5, duration: 750, yoyo: true, repeat: -1 })
      return { ...mote, sprite }
    })
    const count = { low: 8, medium: 20, high: 38 }[state.settings.graphics]
    const rng = new Phaser.Math.RandomDataGenerator(['fireflies'])
    for (let i = 0; i < count; i++) {
      const spark = this.add.image(rng.between(0, 720), rng.between(64, 266), 'forest-mote')
        .setAlpha(0.45).setScale(rng.realInRange(0.3, 0.85)).setScrollFactor(0.08).setDepth(7)
      this.tweens.add({ targets: spark, alpha: 0.12, y: spark.y - 16, x: spark.x + 14, duration: rng.between(1200, 3300), yoyo: true, repeat: -1 })
    }
    this.regenAt = this.time.now + 500
    forestMusic()
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopMusic)
  }

  update(time: number, delta: number) {
    const state = useGame.getState()
    const { sprite } = this.player
    if (this.transitioning) return
    if (state.paused || state.dialogue) {
      if (state.dialogue) {
        if (!this.physics.world.isPaused) this.combat.cancelBow()
        this.player.cinematic(state.dialogue)
      }
      if (!this.physics.world.isPaused) this.physics.world.pause()
      return
    }
    if (this.physics.world.isPaused) this.physics.world.resume()
    if (sprite.y > 317) {
      this.takeDamage(25)
      if (state.health > 25) {
        this.respawn()
        state.notify('fall')
      }
      return
    }
    if (time >= this.regenAt) {
      this.regenAt = time + 500
      if (state.energy < 100) useGame.setState({ energy: Math.min(100, state.energy + 10) })
    }
    const nearby = this.landmarks
      .filter(mark => (mark.available?.() ?? true) && Math.abs(mark.x - sprite.x) < 36
        && Math.abs(mark.y - (sprite.y + archerFrame.feetBelowOrigin)) < 30)
      .sort((a, b) => Math.abs(a.x - sprite.x) - Math.abs(b.x - sprite.x))[0]
    const prompt = nearby?.prompt ?? null
    if (state.prompt !== prompt) useGame.setState({ prompt })
    if (this.player.interact()) nearby?.activate()
    if (this.transitioning || useGame.getState().dialogue) return
    this.combat.update(delta)
    this.player.update(time, delta)
    this.gateLight(gateReady(useGame.getState().run))
    const body = sprite.body as Phaser.Physics.Arcade.Body
    this.playerShadow.setPosition(sprite.x, sprite.y + archerFrame.feetBelowOrigin - 1)
      .setVisible(body.blocked.down && body.velocity.y >= 0)
    for (const mote of this.motes) {
      if (mote.sprite.active && Phaser.Math.Distance.Between(sprite.x, sprite.y, mote.sprite.x, mote.sprite.y) < 19) {
        this.tweens.killTweensOf(mote.sprite)
        mote.sprite.destroy()
        const current = useGame.getState()
        current.updateRun(addDiscovery(current.run, 'motes', mote.id))
        chime('mote')
      }
    }
  }

  private takeDamage(amount: number) {
    const { health, notify } = useGame.getState()
    if (health <= amount) {
      this.respawn()
      useGame.setState({ health: 100, energy: 100 })
      notify('recover')
    } else {
      useGame.setState({ health: health - amount })
      this.cameras.main.flash(160, 53, 26, 44)
    }
  }

  private respawn() {
    const { run } = useGame.getState()
    this.player.reset(run.shrine ? stages[run.stage].shrine : forest.start,
      forest.floor - archerFrame.feetBelowOrigin)
    this.combat.onRespawn()
    this.cameras.main.centerOn(this.player.sprite.x + 44, viewport.height / 2)
  }
}
