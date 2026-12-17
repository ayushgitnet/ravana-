import { profiles, type Line, type Speaker, type Channel } from './catalog'

type Mixer = {
  context: () => AudioContext | undefined
  output: (channel: Channel) => AudioNode
  level: (channel: Channel) => number
  space: () => string
  browserEnabled?: () => boolean
  duck: (on: boolean) => void
}
type Cue = {
  line: Line
  priority?: number
  onStart?: () => void
  onBeat?: (index: number) => void
  onEnd?: (audible: boolean) => void
}
export const browserAssignments: Partial<Record<Speaker, string>> = {}

export function hindiVoices(voices: SpeechSynthesisVoice[]) {
  const suitable = voices.filter(v => /^hi([-_]|$)/i.test(v.lang))
  return [...new Map(suitable.map(v => [v.voiceURI || v.name,v])).values()]
}
export function assignVoices(voices: SpeechSynthesisVoice[]) {
  const pool = hindiVoices(voices)
  const result = new Map<Speaker, SpeechSynthesisVoice>()
  if (!pool.length) return result
  const speakers = Object.keys(profiles) as Speaker[]
  for (const id of speakers) {
    const preferred = browserAssignments[id] || profiles[id].fallback
    const selected = pool.find(v => preferred && (v.voiceURI === preferred || v.name === preferred))
    if (selected) result.set(id, selected)
  }
  for (const id of speakers) {
    if (result.has(id)) continue
    const used = [...result.values()]
    const count = (v: SpeechSynthesisVoice) => used.filter(x => x === v).length
    const female = profiles[id].voiceId.startsWith('hf')
    const rank = (v: SpeechSynthesisVoice) => count(v) * 4 +
      (/\bfemale\b/i.test(v.name) ? Number(!female) : /\bmale\b/i.test(v.name) ? Number(female) : .5)
    result.set(id, [...pool].sort((a,b) => rank(a) - rank(b))[0])
  }
  return result
}

export class VoiceManager {
  private mixer: Mixer
  private cache = new Map<string, Promise<{audio:AudioBuffer; starts:number[]}>>()
  private queue: Cue[] = []
  private current?: Cue
  private last?: Cue
  private synth?: SpeechSynthesis
  private cast = new Map<Speaker, SpeechSynthesisVoice>()
  private paused = false
  private resumeJob?: () => void
  private stopJob?: () => void
  private pauseJob?: () => void
  private utterance?: SpeechSynthesisUtterance
  private audible = false


