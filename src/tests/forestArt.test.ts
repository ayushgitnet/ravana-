import { describe, expect, it } from 'vitest'
import { restingPlace } from '../game/systems/exploration'
import { PaintedActor } from '../game/animations/painted'
import { advanceRun, newRun, parseRun } from '../game/systems/save'
import { stages } from '../game/levels/stages'

describe('Dandakaranya art pilot', () => {
  it('keeps the optional discovery across saves and gates without requiring it', () => {
    const stage = stages[0]
    const run = {
      ...newRun(),
      accepted: true,
      shrine: true,
      lamps: stage.lamps.map((l) => l.id),
      defeated: stage.enemies.map((e) => e.id),
    }
    expect(advanceRun(run).stage).toBe(1)
    const explored = { ...run, hollow: true, offering: true }
    expect(parseRun(JSON.stringify(explored))).toEqual(explored)
    expect(advanceRun(explored)).toMatchObject({ stage: 1, hollow: true, offering: true })
    expect(parseRun(JSON.stringify({ ...run, offering: true }))?.offering).toBeUndefined()
  })

  it('lands the companion on the same terrace, including at the lip', () => {
    expect(restingPlace(2820, 137, false)).toEqual({ x: 2786, y: 118 })
    expect(restingPlace(2771, 137, false)).toEqual({ x: 2805, y: 118 })
    expect(restingPlace(2820, 106, false)).toBeUndefined()
  })
  it('selects frames by distance and does not restart a held pose', () => {
    const frames: string[] = []
    const image = {
      texture: { key: '' },
      frame: { name: '' },
      width: 400,
      height: 400,
      setTexture(key: string, name: string) {
        this.texture.key = key
        this.frame.name = name
        frames.push(key + '/' + name)
        return this
      },
      setDepth() {
        return this
      },
      setOrigin() {
        return this
      },
      setScale() {
        return this
      },
      setFlipX() {
        return this
      },
      setPosition() {
        return this
      },
      setAlpha() {
        return this
      },
    }
    const actor = new PaintedActor({ add: { image: () => image } } as never)
    const hero = { x: 0, y: 235, flipX: false, alpha: 1 }
    for (let i = 0; i < 64; i++) {
      hero.x = i
      actor.render(hero as never, 'run', 7)
    }
    expect(frames).toEqual(Array.from({ length: 8 }, (_, i) => 'run/r' + i))
    actor.render(hero as never, 'idle', 16)
    actor.gestureStart('meditate')
    for (let i = 0; i < 14; i++) actor.render(hero as never, 'idle', 100)
    expect(frames).toContain('rites/7')
    expect(frames.at(-1)).toMatch(/^idle/)
  })
})
