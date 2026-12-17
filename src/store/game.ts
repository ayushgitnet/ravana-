import { create } from 'zustand'
import { defaultBindings, type Bindings } from '../game/systems/input'
import { loadRun, newRun, saveRun, type Run } from '../game/systems/save'

export type Language = 'en' | 'hi'
export type Settings = {
  language: Language
  graphics: 'low' | 'medium' | 'high'
  difficulty:keyof typeof import('../game/systems/encounters').modes
  reduced:boolean
  master: number
  ambience: number
  narrator: number
  puzzleVoice: number
  browserVoice: boolean
  acting: boolean
  puzzleHints: boolean
  autoplay: boolean
  voice:number
  captions:boolean
  music: number
  effects: number
  touch: boolean
  bindings: Bindings
}
export type Dialogue = 'guide' | 'shrine' | 'ending'
export type Notice = 'lamp' | 'fall' | 'locked' | 'saved' | 'saveFailed' | 'healed' | 'boosted' | 'recover'
  | 'noArrows' | 'restocked' | 'fullQuiver' | 'guarded'
export type Prompt = 'guide' | 'shrine' | 'light' | 'gate' | 'chest' | 'enterCave' | 'exitCave' | 'relic'

const settingsKey = 'ravana.settings.v1'
const defaults: Settings = {
  browserVoice: false, master: 1, ambience: .55, narrator: .8, puzzleVoice: .8, acting: true, puzzleHints: true, autoplay: false,
  difficulty:'Yoddha',reduced:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches,voice:.8,captions:true, language: 'en', graphics: 'medium', music: 0.32, effects: 0.55,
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
      master: volume(raw?.master, 1), ambience: volume(raw?.ambience, volume(raw?.effects, .55)),
      narrator: volume(raw?.narrator, volume(raw?.voice, .8)),
      puzzleVoice: volume(raw?.puzzleVoice, volume(raw?.voice, .8)),
      browserVoice: raw?.browserVoice === true,
      acting: raw?.acting !== false, puzzleHints: raw?.puzzleHints !== false, autoplay: raw?.autoplay === true,
      language: raw?.language === 'hi' ? 'hi' : 'en',
      graphics: raw?.graphics === 'low' || raw?.graphics === 'high' ? raw.graphics : 'medium',
      difficulty:raw?.difficulty==='Katha'||raw?.difficulty==='Mahaveer'?raw.difficulty:'Yoddha',reduced:raw?.reduced??defaults.reduced,voice:volume(raw?.voice,.8), captions:raw?.captions!==false, music: volume(raw?.music, defaults.music), effects: volume(raw?.effects, defaults.effects),
      touch: typeof raw?.touch === 'boolean' ? raw.touch : defaults.touch, bindings,
    }
  } catch { return defaults }
}

type GameState = {
  inCave:boolean
  activePower:number|null
  passage:boolean
  replaying:boolean
  choice:boolean
  encounter:boolean
  wheel:boolean
  cast:number|null
  queue:import('../game/story').Line[]
  mode: 'menu' | 'film' | 'play' | 'complete'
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
  inCave:false,activePower:null,passage:false,replaying:false,choice:false,encounter:false,wheel:false,cast:null,queue:[],mode: 'menu', run: newRun(), saved: loadRun(), settings: readSettings(),
  health: 100, energy: 100, boostSeconds: 0, paused: false, dialogue: null, prompt: null, notice: null,
  start: (resume = false) => {
    const saved = get().saved
    const run = resume && saved ? saved : newRun()
    set({ inCave:false,activePower:null,passage:false,replaying:false,choice:false,encounter:false,wheel:false,cast:null,queue:[],run, health: 100, energy: 100, boostSeconds: 0, mode: run.completed ? 'complete' : 'play', paused: false, dialogue: null, notice: null, prompt: null })
  },
  menu: () => set({ queue:[],mode: 'menu', paused: false, dialogue: null, notice: null, prompt: null }),
  updateRun: run => {
    if(get().replaying){set({run});return true}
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
