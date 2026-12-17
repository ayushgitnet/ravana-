import { describe, it, expect } from 'vitest'
import { world, roomIds, nearest } from '../path/world'
import { deserialize, fresh, has } from '../path/state'
import { newRun } from '../game/systems/save'
import { available, objective, quests, storyGoal } from '../path/quests'
import { beamPath, skyStep } from '../path/Puzzles'
import { shots } from '../path/Film'
import { sequence, visible } from '../path/director'

describe('The Path of Dharma', () => {
  it('uses exact cut times with bilingual narration data', () => {
    expect(shots.filter((s,i) => s[1] !== shots[i-1]?.[1]).map(s => s[0])).toEqual([0, 8, 17, 27, 37, 46, 54])
    for (const [, , { subtitle, spokenText: voice }] of shots) {
      expect(subtitle.length).toBeGreaterThan(25)
      expect(voice).toMatch(/[अ-ह]/)
    }
  })
  it('registers each interaction over a reachable surface', () => {
    for (const room of roomIds) {
      const { sites, width, ledges } = world[room]
      for (const site of sites) {
        expect(nearest(room, site.x, site.y, () => true)?.id).toBe(site.id)
        expect(site.x).toBeLessThan(width)
        if (site.y !== 254) expect(ledges.some(([a, b, y]) => y === site.y && a < site.x && b > site.x)).toBe(true)
      }
      for (const [left, right, y] of ledges) {
        expect(
          y >= 180 ||
            ledges.some(([a, b, below]) => below > y && below - y < 78 && Math.max(a - right, left - b) < 85),
        ).toBe(true)
      }
    }
  })
  it('keeps the optional archive and shrine out of story requirements', () => {
    const s = fresh()
    expect(available(s)).toHaveLength(1)
    for (const [id] of quests[0].steps) {
      expect(storyGoal(s)?.[0]).toBe(id)
      s.flags.push(id)
    }
    expect(available(s)).toHaveLength(2)
    expect(storyGoal(s)?.[0]).toBe('home')
    expect(objective(quests[0], s)).toBeUndefined()
  })
  it('can solve the paired dial from every possible state and has one beam solution', () => {
    const visited = new Set<string>()
    function search(d: number[]) {
      if (visited.has(d.join(''))) return
      visited.add(d.join(''))
      for (const i of [0, 1, 2]) search(skyStep(d, i))
    }
    search([0, 1, 2])
    expect(visited.size).toBe(27)
    const solutions = Array.from({ length: 16 }, (_, i) => [1, 2, 4, 8].map((n) => +!!(i & n))).filter(
      (a) => beamPath(a).done,
    )
    expect(solutions).toEqual([[0, 0, 1, 1]])
  })
  it('hides the waterfall gate until the discovery, reverses the shrine and removes the captive after joining', () => {
    const s = fresh(),
      gate = world.falls.sites.find((i) => i.to === 'shrine')!,
      brother = world.roost.sites.find((i) => i.id === 'brother')!
    expect(visible(s, gate)).toBe(false)
    expect(visible(s, brother)).toBe(true)
    s.flags.push('hidden', 'joined')
    expect(visible(s, gate)).toBe(true)
    expect(visible(s, brother)).toBe(false)
    expect(sequence({ ...s, room: 'shrine' })).toEqual(sequence(s).reverse())
  })
  it('round trips quest flags, partial puzzles, companion and a ledge position', () => {
    const s = fresh()
    s.flags.push('guide', 'joined')
    s.x = 911
    s.feet = 130
    s.order = 'Wait'
    s.wait = ['grove', 911, 130]
    s.puzzles = { mirror: [1, 0, 1, 0], song: [1] }
    expect(deserialize(JSON.stringify(s), null)).toEqual(s)
    expect(deserialize('invalid', null)).toBeNull()
    expect(deserialize(JSON.stringify({ ...s, room: 'missing' }), null)).toBeNull()
    const old = deserialize(null, JSON.stringify({ ...newRun(), arrows: 4 }))!
    expect(has(old, 'legacy')).toBe(true)
    expect(old.arrows).toBe(4)
    expect(old.room).toBe('grove')
  })
})
