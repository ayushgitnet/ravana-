import { create } from 'zustand'
import { defaultBindings, type Bindings } from '../game/systems/input'
import { loadRun, newRun, saveRun, type Run } from '../game/systems/save'

export type Language = 'en' | 'hi'
export type Settings = {
  language: Language
  graphics: 'low' | 'medium' | 'high'
  music: number
  effects: number
  touch: boolean
  bindings: Bindings
}
export type Dialogue = 'guide' | 'shrine' | 'ending'
export type Notice = 'lamp' | 'fall' | 'locked' | 'saved' | 'saveFailed' | 'healed' | 'boosted' | 'recover'
  | 'noArrows' | 'restocked' | 'fullQuiver' | 'guarded'
export type Prompt = 'guide' | 'shrine' | 'light' | 'gate' | 'chest'

const settingsKey = 'ravana.settings.v1'
const defaults: Settings = {
  language: 'en', graphics: 'medium', music: 0.32, effects: 0.55,
  touch: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches,
  bindings: { ...defaultBindings },
}
function readSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem(settingsKey) ?? '{}')
    const volume = (value: unknown, fallback: number) => typeof value === 'number' && value >= 0 && value <= 1 ? value : fallback
    const bindings = { ...defaultBindings } as Bindings
    for (const action of Object.keys(bindings) as (keyof Bindings)[]) {
      const code = raw?.bindings?.[action]
      if (typeof code === 'string' && /^[A-Za-z0-9]{1,24}$/.test(code)) bindings[action] = code
    }
    for (const [action, fallback] of [['shield', 'KeyG'], ['walk', 'KeyV']] as const) {
      if (raw?.bindings?.[action] !== undefined) continue
      const used = new Set(Object.entries(bindings).filter(([key]) => key !== action).map(([, code]) => code))
      if (used.has(bindings[action])) bindings[action] = [fallback, 'KeyB', 'KeyN', 'KeyM'].find(code => !used.has(code)) ?? bindings[action]
    }
    return {
      language: raw?.language === 'hi' ? 'hi' : 'en',
      graphics: raw?.graphics === 'low' || raw?.graphics === 'high' ? raw.graphics : 'medium',
      music: volume(raw?.music, defaults.music), effects: volume(raw?.effects, defaults.effects),
      touch: typeof raw?.touch === 'boolean' ? raw.touch : defaults.touch, bindings,
    }
  } catch { return defaults }
}

type GameState = {
  mode: 'menu' | 'play' | 'complete'
  run: Run
  saved: Run | null
  settings: Settings
  health: number
  energy: number
  boostSeconds: number
  paused: boolean
  dialogue: Dialogue | null
  prompt: Prompt | null
  notice: { id: Notice; sequence: number } | null
  start: (resume?: boolean) => void
  menu: () => void
  updateRun: (run: Run) => boolean
  settingsChange: (patch: Partial<Settings>) => void
  notify: (id: Notice) => void
}

export const useGame = create<GameState>((set, get) => ({
  mode: 'menu', run: newRun(), saved: loadRun(), settings: readSettings(),
  health: 100, energy: 100, boostSeconds: 0, paused: false, dialogue: null, prompt: null, notice: null,
  start: (resume = false) => {
    const saved = get().saved
    const run = resume && saved ? saved : newRun()
    set({ run, health: 100, energy: 100, boostSeconds: 0, mode: run.completed ? 'complete' : 'play', paused: false, dialogue: null, notice: null, prompt: null })
  },
  menu: () => set({ mode: 'menu', paused: false, dialogue: null, notice: null, prompt: null }),
  updateRun: run => {
    const stored = saveRun(run)
    set(stored ? { run, saved: run } : { run })
    return stored
  },
  settingsChange: patch => {
    const settings = { ...get().settings, ...patch }
    try { localStorage.setItem(settingsKey, JSON.stringify(settings)) } catch { /* runtime settings stay active */ }
    set({ settings })
  },
  notify: id => set(state => ({ notice: { id, sequence: (state.notice?.sequence ?? 0) + 1 } })),
}))
