import { VoiceManager } from './voices/VoiceManager'
import type { Channel } from './voices/catalog'
import { useGame } from '../store/game'
import { moonTheme } from '../assets/audio/moonTheme'
const recordings = import.meta.glob<string>('../assets/audio/*.{mp3,wav,ogg,m4a}', {
  eager: true,
  import: 'default',
  query: '?url',
})
export const theme = Object.entries(recordings).find(([name]) => /ravana|suno|theme/i.test(name))?.[1]
const songs: Record<string, number[]> = {
  title: moonTheme,
  court: [220, 330, 440, 494, 554, 440, 330, 277],
  exile: [196, 294, 392, 370, 294, 247, 220, 196],
  valley: [165, 247, 330, 370, 494, 440, 330, 247],
  ashram: [220, 330, 277, 440, 330, 494, 440, 277],
  temple: [147, 220, 294, 349, 440, 349, 330, 294],
  cave: [123, 185, 247, 262, 370, 247, 185, 165],
  guardian: [110, 165, 220, 233, 330, 233, 175, 165],
  reunion: [196, 247, 294, 392, 494, 440, 392, 294],
}
const speech = {} as Record<Channel, GainNode>
let effects: GainNode, themeBus: GainNode
let rustle: AudioBuffer
let ctx: AudioContext,
  bus: GainNode,
  wind: GainNode,
  music: HTMLAudioElement | undefined,
  place = 'title',
  beat = 0,
  duck = false
const options = () => useGame.getState().settings
function note(hz: number, volume: number, length: number, out: AudioNode, delay = 0) {
  const start = ctx.currentTime + delay
  for (const [ratio, amount] of [
    [1, 1],
    [2.002, 0.26],
    [3.01, 0.12],
    [4.04, 0.04],
  ]) {
    const osc = ctx.createOscillator(),
      g = ctx.createGain()
    osc.frequency.value = hz * ratio
    g.gain.setValueAtTime(0, start)
    g.gain.linearRampToValueAtTime(volume * amount, start + 0.026)
    g.gain.exponentialRampToValueAtTime(0.00001, start + length / Math.sqrt(ratio))
    osc.connect(g).connect(out)
    osc.start(start)
    osc.stop(start + length)
  }
}
function mix() {
  if (!ctx) return
  const settings = options()
  const volume = settings.master * settings.music * (duck ? 0.22 : 1)
  const recorded = place === 'title' && music
  if (music) {
    themeBus.gain.setTargetAtTime(volume,ctx.currentTime,duck ? .09 : .48)
    if (!recorded) music.pause()
    else if (music.paused)
      void music.play().catch(() => {
        music = undefined
        mix()
      })
  }
  bus.gain.setTargetAtTime(recorded ? 0 : volume, ctx.currentTime, duck ? 0.09 : 0.48)
  effects.gain.setTargetAtTime(settings.effects * settings.master,ctx.currentTime,.03)
  for (const key of Object.keys(speech) as Channel[])
    speech[key].gain.setTargetAtTime(level(key),ctx.currentTime,.02)
  wind.gain.setTargetAtTime(settings.ambience * settings.master * (duck ? .38 : 1) * (place === 'cave' ? 0.12 : 0.036), ctx.currentTime, 0.4)
}
function pulse() {
  if (document.hidden || (place === 'title' && music)) return
  const song = songs[place] ?? moonTheme
  if (beat % 4 === 0) note(song[0] / 2, 0.1, 4, bus)
  note(song[beat % 8], 0.09, 2.1, bus)
  if (!duck && beat % 6 === 1 && place === 'valley')
    for (let n = 0; n < 3; n++) note(1450 + n * 188, 0.012, 0.24, bus, 0.24 + n * 0.12)
  beat++
}
export function awaken() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume()
    return
  }
  if (!window.AudioContext) return
  ctx = new AudioContext()
  const channel = () => {
    const gain = ctx.createGain()
    gain.connect(ctx.destination)
    return gain
  }
  effects = channel()
  speech.voice = channel()
  speech.narrator = channel()
  speech.puzzleVoice = channel()
  voices.discover()
  bus = ctx.createGain()
  bus.connect(ctx.destination)
  wind = ctx.createGain()
  wind.connect(ctx.destination)
  const noise = (rustle = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)),
    a = noise.getChannelData(0)
  for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  source.buffer = noise
  source.loop = true
  filter.frequency.value = 580
  source.connect(filter).connect(wind)
  source.start()
  if (theme) {
    music = new Audio(theme)
    music.loop = true
    themeBus = channel()
    ctx.createMediaElementSource(music).connect(themeBus)
  }
  mix()
  pulse()
  window.setInterval(pulse, 930)
  useGame.subscribe((s, old) => {
    if (s.settings !== old.settings) {
      mix()
      voices.updateLevel()
    }
  })
}
export function score(key: string) {
  if (place !== key) {
    place = key
    beat = 0
    mix()
  }
}
export function footfall(leaf: boolean) {
  if (!ctx || !options().effects) return
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  source.buffer = rustle
  filter.frequency.value = leaf ? 1120 : 530
  gain.gain.setValueAtTime(0.12, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.145)
  source.connect(filter).connect(gain).connect(effects)
  source.start(0, Math.random() * 2, 0.16)
}
export function ring(n = 0) {
  if (ctx) note([392, 494, 587, 784, 988][n % 5], 0.11, 1.7, effects)
}

function level(channel: Channel) {
  const settings = options()
  return settings.acting ? settings.master * settings[channel] : 0
}

export const voices = new VoiceManager({
  context: () => ctx,
  browserEnabled: () => options().browserVoice,
  output: channel => speech[channel],
  space: () => place,
  level,
  duck: on => {
    if (on === duck) return
    duck = on
    mix()
  },
})
export const hush = () => voices.cancel()
