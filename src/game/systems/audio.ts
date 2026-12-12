import {moonTheme} from '../../assets/audio/moonTheme'
import { useGame } from '../../store/game'

let context: AudioContext | undefined
let ambience: number | undefined

function tone(hz: number, start: number, length: number, gain: number, type: OscillatorType = 'sine') {
  if (!context || gain === 0) return
  const node = context.createOscillator()
  const envelope = context.createGain()
  node.type = type
  node.frequency.value = hz
  envelope.gain.setValueAtTime(0, start)
  envelope.gain.linearRampToValueAtTime(gain, start + 0.045)
  envelope.gain.exponentialRampToValueAtTime(0.001, start + length)
  node.connect(envelope).connect(context.destination)
  node.start(start)
  node.stop(start + length + 0.02)
  node.onended = () => { node.disconnect(); envelope.disconnect() }
}

export function enableAudio() {
  try {
    context ??= new AudioContext()
    void context.resume().catch(() => {})
  } catch { /* audio is optional */ }
}

export function forestMusic() {
  if (ambience !== undefined) return
  let phrase = 0
  ambience = window.setInterval(() => {
    const { mode, run, paused, passage, wheel, choice, dialogue, encounter, queue,settings:base } = useGame.getState()
    const settings={music:base.music*(passage||queue.length||mode==='film'?.36:1)}
    if (!context || (mode !== 'play' && mode!=='film' && mode!=='menu') || paused || wheel || choice || dialogue || settings.music === 0) return
    const notes = mode==='menu'?moonTheme:run.stage===29&&mode==='play'?[146,220,293,349,329,220,196,164]:encounter?[164,220,196,164,246,220,196,146]:mode==='film'?[329,392,493,440,392,329,246,293]:[220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63]
    const when = context.currentTime + 0.015
    tone(notes[phrase % notes.length], when, 1.3, settings.music * 0.07, 'triangle')
    if (phrase % 4 === 0) tone(110, when, 2.8, settings.music * 0.055)
    phrase++
  }, 940)
}

export function stopMusic() { window.clearInterval(ambience); ambience = undefined }

const effects = {
  mote: [660, 990], lamp: [392, 523, 784], shrine: [262, 392, 523], gate: [196, 294, 392, 587],
  bow: [340], draw: [190], hit: [150], jump: [235], land: [110], shield: [294, 588], arrows: [493, 587],
}
type Effect = keyof typeof effects

export function chime(kind: Effect) {
  if (!context) return
  const volume = useGame.getState().settings.effects * 0.12
  const short = ['bow', 'draw', 'hit', 'jump', 'land'].includes(kind)
  effects[kind].forEach((note, index) => tone(note, context!.currentTime + index * 0.09, short ? 0.14 : 0.65, short ? volume * 0.55 : volume))
}
