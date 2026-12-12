import { create } from 'zustand'
import { world, roomIds, type Room } from './world'
import { useGame } from '../store/game'
import { parseRun, saveKey } from '../game/systems/save'
export const pathKey = 'ravana.path.v1'
export const orders = ['Follow', 'Assist', 'Wait', 'Interact'] as const
export type Order = (typeof orders)[number]
export type Journey = {
  version: 1
  arc: 'forest'
  room: Room
  x: number
  feet: number
  seen: Room[]
  flags: string[]
  order: Order
  wait?: [Room, number, number]
  health: number
  energy: number
  arrows: number
  herbs: number
  tracked: string
  puzzles: Record<string, number[]>
  active: string
  minutes: number
}
export const fresh = (): Journey => ({
  version: 1,
  arc: 'forest',
  room: 'grove',
  x: 119,
  feet: 254,
  seen: ['grove'],
  flags: [],
  order: 'Follow',
  health: 100,
  energy: 100,
  arrows: 15,
  herbs: 1,
  tracked: '',
  puzzles: {},
  active: '',
  minutes: 0,
})
export const has = (s: Journey, id: string) => s.flags.includes(id)
export const maxEnergy = (s: Journey) => (has(s, 'votive') ? 130 : 100)
export const bagSize = (s: Journey) => (has(s, 'supplied') ? 5 : 2)
export function deserialize(raw: string | null, legacy: string | null): Journey | null {
  try {
    if (!raw) {
      const old = parseRun(legacy)
      return old ? { ...fresh(), flags: ['legacy'], arrows: old.arrows } : null
    }
    const v = JSON.parse(raw)
    if (v?.version !== 1 || !roomIds.includes(v.room) || !Array.isArray(v.flags) || !Array.isArray(v.seen))
      return null
    const room = world[v.room as Room]
    const cap = (key: string, max: number, otherwise: number) =>
      Number.isFinite(v[key]) ? Math.min(max, Math.max(0, v[key])) : otherwise
    let x = cap('x', room.width - 12, 110),
      feet = cap('feet', 254, 254)
    if (feet !== 254 && !room.ledges.some(([a, b, y]) => x >= a - 4 && x <= b + 4 && y === feet)) feet = 254
    const puzzles: Journey['puzzles'] = {}
    for (const [k, a] of Object.entries(v.puzzles ?? {})) {
      if (!Array.isArray(a) || !a.every((n) => Number.isInteger(n) && n >= 0 && n <= 9)) continue
      const valid =
        k === 'mirror'
          ? a.length === 4 && a.every((n) => n < 2)
          : k === 'dial'
            ? a.length === 3 && a.every((n) => n < 3)
            : k === 'song'
              ? a.length === 1 && a[0] < 3
              : k === 'book'
                ? a.length <= 4 && a.every((n, i) => n === [2, 1, 3, 0][i])
                : k === 'atri'
                  ? a.length === 3 && a.reduce((x, y) => x + y, 0) === 6
                  : ['shrine', 'temple', 'memory'].includes(k) && a.length <= 3 && a.every((n, i) => n === i)
      if (valid) puzzles[k] = a
    }
    return {
      ...fresh(),
      wait:
        Array.isArray(v.wait) &&
        v.wait.length === 3 &&
        roomIds.includes(v.wait[0]) &&
        v.wait.slice(1).every(Number.isFinite)
          ? v.wait
          : undefined,
      room: v.room,
      x: Math.max(12, x),
      feet,
      puzzles,
      flags: v.flags.filter((f: unknown) => typeof f === 'string'),
      seen: roomIds.filter((r) => v.seen.includes(r) || v.room === r),
      order: orders.includes(v.order) ? v.order : 'Follow',
      health: cap('health', 100, 100),
      arrows: cap('arrows', 30, 15),
      energy: cap('energy', 130, 100),
      herbs: cap('herbs', 5, 1),
      minutes: cap('minutes', 1e6, 0),
      tracked: typeof v.tracked === 'string' ? v.tracked : '',
      active: typeof v.active === 'string' ? v.active : '',
    }
  } catch {
    return null
  }
}
export function readJourney() {
  try {
    return deserialize(localStorage.getItem(pathKey), localStorage.getItem(saveKey))
  } catch {
    return null
  }
}
export type Panel =
  | 'credits'
  | 'new'
  | 'pause'
  | 'settings'
  | 'inventory'
  | 'journal'
  | 'map'
  | 'companion'
  | 'lore'
  | 'power'
  | 'talk'
  | 'dial'
  | 'mirror'
  | 'guardian'
  | 'book'
  | 'herb'
  | 'atri'
  | 'bond'
export type Speaker =
  'Ram' | 'Rishi Aruna' | 'Lakshman' | 'Sita' | 'Mayuraksha' | 'Atri' | 'Anasuya' | 'Vishwamitra' | 'Inscription'
export type Line = [Speaker, string, string?]
export type Talk = { lines: Line[]; end?: () => void; choices?: [string, () => void][] }
type Session = {
  s: Journey
  mode: 'title' | 'film' | 'play'
  panel: Panel | null
  focus: string
  caption: string
  notice: string
  talk: Talk | null
  herb: string
  failed: boolean
  replay: boolean
}
export const path = create<Session>(() => ({
  s: readJourney() ?? fresh(),
  mode: 'title',
  panel: null,
  focus: '',
  caption: '',
  notice: '',
  talk: null,
  herb: '',
  failed: false,
  replay: false,
}))
export const current = () => path.getState().s
export function save(patch: Partial<Journey> = {}, ...flags: string[]) {
  const prev = current()
  const s = { ...prev, ...patch, flags: [...new Set([...prev.flags, ...flags])] }
  let failed = false
  try {
    localStorage.setItem(pathKey, JSON.stringify(s))
  } catch {
    failed = true
  }
  path.setState({ s, failed })
}
export function start(resume = false) {
  const s = resume ? (readJourney() ?? fresh()) : fresh()
  path.setState({ s, mode: 'play', focus: '', notice: '', caption: '', talk: null, replay: false })
  useGame.setState({ mode: 'play', health: s.health, energy: s.energy, paused: false })
  save()
  panel(null)
}
export function panel(p: Panel | null) {
  useGame.setState({ paused: !!p })
  path.setState({ panel: p })
}
let timer: number
export function toast(notice: string) {
  path.setState({ notice })
  window.clearTimeout(timer)
  timer = window.setTimeout(() => path.setState({ notice: '' }), 3600)
}
export function talk(lines: Line[], end?: () => void, choices?: Talk['choices']) {
  path.setState({ talk: { lines, end, choices } })
  panel('talk')
}
export function travel(to: Room) {
  const s = current(),
    entrance = world[to].sites.find((i) => i.to === s.room)
  save({ room: to, seen: [...new Set([...s.seen, to])], x: entrance?.x ?? 87, feet: entrance?.y ?? 254 })
  path.setState({ focus: '', notice: '' })
  panel(null)
}
