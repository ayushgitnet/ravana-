import { manifest } from './voices/catalog'
import { useEffect, useRef, useState } from 'react'
import { Lotus } from '../components/ForestUI'
import { GameCanvas } from '../hooks/GameCanvas'
import { path, has, start, panel, readJourney } from './state'
import { keys, label, shortcut } from './keys'
import { useGame } from '../store/game'
import { world } from './world'
import { available, objective, storyGoal } from './quests'
import { Film, Atmosphere } from './Film'
import { Panels, begin } from './Panels'
import { awaken, score, voices, hush } from './sound'
import { touch } from '../game/systems/input'
import forest from '../assets/backgrounds/forest.png'
function Title() {
  const existing = readJourney()
  return (
    <main className="title-screen" style={{ backgroundImage: 'url(' + forest + ')' }}>
      <div className="title-shade" />
      <Atmosphere />
      <header className="masthead">
        <span className="sigil">✥</span> A Ramayana adventure
      </header>
      <div className="title-content">
        <div className="title-ornament">
          <span />
          <Lotus />
          <span />
        </div>
        <h1>RAVANA</h1>
        <p className="subtitle">The Path of Dharma</p>
        <nav className="journey-menu">
          <button className="primary" onClick={() => (existing ? panel('new') : begin())}>
            Begin Journey
          </button>
          <button disabled={!existing} onClick={() => start(true)}>
            Continue Journey
          </button>
          <button onClick={() => panel('settings')}>Settings</button>
          <button onClick={() => panel('lore')}>Mythology Journal</button>
          <button onClick={() => panel('credits')}>Credits</button>
        </nav>
      </div>
      <footer className="title-footer">
        <span>
          ❖　
          {existing
            ? has(existing, 'legacy') && !has(existing, 'guide')
              ? 'Legacy quiver · new forest story'
              : world[existing.room].name
            : 'Dandakaranya'}
        </span>
        <button
          onClick={() => {
            path.setState({ mode: 'film', replay: true })
          }}
        >
          Replay opening　▷
        </button>
      </footer>
    </main>
  )
}
function Hud() {
  const { s, cue, focus, notice, failed, panel: overlay } = path()
  const goal = storyGoal(s),
    side = available(s).find((q) => q.id === s.tracked),
    other = side && objective(side, s)
  const settings = useGame((v) => v.settings)
  const [caption, setCaption] = useState('')
  const previousRoom = useRef('')
  keys()
  useEffect(() => {
    setCaption('')
    const entered = previousRoom.current !== s.room
    previousRoom.current = s.room
    if (overlay) return
    const line = entered ? manifest['room_' + s.room] : cue
    if (!line) return
    let timer: number
    setCaption(line.beats[0].subtitle)
    // Let scenery, item chimes and the reunion speak for themselves.
    const silent = entered || line.speakerId === 'quest_narrator'
    const onEnd = (heard: boolean) => {
      if (!heard) setCaption(line.subtitle)
      timer = window.setTimeout(() => setCaption(''), heard ? 350 : Math.max(3000,line.subtitle.length * 70))
    }
    if (silent || (line.speakerId === 'puzzle_narrator' && !settings.puzzleHints)) onEnd(false)
    else voices.play({ line, priority: 1, onEnd, onBeat:i => setCaption(line.beats[i].subtitle) })
    return () => { clearTimeout(timer); hush() }
  }, [s.room, overlay, cue])
  if (overlay) return null
  return (
    <>
      <div className="forestHud">
        <div>
          <div className="petals">
            {[0, 1, 2, 3, 4].map((i) => (
              <Lotus key={i} fill={Math.min(1, Math.max(0, s.health / 20 - i))} />
            ))}
          </div>
          <div className="stock">
            ✥ {s.energy}　·　➶ {s.arrows}
          </div>
          {(s.active || has(s, 'joined')) && (
            <div className="stock">
              {s.active} {has(s, 'joined') ? '  ◈ ' + s.order : ''}
            </div>
          )}
        </div>
        <div className="quest">
          <small>{world[s.room].name}</small>
          {goal?.[2]}
          {other && other[0] !== goal?.[0] && <div>✧ {other[2]}</div>}
        </div>
        <button aria-label="Pause" onClick={() => panel('pause')}>
          Ⅱ
        </button>
      </div>
      {focus && (
        <div className="prompt">
          Press {label('interact')} to interact　·　{focus}
        </div>
      )}
      {failed || notice ? (
        <div className="notice">{failed ? 'Storage unavailable · progress is temporary' : notice}</div>
      ) : null}
      {caption && settings.captions && <p className="regionLine">{caption}</p>}
      {!settings.touch && (
        <div className="trailKeys">
          {!has(s, 'guide')
            ? label('left') + ' / ' + label('right') + ' Move　 ' + label('jump') + ' Jump　 '
            : ''}
          {label('journal')} Quests　 {label('map')} Map　 {label('inventory')} Inventory　
          {has(s, 'mudra') ? label('heal') + ' Blessings　' : ''}
          {has(s, 'joined') ? label('companion') + ' Orders' : ''}
        </div>
      )}
      {settings.touch && (
        <div className="pathTouch">
          {(['left', 'right', 'jump', 'interact', 'attack'] as const).map((a, j) => (
            <button
              key={a}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                touch.start(a)
              }}
              onLostPointerCapture={() => touch.end(a)}
            >
              {['◀', '▶', '↑', 'E', '✧'][j]}
            </button>
          ))}
        </div>
      )}
    </>
  )
}
export function App() {
  const { mode, panel: p, s } = path()
  const reduced = useGame((v) => v.settings.reduced)
  useEffect(() => {
    window.addEventListener('keydown', shortcut)
    window.addEventListener('pointerdown', awaken)
    window.addEventListener('keydown', awaken)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('pointerdown', awaken)
      window.removeEventListener('keydown', awaken)
    }
  }, [])
  useEffect(() => {
    if (mode !== 'film')
      score(
        mode === 'title'
          ? 'title'
          : p === 'guardian'
            ? 'guardian'
            : s.room === 'roost' && has(s, 'freed')
              ? 'reunion'
              : world[s.room].bg,
      )
  }, [mode, s.room, p, has(s, 'freed')])
  return (
    <div className={reduced ? 'still' : ''}>
      {mode === 'film' ? (
        <Film />
      ) : mode === 'title' ? (
        <Title />
      ) : (
        <main className="play-screen">
          <GameCanvas />
          <Hud />
        </main>
      )}
      <Panels />
    </div>
  )
}
