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
    const { mode, paused, settings } = useGame.getState()
    if (!context || mode !== 'play' || paused || settings.music === 0) return
    const notes = [220, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63]
    const when = context.currentTime + 0.015
    tone(notes[phrase % notes.length], when, 1.3, settings.music * 0.07, 'triangle')
    if (phrase % 4 === 0) tone(110, when, 2.8, settings.music * 0.055)
    phrase++
  }, 940)
}

export function stopMusic() { window.clearInterval(ambience); ambience = undefined }

export function chime(kind: 'mote' | 'lamp' | 'shrine' | 'gate' | 'bow' | 'hit') {
  if (!context) return
  const volume = useGame.getState().settings.effects * 0.12
  const notes = { mote: [660, 990], lamp: [392, 523, 784], shrine: [262, 392, 523], gate: [196, 294, 392, 587], bow: [340], hit: [150] }[kind]
  notes.forEach((note, index) => tone(note, context!.currentTime + index * 0.09, kind === 'bow' || kind === 'hit' ? 0.19 : 0.65, volume))
}
