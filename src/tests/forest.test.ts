import { describe, expect, it } from 'vitest'
import { stages } from '../game/levels/stages'
import { addDiscovery, advanceRun, experience, gateReady, newRun, parseRun, type Run } from '../game/systems/save'

function clearStage(run: Run) {
  const stage = stages[run.stage]
  for (const lamp of stage.lamps) run = addDiscovery(run, 'lamps', lamp.id)
  for (const foe of stage.enemies) run = addDiscovery(run, 'defeated', foe.id)
  return run
}

describe('forest progression', () => {
  it('requires both unique lamps and all enemies before opening the gate', () => {
    let run = newRun()
    for (const lamp of stages[0].lamps) run = addDiscovery(run, 'lamps', lamp.id)
    expect(addDiscovery(run, 'lamps', 'river')).toBe(run)
    expect(addDiscovery(run, 'defeated', 'unknown')).toBe(run)
    expect(advanceRun(run)).toBe(run)
    expect(gateReady(run)).toBe(false)
    run = clearStage(run)
    expect(gateReady(run)).toBe(true)
    expect(experience(run)).toBe(120)
  })

  it('banks XP, resets stage-local objectives, and finishes only after the guardian stage', () => {
    const first = { ...clearStage(newRun()), shrine: true }
    let run = advanceRun(first)
    expect(run).toEqual({ ...newRun(), stage: 1, bankedXp: 220 })
    const later = advanceRun(clearStage(run))
    expect(later.stage).toBe(2)
    expect(later.completed).toBe(false)
    run = advanceRun({ ...clearStage(later), shrine: true })
    expect(run.completed).toBe(true)
    expect(advanceRun(run)).toBe(run)
    expect(parseRun(JSON.stringify(run))).toEqual(run)
  })

  it('round-trips consumed boosts and defeated enemies without awarding XP twice', () => {
    let run = addDiscovery(newRun(), 'gifts', 'sun')
    run = addDiscovery(run, 'defeated', 'river-shadow')
    expect(parseRun(JSON.stringify(run))).toEqual(run)
    expect(addDiscovery(run, 'defeated', 'river-shadow')).toBe(run)
    expect(experience(run)).toBe(30)
  })

  it('migrates legacy saves and filters malformed or impossible discoveries', () => {
    expect(parseRun('{')).toBeNull()
    expect(parseRun('{"version":2,"stage":20,"lamps":[],"motes":[]}')).toBeNull()
    expect(parseRun('{"version":1,"lamps":["river","river","invalid"],"motes":[],"completed":true}'))
      .toEqual({ ...newRun(), lamps: ['river'] })
    const legacy = { version: 1, lamps: stages[0].lamps.map(lamp => lamp.id), motes: ['fern'], completed: true }
    expect(parseRun(JSON.stringify(legacy))).toEqual({ ...newRun(), stage: 1, bankedXp: 170 })
  })
})
