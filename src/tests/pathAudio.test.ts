import { it, expect, vi } from 'vitest'
import { awaken, hush, score, speak } from '../path/sound'
import { useGame } from '../store/game'
it('keeps one music clock, cancels the previous speaker, and ignores stale end events', () => {
  const volume = vi.fn()
  const oscillator = () => ({
    connect: () => ({ connect: () => {} }),
    start: () => {},
    stop: () => {},
    frequency: { value: 0 },
  })
  const gain = () => ({
    connect: () => {},
    gain: {
      setTargetAtTime: volume,
      setValueAtTime: () => {},
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
    },
  })
  class Context {
    currentTime = 0
    sampleRate = 1000
    createGain = gain
    createBuffer = () => ({ getChannelData: () => new Float32Array(3000) })
    createOscillator = oscillator
    createBufferSource = oscillator
    createBiquadFilter = oscillator
  }
  const voices: { onstart: () => void; onend: () => void }[] = []
  const cancel = vi.fn(),
    timer = vi.fn()
  const speechSynthesis = {
    cancel,
    resume: () => {},
    getVoices: () => [{ lang: 'hi-IN' }],
    speak: (u: (typeof voices)[number]) => {
      voices.push(u)
      u.onstart()
    },
  }
  vi.stubGlobal('AudioContext', Context)
  vi.stubGlobal('window', { AudioContext: Context, setInterval: timer, speechSynthesis })
  vi.stubGlobal('document', { hidden: false })
  vi.stubGlobal('SpeechSynthesisUtterance', class {})
  try {
    awaken()
    score('court')
    score('valley')
    awaken()
    expect(timer).toHaveBeenCalledTimes(1)
    speak('राम')
    speak('सीता')
    expect(cancel).toHaveBeenCalledTimes(2)
    const music = useGame.getState().settings.music
    expect(volume).toHaveBeenCalledWith(music * 0.22, 0, 0.13)
    volume.mockClear()
    voices[0].onend()
    expect(volume).not.toHaveBeenCalled()
    voices[1].onend()
    expect(volume).toHaveBeenCalledWith(music, 0, 0.13)
    hush()
  } finally {
    vi.unstubAllGlobals()
  }
})
