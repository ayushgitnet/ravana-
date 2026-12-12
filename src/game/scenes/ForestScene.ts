import { EncounterDirector, modes } from '../systems/encounters'
import { arrowRules } from '../config/arrows'
import { MoonForest, resolution, sanctuary, terraces } from '../levels/moonForest'
import { preloadPaint } from '../animations/painted'
import Phaser from 'phaser'
import { CompanionController, DivineAbilityManager, lampHint, readyForGate } from '../systems/exploration'
import { chapters, events, tell, prologue } from '../story'
import city from '../../assets/lanka.png'
import { JourneyArt } from '../levels/journeyArt'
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
  private painted?: MoonForest
  private player!: Player
  private art!: JourneyArt
  private director!: EncounterDirector
  private companion!: CompanionController
  private powers!: DivineAbilityManager
  private veil?: Phaser.GameObjects.Rectangle
  private combat!: Combat
  private stageIndex = 0
  private gateLight!: (ready: boolean) => void
  private transitioning = false
  private playerShadow!: Phaser.GameObjects.Ellipse
  private countdown = 0
  private timer?: Phaser.GameObjects.Text
  private crossed = false
  private warned = false
  private regenAt = 0
  private landmarks: Landmark[] = []
  private motes: { id: string; x: number; y: number; sprite: Phaser.GameObjects.Image }[] = []

  constructor() {
    super('dandakaranya')
  }

  preload() {
    if (useGame.getState().run.stage === 0) preloadPaint(this)
    if ([19, 24, 25, 26, 28, 29].includes(useGame.getState().run.stage) && !this.textures.exists('lanka'))
      this.load.image('lanka', city)
    if (useGame.getState().run.stage !== 0) {
      if (!this.textures.exists('forest')) this.load.image('forest', backdrop)
      if (!this.textures.exists('lakshman')) this.load.image('forest-princes', princes)
      if (!this.textures.exists('archer')) this.load.image('archer-poses', ramPoses)
    }
    if (!this.textures.exists('rakshasa-forest')) {
      this.load.image('rakshasa-roster', rakshasaRoster)
      this.load.image('rakshasa-actions', rakshasaActions)
    }
  }

  create() {
    const state = useGame.getState()
    this.pollen = []
    this.door = undefined
    this.stageIndex = state.run.stage
    const factor = this.stageIndex === 0 ? resolution() : 1
    this.scale.resize(576 * factor, 324 * factor)
    this.cameras.main.setSize(576 * factor, 324 * factor).setZoom(factor)
    useGame.setState({ inCave: false, activePower: null })
    this.countdown = 0
    this.timer =
      this.stageIndex === 27
        ? this.add
            .text(288, 100, '', {
              font: 'bold 14px Georgia',
              color: '#ceff8a',
              stroke: '#183126',
              strokeThickness: 3,
            })
            .setOrigin(0.5)
            .setScrollFactor(0)
            .setDepth(10)
        : undefined
    this.veil = undefined
    this.transitioning = false
    const stage = stages[this.stageIndex]
    this.physics.world.setBounds(0, 0, forest.width, viewport.height, true, true, false, false)
    this.cameras.main.setBounds(0, 0, forest.width, viewport.height)
    this.painted = this.stageIndex === 0 ? new MoonForest(this) : undefined
    if (!this.painted)
      drawForest(
        this,
        this.stageIndex === 2 ? { ...stage, ledges: stage.ledges.filter(([x]) => x !== 1360) } : stage,
        [19, 24, 25, 26, 28, 29].includes(this.stageIndex),
      )
    if (!this.painted) {
      makeArcher(this, 'archer')
      makeArcher(this, 'lakshman')
    }
    installRakshasaArt(this)
    for (const source of ['forest-princes', 'archer-poses', 'rakshasa-roster', 'rakshasa-actions']) {
      if (this.textures.exists(source)) this.textures.remove(source)
    }
    {
      if (!this.painted) {
        if ([5, 7, 10, 11, 26].includes(this.stageIndex)) {
          this.add
            .sprite(forest.guide, forest.floor - archerFrame.feetBelowOrigin, 'lakshman', 'idle')
            .setOrigin(0.5, archerOriginY)
            .setDepth(5)
        } else {
          const x = forest.guide,
            y = forest.floor
          const elder = [0, 1, 2, 3, 6, 8, 12, 15, 16, 27].includes(this.stageIndex)
          const robe = [4, 9, 12, 17, 19].includes(this.stageIndex) ? 0xbd3447 : elder ? 0xe6842d : 0x326f77
          this.add.triangle(x, y - 16, 0, 32, 13, 0, 26, 32, robe).setDepth(5)
          this.add.circle(x, y - 36, 8, 0xa65c36).setDepth(5)
          this.add.circle(x, y - 46, 5, 0xdbcfac).setDepth(5)
          if (elder && this.stageIndex !== 12)
            this.add.triangle(x, y - 28, 0, 0, 7, 16, 14, 0, 0xffe1b6).setDepth(6)
          if (!elder) this.add.triangle(x, y - 48, 0, 12, 9, 0, 18, 12, 0xfac045).setDepth(6)
          if (elder) this.add.rectangle(x + 14, y - 22, 2, 46, 0xfbd18a).setDepth(6)
          this.add.circle(x, y - 36, 13, 0xfcd16b, 0.24).setDepth(4)
        }
      }
      tell(this.stageIndex ? chapters[this.stageIndex - 1].end : prologue[11], true)
      this.crossed = false
      this.warned = false
      const rest = () => this.respawn()
      window.addEventListener('rest', rest)
      this.events.once('shutdown', () => window.removeEventListener('rest', rest))
      this.add.ellipse(forest.guide, forest.floor - 1, 23, 5, 0x181611, 0.55).setDepth(3)
    }
    this.player = new Player(
      this,
      state.run.shrine ? stage.shrine : forest.start,
      forest.floor - archerFrame.feetBelowOrigin,
    )
    useGame.setState({ encounter: false, passage: this.stageIndex === 10 && !state.run.accepted })
    this.director = new EncounterDirector(this, this.stageIndex)
    this.art = new JourneyArt(this, this.stageIndex, this.player)
    this.companion = new CompanionController(this, this.player)
    this.playerShadow = this.add.ellipse(0, 0, 23, 5, 0x181611, 0.55).setDepth(5).setVisible(false)
    const ground = this.physics.add.staticGroup()
    for (const [left, right] of this.painted ? [...stage.ground, [sanctuary, sanctuary + 576]] : stage.ground) {
      const block = this.add.rectangle((left + right) / 2, forest.floor + 36, right - left, 72).setVisible(false)
      ground.add(block)
    }
    this.physics.add.collider(this.player.sprite, ground)
    const platforms = this.physics.add.staticGroup()
    for (const [left, right, y] of this.painted ? [...stage.ledges, ...terraces] : stage.ledges) {
      const platform = this.add.rectangle((left + right) / 2, y + 6, right - left, 12).setVisible(false)
      platforms.add(platform)
      if (this.stageIndex === 2 && left === 1360) {
        this.veil = platform.setFillStyle(0xf9bf58, 0.85).setDepth(3)
        ;(platform.body as Phaser.Physics.Arcade.StaticBody).enable = false
      }
    }
    this.powers = new DivineAbilityManager(this, this.player, platforms)
    this.physics.add.collider(this.player.sprite, platforms, undefined, (player, platform) => {
      const body = (player as Phaser.Physics.Arcade.Sprite).body as Phaser.Physics.Arcade.Body
      const ledge = platform as Phaser.GameObjects.Rectangle
      const top = ledge.y - ledge.height / 2
      return body.velocity.y >= 0 && body.prev.y + body.height <= top + 4
    })
    if (!this.painted)
      this.cameras.main.startFollow(this.player.sprite, true, 0.11, 1, -44, 0).fadeIn(550, 14, 20, 14)

    this.combat = new Combat(this, this.player, (amount) =>
      this.takeDamage(Math.round(amount * modes[useGame.getState().settings.difficulty].hurt)),
    )
    const shrine =
      this.painted?.prop(stage.shrine, forest.floor, 'shrine') ?? altar(this, stage.shrine, forest.floor, true)
    this.gateLight = this.painted?.prop(stage.gate, forest.floor, 'arch') ?? drawGate(this, stage.gate)
    shrine(state.run.shrine)
    this.gateLight(readyForGate(state.run) && gateReady(state.run))
    this.landmarks = [
      {
        x: stage.shrine,
        y: forest.floor,
        prompt: 'shrine',
        activate: () => {
          const current = useGame.getState()
          const stocked = refillAtShrine({ ...current.run, shrine: true })
          const stored = current.updateRun(stocked)
          current.notify(stored ? (stocked.arrows > current.run.arrows ? 'restocked' : 'saved') : 'saveFailed')
          this.player.gesture('meditate')
          shrine(true)
          this.door?.(true)
          useGame.setState({ health: 100, energy: 100 })
          const chapter = chapters[this.stageIndex]
          tell([chapter.title[0] + ' · ' + chapter.hint[0], chapter.title[1] + ' · ' + chapter.hint[1]], true)
          chime('shrine')
        },
      },
      {
        x: stage.gate,
        y: forest.floor,
        prompt: 'gate',
        activate: () => {
          const current = useGame.getState()
          if (!readyForGate(current.run) || !gateReady(current.run)) {
            current.notify('locked')
            return
          }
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
        },
      },
    ]
    this.landmarks.push({
      x: forest.guide,
      y: forest.floor,
      prompt: 'guide',
      activate: () => useGame.setState({ dialogue: 'guide' }),
    })
    if (this.painted) {
      const door = this.painted.prop(479, 254, 'arch')
      door(state.run.shrine)
      const exit = this.painted.prop(2540, 254, 'arch')
      exit(true)
      const flower = this.painted.glow(2820, 117, 38, 0x91ffff)
      this.add.image(2820, 121, 'rocks', 'diya').setDisplaySize(19, 32).setDepth(4)
      flower.setVisible(!state.run.offering)
      this.landmarks.push(
        {
          x: 479,
          y: 254,
          prompt: 'enterCave',
          activate: () => {
            const s = useGame.getState()
            if (!s.run.shrine) {
              tell(
                [
                  'Light the shrine to awaken Varuna and open this passage.',
                  'वरुण का आशीर्वाद पाने और राह खोलने के लिए देवस्थान पर दीप जलाएँ।',
                ],
                true,
              )
              return
            }
            if (!s.run.hollow && !s.updateRun({ ...s.run, hollow: true, offering: false })) s.notify('saveFailed')
            this.crossRoom(true)
            tell(
              [
                'Lotus Hollow · Climb the two ledges to the blue flame.',
                'कमल गुफा · दो चट्टानें चढ़कर नीली ज्योति तक पहुँचें।',
              ],
              true,
            )
          },
        },
        { x: 2540, y: 254, prompt: 'exitCave', activate: () => this.crossRoom(false) },
        {
          x: 2820,
          y: 137,
          prompt: 'relic',
          available: () => !useGame.getState().run.offering,
          activate: () => {
            const s = useGame.getState()
            if (!s.updateRun({ ...s.run, offering: true, arrows: arrowRules.capacity })) s.notify('saveFailed')
            useGame.setState({ health: 100, energy: 100 })
            this.player.gesture('collect')
            flower.setVisible(false)
            chime('gate')
            tell(
              [
                'Lotus offering · Health, energy and quiver restored. Return through the western arch.',
                'कमल का प्रसाद · स्वास्थ्य, ऊर्जा और तरकश भर गए। पश्चिम द्वार से लौटें।',
              ],
              true,
            )
          },
        },
      )
      this.door = door
    }
    const shrink = () => {
      this.art.shrink()
      this.landmarks.find((m) => m.prompt === 'light' && Math.abs(m.x - this.player.sprite.x) < 36)?.activate()
    }
    window.addEventListener('shrink', shrink)
    this.events.once('shutdown', () => window.removeEventListener('shrink', shrink))
    for (const supply of stage.supplies) {
      const chest =
        this.painted?.prop(supply.x, forest.floor, 'cache') ??
        drawChest(this, supply.x, state.run.chests.includes(supply.id))
      if (this.painted) chest(state.run.chests.includes(supply.id))
      this.landmarks.push({
        x: supply.x,
        y: forest.floor,
        prompt: 'chest',
        available: () => !useGame.getState().run.chests.includes(supply.id),
        activate: () => {
          const current = useGame.getState()
          const next = openSupply(current.run, supply.id)
          if (next === current.run) {
            current.notify('fullQuiver')
            return
          }
          const stored = current.updateRun(next)
          this.player.gesture('collect')
          chest(true)
          current.notify(stored ? 'restocked' : 'saveFailed')
          chime('arrows')
        },
      })
    }
    for (const lamp of stage.lamps) {
      if (this.stageIndex === 1)
        this.add
          .text(lamp.x, lamp.y - 43, lamp.id === 'cascade' ? '☀  I' : '☽  II', {
            font: '16px Georgia',
            color: '#ffdf81',
            stroke: '#452013',
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(6)
      const symbol: Record<string, string> = {
        sun: '☀',
        lotus: '❀',
        moon: '☽',
        water: '≈',
        fire: '✹',
        east: 'I',
        west: 'II',
        root: 'I',
        bark: 'II',
        crown: 'III',
      }
      if (symbol[lamp.id])
        this.add
          .text(lamp.x, lamp.y - 42, symbol[lamp.id], {
            font: 'bold 16px Georgia',
            color: lamp.id === 'water' ? '#7dfbff' : '#ffdf81',
            stroke: '#452013',
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(6)
      const light = this.painted?.prop(lamp.x, lamp.y, 'diya') ?? altar(this, lamp.x, lamp.y)
      light(state.run.lamps.includes(lamp.id))
      this.landmarks.push({
        x: lamp.x,
        y: lamp.y,
        prompt: 'light',
        activate: () => {
          const current = useGame.getState()
          if (current.run.lamps.includes(lamp.id)) return
          const hint = lampHint(current.run, lamp.id, this.powers.remaining)
          if (hint) {
            tell(hint, true)
            return
          }
          if (lamp.id.startsWith('small') && !this.art.small && !current.run.lamps.includes(lamp.id)) {
            useGame.setState({ choice: true })
            return
          }
          const run = addDiscovery(current.run, 'lamps', lamp.id)
          if (run === current.run) return
          const stored = current.updateRun(run)
          current.notify(stored ? 'lamp' : 'saveFailed')
          this.player.gesture('touch')
          this.companion.assist(lamp.x, lamp.y)
          light(true)
          this.gateLight(readyForGate(run) && gateReady(run))
          chime('lamp')
        },
      })
    }
    if (!this.textures.exists('forest-mote')) {
      const dot = this.add.graphics()
      dot.fillStyle(0xeec36e, 0.18).fillCircle(5, 5, 5)
      dot.fillStyle(0xffd782, 0.9).fillCircle(5, 5, 2)
      dot.generateTexture('forest-mote', 10, 10)
      dot.destroy()
    }
    this.motes = stage.motes
      .filter((mote) => !state.run.motes.includes(mote.id))
      .map((mote) => {
        const sprite = this.painted
          ? this.painted.glow(mote.x, mote.y, 19)
          : this.add.image(mote.x, mote.y, 'forest-mote').setDepth(5).setScale(1.7)
        if (this.stageIndex === 27) sprite.setTint(0x77ff70)
        if (!state.settings.reduced)
          this.tweens.add({ targets: sprite, y: mote.y - 5, duration: 750, yoyo: true, repeat: -1 })
        return { ...mote, sprite }
      })
    const count = { low: 8, medium: 20, high: 38 }[state.settings.graphics]
    const rng = new Phaser.Math.RandomDataGenerator(['fireflies'])
    for (let i = 0; i < count; i++) {
      if (this.painted) {
        const x = rng.between(0, 576),
          y = rng.between(37, 266)
        const spark = this.add.image(x, y, 'firefly').setDepth(7).setDisplaySize(7, 7).setBlendMode('ADD')
        this.pollen.push({ spark, x })
        if (!state.settings.reduced)
          this.tweens.add({
            targets: spark,
            alpha: 0.1,
            y: y - 24,
            duration: rng.between(1400, 3600),
            yoyo: true,
            repeat: -1,
          })
        continue
      }
      const spark = this.add
        .image(rng.between(0, 720), rng.between(64, 266), 'forest-mote')
        .setAlpha(0.45)
        .setScale(rng.realInRange(0.3, 0.85))
        .setScrollFactor(0.08)
        .setDepth(7)
      this.tweens.add({
        targets: spark,
        alpha: 0.12,
        y: spark.y - 16,
        x: spark.x + 14,
        duration: rng.between(1200, 3300),
        yoyo: true,
        repeat: -1,
      })
    }
    this.regenAt = this.time.now + 500
    forestMusic()
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopMusic)
  }

  update(time: number, delta: number) {
    const state = useGame.getState()
    const { sprite } = this.player
    if (this.transitioning) return
    if (!state.paused) this.painted?.update(sprite, delta)
    for (const p of this.pollen) p.spark.x = p.x + this.cameras.main.scrollX + this.cameras.main.width / 2 - 288
    if (state.paused || state.dialogue || state.wheel || state.choice || state.passage) {
      if (state.dialogue) {
        if (!this.physics.world.isPaused) this.combat.cancelBow()
        this.player.cinematic(state.dialogue, delta)
      }
      if (!this.physics.world.isPaused) this.physics.world.pause()
      return
    }
    if (this.physics.world.isPaused) this.physics.world.resume()
    if (state.cast !== null) {
      useGame.setState({ cast: null })
      this.powers.cast(state.cast)
    }
    this.powers.update(Math.min(50, delta))
    if (this.timer && state.run.accepted && state.run.shrine && state.run.lamps.length < 3) {
      this.countdown += Math.min(delta, 60)
      const seconds =
        { Katha: 120, Yoddha: 75, Mahaveer: 45 }[state.settings.difficulty] - Math.floor(this.countdown / 1000)
      this.timer.setText('✤ ' + seconds + ' s')
      if (seconds <= 0) {
        state.updateRun({ ...state.run, lamps: [], motes: [] })
        this.transitioning = true
        this.scene.restart()
        return
      }
    } else this.timer?.setText('')
    this.art.update(time, this.powers.remaining)
    this.director.update(sprite.x, this.powers.remaining[6] > 0)
    this.companion.update(this.player, time)
    if (this.veil) {
      this.veil.setVisible(this.powers.remaining[6] > 0 || state.run.lamps.includes('sanctum'))
      ;(this.veil.body as Phaser.Physics.Arcade.StaticBody).enable = this.veil.visible
    }
    if (this.powers.remaining[2]) {
      const lamp = this.landmarks.find(
        (m) => m.prompt === 'light' && Math.hypot(m.x - sprite.x, m.y - sprite.y) < 85,
      )
      if (lamp) {
        lamp.activate()
        this.powers.remaining[2] = 0
      }
    }
    if (sprite.y > 317) {
      this.takeDamage(25)
      if (state.health > 25) {
        this.respawn()
        state.notify('fall')
      }
      return
    }
    if (!state.inCave && this.stageIndex < 10 && !this.crossed && sprite.x > 450) {
      tell(events.crossing)
      this.crossed = true
    }
    if (!this.warned && this.stageIndex === 2 && sprite.x > 1740) {
      tell(events.guardian)
      this.warned = true
    }
    if (time >= this.regenAt) {
      this.regenAt = time + 500
      if (state.energy < 100)
        useGame.setState({ energy: Math.min(100, state.energy + modes[state.settings.difficulty].regen) })
    }
    const nearby = this.landmarks
      .filter(
        (mark) =>
          (mark.available?.() ?? true) &&
          Math.abs(mark.x - sprite.x) < 36 &&
          Math.abs(mark.y - (sprite.y + archerFrame.feetBelowOrigin)) < 30,
      )
      .sort((a, b) => Math.abs(a.x - sprite.x) - Math.abs(b.x - sprite.x))[0]
    const prompt = nearby?.prompt ?? null
    if (state.prompt !== prompt) useGame.setState({ prompt })
    if (this.player.interact()) nearby?.activate()
    if (this.transitioning || useGame.getState().choice || useGame.getState().dialogue) return
    this.combat.update(delta, this.powers.remaining[4] > 0)
    this.player.update(time, delta)
    this.gateLight(readyForGate(state.run) && gateReady(useGame.getState().run))
    const body = sprite.body as Phaser.Physics.Arcade.Body
    this.playerShadow
      .setPosition(sprite.x, sprite.y + archerFrame.feetBelowOrigin - 1)
      .setVisible(body.blocked.down && body.velocity.y >= 0)
    for (const mote of this.motes) {
      if (
        mote.sprite.active &&
        Phaser.Math.Distance.Between(sprite.x, sprite.y, mote.sprite.x, mote.sprite.y) < 19
      ) {
        this.tweens.killTweensOf(mote.sprite)
        mote.sprite.destroy()
        const current = useGame.getState()
        current.updateRun(addDiscovery(current.run, 'motes', mote.id))
        useGame.setState({ energy: Math.min(100, current.energy + 20) })
        if (this.stageIndex === 2 && !current.run.sight) tell(chapters[2].hint, true)
        if (!current.run.motes.length && this.stageIndex < 10) tell(events.spark)
        chime('mote')
      }
    }
  }

  private takeDamage(amount: number) {
    const { health, notify } = useGame.getState()
    if (this.powers.remaining[0] > 0 && this.player.sprite.y <= 317) return
    if (health <= amount) {
      this.respawn()
      useGame.setState({ health: 100, energy: 100 })
      notify('recover')
    } else {
      useGame.setState({ health: health - amount })
      if (!useGame.getState().settings.reduced) this.cameras.main.flash(160, 53, 26, 44)
    }
  }

  private pollen: { spark: Phaser.GameObjects.Image; x: number }[] = []
  private door?: (lit: boolean) => void
  private crossRoom(inCave: boolean) {
    const x = inCave ? 2540 : 479
    this.painted?.room(inCave, x)
    this.player.reset(x, forest.floor - archerFrame.feetBelowOrigin)
    this.combat.onRespawn()
    useGame.setState({ inCave, prompt: null, queue: [] })
    chime('shrine')
  }

  private respawn() {
    if (this.painted) {
      useGame.setState({ inCave: false })
      this.painted.room(false, useGame.getState().run.shrine ? forest.shrine : forest.start)
    }
    const { run } = useGame.getState()
    this.player.reset(
      run.shrine ? stages[run.stage].shrine : forest.start,
      forest.floor - archerFrame.feetBelowOrigin,
    )
    this.combat.onRespawn()
    this.cameras.main.centerOn(this.player.sprite.x + 44, viewport.height / 2)
  }
}