  constructor(mixer: Mixer) { this.mixer = mixer }
  private refresh = () => { this.cast = assignVoices(this.synth?.getVoices() ?? []) }
  discover() {
    const synth = window.speechSynthesis
    if (synth !== this.synth) {
      this.synth?.removeEventListener?.('voiceschanged', this.refresh)
      this.synth = synth
      synth?.addEventListener?.('voiceschanged', this.refresh)
    }
    this.refresh()
    return new Set(this.cast.values()).size
  }
  private buffer(line: Line) {
    const ctx = this.mixer.context()
    const p = profiles[line.voiceProfile]
    if (!ctx || p.provider === 'browser') return
    const file = p.takes[line.id]?.[line.emotion] ?? p.recordings[line.id] ?? line.audioFile
    const key = file
    const cached = this.cache.get(key)
    if (cached) return cached
    const signal = AbortSignal.timeout(6500)
    const load = async () => {
      for (const take of [{audioFile:file, starts:line.beats.map(b => b.startMs)}, ...(line.alternatives ?? [])]) {
        try {
          const response = await fetch(import.meta.env.BASE_URL + 'assets/audio/voices/' + take.audioFile, {signal})
          if (response.ok) return { audio: await ctx.decodeAudioData(await response.arrayBuffer()), starts:take.starts }
        } catch { /* Try another approved or provisional recording with the same script. */ }
      }
      throw Error(file)
    }
    const task = load().catch(error => { this.cache.delete(key); throw error })
    if (this.cache.size >= 24) this.cache.delete(this.cache.keys().next().value!)
    this.cache.set(key,task)
    return task
  }
  preload(lines: Line[]) {
    for (const line of lines) if (this.mixer.level(profiles[line.voiceProfile].channel))
      void this.buffer(line)?.catch(() => {})
  }
  enqueue(cue: Cue) {
    if (!this.current) return this.play(cue)
    this.queue.push(cue)
    this.queue.sort((a,b) => (b.priority ?? 0) - (a.priority ?? 0))
  }
  play(request: Cue) {
    if (this.current && (this.current.priority ?? 0) > (request.priority ?? 0)) return false
    this.cancel()
    this.run(request)
    return true
  }
  replay() { if (this.last) this.play(this.last) }
  private run(request: Cue) {
    const cue = this.current = this.last = { ...request }
    const p = profiles[cue.line.voiceProfile]
    if (!this.mixer.level(p.channel)) return this.finish(cue)
    const task = this.buffer(cue.line)
    if (!task) return this.browser(cue)
    void task.then(({audio, starts}) => {
      if (this.current !== cue) return
      const ctx = this.mixer.context()!
      if (ctx.state === 'suspended') return this.browser(cue)
      const gain = ctx.createGain()
      gain.gain.value = p.volume
      gain.connect(this.mixer.output(p.channel))
      const room = this.mixer.space()
      const wet = room === 'cave' ? .07 : room === 'temple' ? .052 : room === 'ashram' ? .012 : Math.min(.025,p.reverb)
      if (wet) {
        const echo = ctx.createDelay(), amount = ctx.createGain(), low = ctx.createBiquadFilter()
        echo.delayTime.value = room === 'cave' ? .082 : .049
        low.frequency.value = 3600
        amount.gain.value = wet
        echo.connect(low).connect(amount).connect(gain)
        // Feed reflections separately so cancelling disconnects the tail as well.
        this.recording(cue, audio, gain, starts, echo)
      } else this.recording(cue, audio, gain, starts)
    }).catch(() => this.browser(cue))
  }
  private recording(cue: Cue, audio: AudioBuffer, gain: GainNode, starts: number[], echo?: DelayNode) {
    const ctx = this.mixer.context()!
    let source: AudioBufferSourceNode | undefined, offset = 0, start = 0
    let beat = 0
    let clock: ReturnType<typeof setInterval> | undefined
    const stop = () => {
      clearInterval(clock)
      if (!source) return
      source.onended = null
      source.stop()
      source.disconnect()
      source = undefined
    }
    const begin = () => {
      source = ctx.createBufferSource()
      source.buffer = audio
      source.connect(gain)
      if (echo) source.connect(echo)
      source.onended = () => this.finish(cue)
      start = ctx.currentTime
      source.start(0,offset)
      if (starts.length > 1 && cue.onBeat) {
        clock = setInterval(() => {
          if (this.current !== cue || this.paused) return
          const elapsed = (ctx.currentTime - start + offset) * 1000
          while (beat + 1 < starts.length && elapsed >= starts[beat + 1]) cue.onBeat?.(++beat)
        }, 32)
      }
      this.started(cue)
    }
    this.stopJob = () => { stop(); gain.disconnect(); echo?.disconnect() }
    this.pauseJob = () => { offset += ctx.currentTime - start; stop(); this.resumeJob = begin }
    if (this.paused) this.resumeJob = begin
    else begin()
  }
  private browser(cue: Cue) {
    if (this.current !== cue) return
    if (this.paused) { this.resumeJob = () => this.browser(cue); return }
    if (!this.mixer.browserEnabled?.() && profiles[cue.line.voiceProfile].provider !== 'browser') return this.finish(cue)
    this.discover()
    const synth = this.synth, p = profiles[cue.line.voiceProfile]
    const voice = this.cast.get(cue.line.voiceProfile)
    if (!synth || !voice || !/[\u0900-\u097f]/.test(cue.line.spokenText)) return this.finish(cue)
    const u = this.utterance = new SpeechSynthesisUtterance(cue.line.spokenText)
    u.lang = p.language
    u.voice = voice
    u.volume = Math.min(1,p.volume * this.mixer.level(p.channel))
    u.onboundary = e => {
      if (this.current !== cue) return
      let position = 0
      for (const [index, beat] of cue.line.beats.entries()) {
        position += beat.spokenText.length + 1
        if (e.charIndex < position) { cue.onBeat?.(index); return }
      }
    }
    let timer: ReturnType<typeof setTimeout>
    const watchdog = () => { timer = setTimeout(() => this.finish(cue), 8000 + cue.line.spokenText.length * 200) }
    u.onstart = () => this.started(cue)
    u.onend = u.onerror = () => this.finish(cue)
    this.stopJob = () => { clearTimeout(timer); synth.cancel(); synth.resume() }
    this.pauseJob = () => { clearTimeout(timer); synth.pause(); this.resumeJob = () => { synth.resume(); watchdog() } }
    watchdog()
    try { synth.speak(u) } catch { this.finish(cue) }
  }
  private started(cue: Cue) {
    if (this.current !== cue) return
    this.mixer.duck(!this.paused)
    if (!this.audible) cue.onStart?.()
    this.audible = true
  }
  private finish(cue: Cue) {
    if (this.current !== cue) return
    if (this.paused) { this.resumeJob = () => this.finish(cue); return }
    const audible = this.audible
    this.stop()
    cue.onEnd?.(audible)
    if (!this.current && this.queue.length) this.run(this.queue.shift()!)
  }
  pause() {
    if (this.paused || !this.current) return
    this.paused = true
    this.pauseJob?.()
    this.mixer.duck(false)
  }
  resume() {
    if (!this.paused) return
    this.paused = false
    if (this.audible) this.mixer.duck(true)
    const resume = this.resumeJob
    this.resumeJob = undefined
    resume?.()
  }
  private stop() {
    this.current = undefined
    this.stopJob?.()
    this.stopJob = this.pauseJob = this.resumeJob = this.utterance = undefined
    this.paused = false
    if (this.audible) this.mixer.duck(false)
    this.audible = false
  }
  updateLevel() {
    if (!this.current) return
    const p = profiles[this.current.line.voiceProfile]
    const level = this.mixer.level(p.channel)
    if (!level) this.finish(this.current)
    else if (this.utterance) this.utterance.volume = level * p.volume
  }
  cancel() { this.queue = []; this.stop() }
}

