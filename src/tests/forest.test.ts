import { describe, expect, it } from 'vitest'
import { stages } from '../game/levels/stages'
import { addDiscovery, advanceRun, experience, finishEnemy, gateReady, newRun, openSupply, parseRun, refillAtShrine, regenerateArrow, spendArrow, type Run } from '../game/systems/save'
import { arrowRules } from '../game/config/arrows'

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

  it('banks XP, resets stage-local objectives, and finishes only after the last stage', () => {
    const first = { ...clearStage(newRun()), shrine: true }
    let run = advanceRun(first)
    expect(run).toEqual({ ...newRun(), stage: 1, bankedXp: 220 })
    const later = advanceRun(clearStage(run))
    expect(later.stage).toBe(2)
    expect(later.completed).toBe(false)
    run = advanceRun({ ...clearStage(later), shrine: true })
    expect(run.stage).toBe(3)
    expect(run.sight).toBe(true)
    while(!run.completed){
      const next=advanceRun(clearStage(run))
      expect(next.stage>run.stage||next.completed).toBe(true)
      run=next
    }
    expect(run.akshayaTarkash).toBe(true)
    expect(run.stage).toBe(stages.length-1)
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
    const oldForestSave = { version: 2, stage: 1, lamps: ['cascade'], motes: [],
      defeated: ['watch-stalker'], bankedXp: 220, shrine: true }
    expect(parseRun(JSON.stringify(oldForestSave))).toEqual({ ...newRun(), stage: 1, lamps: ['cascade'],
      defeated: ['watch-stalker'], bankedXp: 220, shrine: true })
  })

  it('limits arrow spending and replenishes the run without duplicate rewards', () => {
    let run = newRun()
    expect(run.arrows).toBe(arrowRules.starting)
    for (let i = 0; i < 40; i++) run = spendArrow(run)
    expect(run.arrows).toBe(0)
    expect(spendArrow(run)).toBe(run)
    run = refillAtShrine(run)
    expect(run.arrows).toBe(arrowRules.shrineReserve)
    const id = stages[0].supplies[0].id
    const capped = openSupply({ ...run, arrows: arrowRules.capacity - 1 }, id)
    expect(capped.arrows).toBe(arrowRules.capacity)
    run = openSupply(run, id)
    expect(run.arrows).toBe(arrowRules.shrineReserve + arrowRules.chestReward)
    expect(openSupply(run, id)).toBe(run)
    run = finishEnemy(run, 'river-shadow', 'regular')
    expect(finishEnemy(run, 'river-shadow', 'regular')).toBe(run)
    expect(parseRun(JSON.stringify(run))).toEqual(run)
  })

  it('preserves arrow stock across gates and only regenerates an unlocked reserve', () => {
    const run = { ...clearStage(newRun()), arrows: 0 }
    expect(advanceRun(run).arrows).toBe(0)
    expect(regenerateArrow(run)).toBe(run)
    const unlocked = { ...run, akshayaTarkash: true }
    expect(regenerateArrow(unlocked).arrows).toBe(1)
    const reserve = { ...unlocked, arrows: arrowRules.akshaya.reserve }
    expect(regenerateArrow(reserve)).toBe(reserve)
  })
})
