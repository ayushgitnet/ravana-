import { describe, expect, it } from 'vitest'
import { PlayerMotion } from '../game/animations/playerMotion'
import { BowCycle, bowTiming } from '../game/systems/bowCycle'

describe('player action timing', () => {
  it('distinguishes rising, falling and a single landing', () => {
    const motion = new PlayerMotion()
    expect(motion.step(16, 0, 0, 0, true, false).state).toBe('idle')
    expect(motion.step(16, 0, 0, -250, false, false).state).toBe('jump')
    expect(motion.step(16, 0, 0, 150, false, false).state).toBe('fall')
    const land = motion.step(16, 0, 0, 0, true, false)
    expect(land.state).toBe('land')
    expect(land.landed).toBe(true)
    expect(motion.step(16, 0, 0, 0, true, false).landed).toBe(false)
  })

  it('holds a direction through the draw and releases precisely once', () => {
    const bow = new BowCycle()
    expect(bow.begin(0, -1, bowTiming.standard)).toBe(true)
    expect(bow.begin(90, 1, bowTiming.standard)).toBe(false)
    expect(bow.release(169)).toBeNull()
    expect(bow.release(170)).toBe(-1)
    expect(bow.release(171)).toBeNull()
    expect(bow.begin(359, 1, bowTiming.standard)).toBe(false)
    expect(bow.begin(360, 1, bowTiming.standard)).toBe(true)
    bow.cancel()
    expect(bow.release(600)).toBeNull()
  })
})
