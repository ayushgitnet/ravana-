import { create } from 'zustand'
import { useGame } from '../store/game'
import { keyName } from '../game/systems/input'
import { panel, path, current, has, toast, save } from './state'
const original = useGame.getState().settings.bindings
const defaults = {
  ...original,
  attack: original.attack === 'KeyJ' ? 'KeyK' : original.attack,
  walk: original.walk === 'KeyC' ? 'KeyV' : original.walk,
  journal: 'KeyJ',
  map: 'KeyM',
  inventory: 'KeyI',
  companion: 'KeyC',
}
type Keys = typeof defaults
export type Key = keyof Keys
export const labels: Record<Key, string> = {
  left: 'Move left',
  right: 'Move right',
  jump: 'Jump',
  walk: 'Walk',
  dash: 'Dash',
  interact: 'Interact',
  attack: 'Light arrow',
  heal: 'Blessings',
  shield: 'Use herb',
  map: 'Map',
  inventory: 'Inventory',
  companion: 'Orders',
  journal: 'Quests',
}
const key = 'ravana.path.controls'
function read(): Keys {
  let map = { ...defaults }
  try {
    map = { ...map, ...JSON.parse(localStorage.getItem(key) ?? '{}') }
  } catch {}
  const used = new Set<string>()
  for (const k of Object.keys(defaults) as Key[]) {
    const code = map[k]
    if (
      typeof code !== 'string' ||
      used.has(code) ||
      ['Escape', 'Enter', 'ArrowLeft', 'ArrowRight'].includes(code)
    )
      map[k] = [
        'KeyB',
        'KeyH',
        'KeyU',
        'KeyX',
        'KeyT',
        'KeyR',
        'KeyW',
        'KeyZ',
        'KeyY',
        'KeyO',
        'KeyN',
        'KeyL',
        'KeyP',
      ].find((s) => !used.has(s))!
    used.add(map[k])
  }
  return map
}
export const keys = create<Keys>(() => read())
function sync() {
  const settings = useGame.getState().settings
  const { journal, map, inventory, companion, ...bindings } = keys.getState()
  useGame.setState({ settings: { ...settings, bindings } })
}
sync()
export function remap(k: Key, code: string) {
  const map = keys.getState()
  if (['Escape', 'ArrowLeft', 'ArrowRight', 'Enter', 'Tab'].includes(code)) return
  const old = (Object.keys(defaults) as Key[]).find((id) => map[id] === code)
  keys.setState({ ...(old ? { [old]: map[k] } : {}), [k]: code })
  try {
    localStorage.setItem(key, JSON.stringify(keys.getState()))
  } catch {}
  sync()
}
export const label = (k: Key) => keyName(keys.getState()[k])
export function shortcut(e: KeyboardEvent) {
  const { panel: p, mode } = path.getState(),
    map = keys.getState()
  if (mode === 'film' || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Escape') {
    e.preventDefault()
    if (p) panel(null)
    else if (mode === 'play') panel('pause')
    return
  }
  if (mode !== 'play') return
  if (p === 'talk' && /^Digit[1-4]$/.test(e.code)) {
    document.querySelector<HTMLButtonElement>('[data-choice="' + e.code.slice(-1) + '"]')?.click()
    return
  }
  if (p === 'talk' && e.code === map.interact) {
    e.preventDefault()
    e.stopImmediatePropagation()
    document.querySelector<HTMLButtonElement>('.advance')?.click()
    return
  }
  for (const k of ['journal', 'inventory', 'map', 'companion', 'heal', 'shield'] as const) {
    if (map[k] !== e.code) continue
    const target = k === 'heal' ? 'power' : k === 'shield' ? 'inventory' : k
    if (p && p !== target) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (k === 'companion' && !has(current(), 'joined')) return toast('Lakshman is still missing.')
    if (k === 'shield' && !p) {
      consumeHerb()
      return
    }
    panel(p ? null : target)
  }
}

export function consumeHerb() {
  const s = current()
  if (!s.herbs || s.health === 100) {
    toast(s.herbs ? 'Health is full.' : 'The pouch is empty.')
    return
  }
  save({ herbs: s.herbs - 1, health: Math.min(100, s.health + 45) })
  toast('Herb  ·  Vitality restored')
}
