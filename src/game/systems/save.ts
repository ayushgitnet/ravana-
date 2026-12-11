import { stages } from '../levels/stages'

export const saveKey = 'ravana.forest.v1'
export type Run = {
  version: 2
  stage: number
  shrine: boolean
  lamps: string[]
  motes: string[]
  defeated: string[]
  gifts: string[]
  bankedXp: number
  completed: boolean
}

export const newRun = (): Run => ({
  version: 2, stage: 0, shrine: false, lamps: [], motes: [], defeated: [], gifts: [], bankedXp: 0, completed: false,
})
export const gateReady = (run: Run) => {
  const stage = stages[run.stage]
  return stage.lamps.every(lamp => run.lamps.includes(lamp.id))
    && stage.enemies.every(enemy => run.defeated.includes(enemy.id))
}
export const experience = (run: Run) => run.bankedXp + run.motes.length * 10 + run.lamps.length * 20
  + run.defeated.length * 30 + (run.completed ? 100 : 0)

export function addDiscovery(run: Run, type: 'lamps' | 'motes' | 'defeated' | 'gifts', id: string): Run {
  const stage = stages[run.stage]
  const definitions = type === 'defeated' ? stage.enemies : stage[type]
  return definitions.some(item => item.id === id) && !run[type].includes(id)
    ? { ...run, [type]: [...run[type], id] }
    : run
}

export function advanceRun(run: Run): Run {
  if (run.completed || !gateReady(run)) return run
  if (run.stage === stages.length - 1) return { ...run, completed: true }
  return { ...newRun(), stage: run.stage + 1, bankedXp: experience(run) + 100 }
}

export function parseRun(json: string | null): Run | null {
  try {
    const data = JSON.parse(json ?? 'null')
    if (![1, 2].includes(data?.version) || !Array.isArray(data.lamps) || !Array.isArray(data.motes)) return null
    const stage = data.version === 2 ? data.stage : 0
    if (!Number.isInteger(stage) || stage < 0 || stage >= stages.length) return null
    let run = { ...newRun(), stage, shrine: data.shrine === true,
      bankedXp: Number.isSafeInteger(data.bankedXp) && data.bankedXp >= 0 ? data.bankedXp : 0 }
    for (const type of ['lamps', 'motes', 'defeated', 'gifts'] as const) {
      if (!Array.isArray(data[type])) continue
      for (const id of data[type]) run = addDiscovery(run, type, id)
    }
    if (data.version === 1 && data.completed === true && run.lamps.length === stages[0].lamps.length) {
      return { ...newRun(), stage: 1, bankedXp: experience(run) + 100 }
    }
    return { ...run, completed: stage === stages.length - 1 && data.completed === true && gateReady(run) }
  } catch {
    return null
  }
}

export function loadRun() {
  try { return parseRun(localStorage.getItem(saveKey)) } catch { return null }
}

export function saveRun(run: Run) {
  try { localStorage.setItem(saveKey, JSON.stringify(run)); return true } catch { return false }
}
