import { afterEach, describe, expect, it, vi } from 'vitest'
import { assignVoices, browserAssignments, VoiceManager } from '../path/voices/VoiceManager'
import { lines, profiles, routeHints } from '../path/voices/catalog'
import { quests } from '../path/quests'
import { shots } from '../path/Film'
import { roomIds } from '../path/world'

const hindi = (n: number) => ({ lang:'hi-IN', name:'Test ' + n, voiceURI:'hi-' + n } as SpeechSynthesisVoice)
afterEach(() => {
  vi.unstubAllGlobals()
  delete browserAssignments.rama
})

describe('voice direction', () => {
  it('covers every route and room with separate Roman and Devanagari scripts', () => {
    for (const q of quests) for (const [flag] of q.steps) expect(routeHints[flag]?.speakerId).toBe('lakshman')
    for (const id of roomIds) expect(lines).toHaveProperty('room_' + id)
    for (const [id,line] of Object.entries(lines)) {
      expect(line.id).toBe(id)
      expect(line.subtitle).not.toMatch(/[ऀ-ॿ]/)
      expect(line.spokenText).toMatch(/[अ-ह]/)
      expect(line.spokenText).not.toMatch(/[a-z]/i)
      expect(profiles[line.speakerId].recordings[id]).toBe(line.audioFile)
    }
  })
  it('casts distinct styles and recordings across the opening, forest, and auditions', () => {
    expect(shots.map(s => s[2].speakerId)).toEqual([
      'narrator','narrator','narrator','kaikeyi','dasharath','kaikeyi','dasharath',
      'rama','sita','lakshman','narrator','narrator',
    ])
    expect(lines.sage_warning.speakerId).toBe('forest_sage')
    expect(lines.dial_clue.speakerId).toBe('puzzle_narrator')
    expect(lines.sample_ravana.speakerId).toBe('ravana')
    const cast = Object.values(profiles)
    expect(new Set(cast.map(p => p.voiceId)).size).toBe(cast.length)
    for (const profile of cast) expect(Object.keys(profile.recordings).length).toBeGreaterThan(0)
  })
  it('keeps complete directed performances and monotonic subtitle timings', () => {
    const demo = Object.values(lines).filter(line => line.source !== 'kokoro')
    expect(demo).toHaveLength(30)
    expect(new Set(demo.map(line=>line.speakerId)).size).toBe(8)
    for (const line of demo) {
      expect(line.source).not.toBe('missing')
      expect(line.beats.map(b=>b.subtitle).join(' ')).toBe(line.subtitle)
      expect(line.beats.map(b=>b.spokenText).join(' ')).toBe(line.spokenText)
      expect(line.beats[0].startMs).toBe(0)
      expect(line.gapMs).toBeGreaterThanOrEqual(200)
      for(const [index,b] of line.beats.entries()){
        expect(b.startMs).toBeLessThan(line.durationMs)
        if(index) expect(b.startMs).toBeGreaterThan(line.beats[index-1].startMs)
      }
    }
  })
  it('keeps browser speech off unless explicitly enabled', () => {
    const manager = new VoiceManager({context:()=>undefined,space:()=>'',level:()=>1,
      output:()=>({} as AudioNode),duck:vi.fn()})
    const onEnd=vi.fn()
    manager.play({line:lines.film_grief,onEnd})
    expect(onEnd).toHaveBeenCalledWith(false)
  })
  it('respects manual Hindi assignments and rejects English even with an Indian locale', () => {
    const en = {lang:'en-IN'} as SpeechSynthesisVoice
    expect(assignVoices([en]).size).toBe(0)
    const pool = [hindi(0),hindi(1),hindi(2)]
    browserAssignments.rama = 'hi-2'
    const map = assignVoices([en,...pool])
    expect(map.get('rama')).toBe(pool[2])
    expect(map.get('lakshman')).not.toBe(pool[2])
    expect(new Set(assignVoices([pool[0]]).values()).size).toBe(1)
  })
  it('falls back on missing files, protects priorities and drains only current speech', async () => {
    const utterances: SpeechSynthesisUtterance[] = []
    let available: SpeechSynthesisVoice[] = []
    const synth = {
      cancel: vi.fn(), resume: vi.fn(), pause: vi.fn(), getVoices: () => available,
      addEventListener: vi.fn(),
      speak: (u: SpeechSynthesisUtterance) => { utterances.push(u); u.onstart?.({} as SpeechSynthesisEvent) },
    }
    vi.stubGlobal('window',{speechSynthesis:synth})
    vi.stubGlobal('SpeechSynthesisUtterance',class { text: string; constructor(text:string) { this.text=text } })
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false}))
    const manager = new VoiceManager({
      level: () => 1, context: () => ({} as AudioContext), output: () => ({} as AudioNode),
      browserEnabled: () => true, space: () => 'valley', duck: vi.fn(),
    })
    expect(manager.discover()).toBe(0)
    available = [hindi(0),hindi(1)]
    synth.addEventListener.mock.calls[0][1]()
    manager.play({line:lines.film_duty, priority:3})
    expect(manager.play({line:lines.dial_clue,priority:1})).toBe(false)
    manager.enqueue({line:lines.film_brother})
    await vi.waitFor(() => expect(utterances).toHaveLength(1))
    expect(utterances[0].text).toBe(lines.film_duty.spokenText)
    manager.pause()
    manager.resume()
    expect(synth.pause).toHaveBeenCalledOnce()
    utterances[0].onend?.({} as SpeechSynthesisEvent)
    await vi.waitFor(() => expect(utterances).toHaveLength(2))
    expect(utterances[1].text).toBe(lines.film_brother.spokenText)
    manager.cancel()
    expect(synth.cancel).toHaveBeenCalled()
    expect(utterances[0].voice).not.toBe(utterances[1].voice)
  })
})

