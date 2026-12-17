import { useEffect, useRef, useState } from 'react'
import court from '../assets/path/court.png'
import exile from '../assets/path/exile.png'
import forest from '../assets/backgrounds/forest.png'
import { path, start } from './state'
import { lines } from './voices/catalog'
import { score, voices, hush } from './sound'
import { useGame } from '../store/game'
// Keep the seven original camera cuts and one-minute silent edit.
// Each performance gets its own cue, with a short breath after the take.
export const shots = [
  [0, 0, lines.film_court],
  [8, 1, lines.film_sons],
  [17, 2, lines.film_manthara],
  [20, 2, lines.film_vows],
  [24, 2, lines.film_king],
  [27, 3, lines.film_exile],
  [33, 3, lines.film_grief],
  [37, 4, lines.film_duty],
  [40.5, 4, lines.film_sita],
  [43.5, 4, lines.film_brother],
  [46, 5, lines.film_road],
  [54, 6, lines.film_title],
] as const
export function Atmosphere() {
  return (
    <div className="moonlight">
      <div className="mist" />
      {Array.from({ length: 44 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 43) % 99) + '%',
            top: 25 + ((i * 19) % 75) + '%',
            animationDelay: -(i % 13) + 's',
            animationDuration: 7 + (i % 8) + 's',
          }}
        />
      ))}
    </div>
  )
}
function finish() {
  hush()
  if (path.getState().replay) path.setState({ mode: 'title', replay: false })
  else start()
}
export function Film() {
  const [frozen, setFrozen] = useState(false),
    [step, change] = useState(0),
    [replay, setReplay] = useState(0)
  const [time,index,line] = shots[step]
  const [beat, setBeat] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const silent = useRef(false)
  const silentDuration = ((shots[step + 1]?.[0] ?? 60) - time) * 1000
  const delay = useRef<number | null>(null)
  const settings = useGame((s) => s.settings)
  const [sub, setSub] = useState(settings.captions)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') finish()
      if (e.code === 'Space') {
        e.preventDefault()
        setFrozen((p) => !p)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    score(index < 2 ? 'court' : 'exile')
    delay.current = null
    silent.current = false
    setBeat(0)
    setSpeaking(false)
    voices.play({
      line, priority: 4, onBeat:setBeat, onStart: () => setSpeaking(true),
      onEnd: heard => {
        setSpeaking(false)
        silent.current = !heard
        delay.current = heard ? line.gapMs : silentDuration
      },
    })
    voices.preload(shots.slice(step + 1,step + 3).map(s => s[2]))
    return hush
  }, [step, replay])
  useEffect(() => {
    if (frozen) { voices.pause(); return }
    voices.resume()
    let before = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      const delta = now - before
      before = now
      if (delay.current === null) return
      delay.current -= delta
      if (silent.current && line.durationMs) {
        const elapsed = line.durationMs * (1 - delay.current / silentDuration)
        setBeat(line.beats.filter(b => b.startMs <= elapsed).length - 1)
      }
      if (delay.current > 0) return
      clearInterval(timer)
      if (step + 1 === shots.length) finish()
      else change(step + 1)
    }, 20)
    return () => clearInterval(timer)
  }, [step, replay, frozen])
  const wide = index === 4 || index === 5
  return (
    <main className="pathFilm">
      <div className={'frame ' + (wide ? 'wide' : '')}>
        <div
          key={index + '-' + replay}
          className="shot"
          style={{
            backgroundImage: 'url(' + (index === 6 ? forest : wide ? exile : court) + ')',
            backgroundSize: index === 6 ? 'cover' : wide ? 'auto 200%' : '200% 200%',
            backgroundPosition: wide
              ? '46% ' + (index === 4 ? '0%' : '100%')
              : (index % 2) * 100 + '% ' + (index >= 2 ? 100 : 0) + '%',
            animationPlayState: frozen ? 'paused' : 'running',
          }}
        />
      </div>
      <Atmosphere />
      {index === 6 && (
        <h1>
          RAVANA<small>THE PATH OF DHARMA</small>
        </h1>
      )}
      {sub && <p data-id={line.id} data-speaker={line.speakerId} data-speaking={speaking && !frozen}>
        {line.speakerId !== 'narrator' && <strong>{line.speakerName}</strong>}
        <span>{line.beats[beat]?.subtitle ?? line.beats[0].subtitle}</span>
      </p>}
      <nav>
        <button onClick={() => setFrozen(!frozen)}>{frozen ? 'Resume' : 'Pause'}</button>
        <button onClick={() => { setSub(!sub); useGame.getState().settingsChange({ captions: !sub }) }}>Subtitles {sub ? 'on' : 'off'}</button>
        <button
          onClick={() => {
            change(0)
            setReplay(replay + 1)
            setFrozen(false)
          }}
        >
          Replay
        </button>
        <button onClick={finish}>Skip ›</button>
      </nav>
    </main>
  )
}
