import { lines, routeHints, type Speaker } from './voices/catalog'
import { useEffect, useState } from 'react'
import { path, has, save, panel, toast, orders, maxEnergy, bagSize, type Talk, talk as converse } from './state'
import { world } from './world'
import { available, objective, lore, storyGoal } from './quests'
import { Chart } from './Chart'
import { Atmosphere } from './Film'
import { Puzzles } from './Puzzles'
import { useGame } from '../store/game'
import { keys, labels, remap, consumeHerb, label, type Key } from './keys'
import { voices, hush, ring, theme } from './sound'

function Dialogue({ story }: { story: Talk }) {
  const [index, set] = useState(0),
    line = story.lines[index]
  const last = index === story.lines.length - 1
  const [speaking, setSpeaking] = useState(false)
  const [beat, setBeat] = useState(0)
  const [again, replay] = useState(0)
  const { autoplay, captions, puzzleHints, acting: useVoice } = useGame(s => s.settings)
  const end = () => {
    panel(null)
    story.end?.()
  }
  useEffect(() => {
    const timers: number[] = []
    setBeat(0)
    setSpeaking(false)
    const onEnd = (heard: boolean) => {
      setSpeaking(false)
      const reading = Math.max(2500, line.subtitle.length * 68)
      if (!heard && line.durationMs) line.beats.slice(1).forEach((b,i) => {
        timers.push(window.setTimeout(() => setBeat(i+1), reading*b.startMs/line.durationMs))
      })
      if (autoplay && !(last && story.choices)) {
        timers.push(window.setTimeout(() => last ? end() : set(index + 1),
          heard ? line.gapMs : reading))
      }
    }
    if (line.speakerId === 'puzzle_narrator' && !puzzleHints) onEnd(false)
    else voices.play({ line, priority: 3, onEnd, onStart: () => setSpeaking(true), onBeat:setBeat })
    voices.preload(story.lines.slice(index + 1, index + 3))
    return () => { timers.forEach(clearTimeout); hush() }
  }, [index, story, again, autoplay, puzzleHints])
  const portraits: Partial<Record<Speaker,string>> = {
    rama: 'ram', lakshman: 'brother', sita: 'sita', mayuraksha: 'bird',
    anasuya: 'anasuya', atri: 'atri', vishwamitra: 'teacher', puzzle_narrator: 'stone',
  }
  const portrait = portraits[line.speakerId] ?? 'rishi'
  return (
    <section className="dialoguePanel" data-speaking={speaking} data-emotion={line.emotion}>
      <div className={'portrait ' + portrait} />
      <h2>{line.speakerId === 'puzzle_narrator' ? 'Inscription' : line.speakerName}</h2>
      {line.id.startsWith('note_') && (!captions || !puzzleHints || !useVoice)
        ? <p>{line.subtitle}</p>
        : captions && <p key={index}>{line.beats[beat]?.subtitle ?? line.beats[0].subtitle}</p>}
      {line.id === 'brother_call' && <small>Companion orders · Interact</small>}
      {last && story.choices ? (
        story.choices.map(([text, fn], j) => (
          <button data-choice={j + 1} key={text} onClick={fn}>
            {j + 1} · {text}
          </button>
        ))
      ) : (
        <button className="advance" onClick={() => (last ? end() : set(index + 1))}>
          {label('interact')} · {last ? 'Return' : 'Next'} ›
        </button>
      )}
      <button onClick={() => replay(again + 1)}>Replay voice</button>
      {!last && <button onClick={() => set(story.lines.length - 1)}>Skip ahead</button>}
    </section>
  )
}
const sliders = { master: 'Master', music: 'Music', effects: 'Sound effects', ambience: 'Environmental ambience',
  voice: 'Character voices', narrator: 'Narrator', puzzleVoice: 'Puzzle voice' }
const toggles = { acting: 'Voice acting', browserVoice: 'Hindi browser speech if recording is missing', puzzleHints: 'Puzzle voice hints', captions: 'Subtitles',
  autoplay: 'Dialogue autoplay', reduced: 'Reduced motion', touch: 'Touch controls' }

function Settings() {
  const settings = useGame((v) => v.settings),
    change = useGame((v) => v.settingsChange)
  const [waiting, listen] = useState<Key | null>(null)
  keys()
  useEffect(() => {
    if (!waiting) return
    const read = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.code !== 'Escape') remap(waiting, e.code)
      listen(null)
    }
    window.addEventListener('keydown', read, true)
    return () => window.removeEventListener('keydown', read, true)
  }, [waiting])
  return (
    <>
      <h2>Settings</h2>
      {(Object.keys(sliders) as (keyof typeof sliders)[]).map((k) => (
        <label key={k}>
          {sliders[k]}
          <input
            type="range"
            min="0"
            max="1"
            step=".05"
            value={settings[k]}
            onChange={(e) => change({ [k]: Number(e.target.value) })}
          />
        </label>
      ))}
      <label>
        Detail
        <select
          value={settings.graphics}
          onChange={(e) => change({ graphics: e.target.value as typeof settings.graphics })}
        >
          <option>low</option>
          <option>medium</option>
          <option>high</option>
        </select>
      </label>
      {(Object.keys(toggles) as (keyof typeof toggles)[]).map((k) => (
        <label key={k}>
          {toggles[k]}
          <input type="checkbox" checked={settings[k]} onChange={(e) => change({ [k]: e.target.checked })} />
        </label>
      ))}
      <p>Hindi voices are AI-generated. Browser speech is optional and depends on installed Hindi voices.</p>
      <h3>Controls · select to reassign</h3>
      {(Object.keys(labels) as Key[]).map((k) => (
        <button key={k} onClick={() => listen(k)}>
          {labels[k]} · {waiting === k ? 'Press a key' : label(k)}
        </button>
      ))}
    </>
  )
}
const powers = [
  ['mudra', 'Divya Drishti', '◉', 'See through the waterfall', 15],
  ['vayu', 'Vayu', '≋', 'Reach higher ledges', 25],
  ['atri', 'Sacred Restoration', '❀', 'Restore vitality and a herb', 30],
] as const
function Powers() {
  const s = path((v) => v.s)
  return (
    <>
      <h2>Blessings</h2>
      <p>
        {s.energy} / {maxEnergy(s)} · Rest at the sacred tree to replenish
      </p>
      <div className="mandala">
        {powers.map(([flag, name, mark, desc, cost]) => (
          <button
            key={name}
            disabled={!has(s, flag) || s.energy < cost}
            onClick={() => {
              save({
                active: name,
                energy: s.energy - cost,
                ...(flag === 'atri' ? { health: 100, herbs: Math.min(bagSize(s), s.herbs + 1) } : {}),
              })
              ring(3)
              panel(null)
              toast(mark + '   ' + name)
            }}
          >
            <strong>{mark}</strong>
            {name} · {cost}
            <small>
              {has(s, flag) ? desc : 'Seek ' + { mudra: 'the Mudra', atri: 'Atri', vayu: 'a memory' }[flag]}
            </small>
          </button>
        ))}
      </div>
    </>
  )
}
function Journal() {
  const s = path((v) => v.s)
  return (
    <>
      <h2>Quest journal</h2>
      <p>The rescue, relics and puzzles are imagined for this adaptation.</p>
      {available(s).map((q) => {
        const step = objective(q, s)
        return (
          <article key={q.id}>
            <small>
              {q.category} · {q.giver}
            </small>
            <h3>
              {q.title} {step ? '' : '✓'}
            </h3>
            <p>{q.description}</p>
            {q.steps.map(([f, r, text]) =>
              has(s, f) || f === step?.[0] ? (
                <div key={f}>
                  {has(s, f) ? '✓' : '✧'} {text} · {world[r].name}
                </div>
              ) : null,
            )}
            {step && (
              <details>
                <summary>Hint</summary>
                {step[3]}
              </details>
            )}
            <p>{q.reward}</p>
            {q.id !== 'lost' && step && (
              <button onClick={() => save({ tracked: s.tracked === q.id ? '' : q.id })}>
                {q.id === s.tracked ? 'Untrack' : 'Track quest'}
              </button>
            )}
          </article>
        )
      })}
    </>
  )
}
function MapView() {
  const s = path((v) => v.s),
    goal = storyGoal(s)
  return (
    <>
      <h2>Paths of the forest</h2>
      <Chart />
      <p>◆ Here · ✧ Story · ❀ Tracked · ◇ Sealed</p>
      {s.seen.map((r) => (
        <article key={r}>
          <h3>
            {s.room === r ? '◆ ' : ''}
            {goal?.[1] === r ? '✧ ' : ''}
            {world[r].name}
          </h3>
          {world[r].sites.map((i) =>
            i.to && (i.need !== 'hidden' || has(s, 'hidden')) ? (
              <div key={i.id}>
                {i.need && !has(s, i.need) ? '◇' : i.y < 254 ? '↗' : '→'}{' '}
                {i.x < world[r].width / 2 ? 'West' : 'East'} · {s.seen.includes(i.to) ? world[i.to].name : i.title}
              </div>
            ) : null,
          )}
        </article>
      ))}
    </>
  )
}
export function begin() {
  panel(null)
  path.setState({ mode: 'film', replay: false })
}
export function Panels() {
  const { panel: p, s, talk, mode } = path()

  if (!p) return null
  if (p === 'talk' && talk)
    return (
      <div className="veil conversation">
        {talk.lines[0].speakerId === 'lakshman' && s.room === 'roost' && (
          <>
            <div className="meeting" />
            <Atmosphere />
          </>
        )}
        <Dialogue key={talk.lines[0].id} story={talk} />
      </div>
    )
  const paused = p === 'pause'
  return (
    <div className="veil">
      <section className="parchment" role="dialog">
        {paused ? (
          <>
            <h2>{world[s.room].name}</h2>
            <p>
              {Math.floor(s.minutes)} min · {s.seen.length} places visited
            </p>
            {(['journal', 'map', 'inventory', 'lore', 'power', 'companion', 'settings'] as const).map((k, i) => (
              <button key={k} disabled={k === 'companion' && !has(s, 'joined')} onClick={() => panel(k)}>
                {
                  [
                    'Quest journal',
                    'World map',
                    'Inventory',
                    'Mythology journal',
                    'Blessings',
                    'Companion',
                    'Settings',
                  ][i]
                }
              </button>
            ))}
            <button
              onClick={() => {
                panel(null)
                path.setState({ mode: 'title' })
              }}
            >
              Main menu
            </button>
          </>
        ) : p === 'settings' ? (
          <Settings />
        ) : p === 'new' ? (
          <>
            <h2>Begin again?</h2>
            <p>Entering the forest will replace your current story save.</p>
            <button onClick={begin}>Begin new journey</button>
          </>
        ) : p === 'credits' ? (
          <>
            <h2>RAVANA</h2>
            <p>
              An original interactive adaptation inspired by the Ramayana. Dialogue and magical trials are created
              for this game.
            </p>
            <p>AI-generated Hindi voices · Supertonic 3 and Kokoro-82M</p>
            <p>Original AI-assisted painted illustrations · Phaser 3</p>
            <p>{theme ? 'Menu theme · supplied recording' : 'Music · original synthesized forest variations'}</p>
          </>
        ) : p === 'journal' ? (
          <Journal />
        ) : p === 'map' ? (
          <MapView />
        ) : p === 'lore' ? (
          <>
            <h2>Mythology journal</h2>
            {mode === 'title' && (
              <button
                onClick={() => {
                  panel(null)
                  path.setState({ mode: 'film', replay: true })
                }}
              >
                Replay opening
              </button>
            )}
            <p>
              Ram, Sita and Lakshman leave Ayodhya for fourteen years of exile. The mystery of the forest is an
              original adaptation.
            </p>
            {lore
              .filter(([f]) => has(s, f))
              .map(([f, n, t]) => (
                <article key={f}>
                  <h3>{n}</h3>
                  <p>{t}</p>
                </article>
              ))}
          </>
        ) : p === 'inventory' ? (
          <>
            <h2>Travelling pouch</h2>
            <p>
              Herbs {s.herbs} / {bagSize(s)} · Vitality {s.health} / 100
            </p>
            <button disabled={!s.herbs || s.health === 100} onClick={consumeHerb}>
              Use herb
            </button>
            <p>
              Light arrows · {s.arrows} · {label('attack')} reveals the next landmark
            </p>
            {['mudra', 'gem', 'leafA', 'leafB', 'ashLeaf', 'caveLeaf', 'riverLeaf'].map(
              (f, i) =>
                has(s, f) && (
                  <p key={f}>
                    ✧{' '}
                    {
                      [
                        'Dharma Mudra',
                        'Moonstone',
                        'Painted fragment',
                        'Torn palm leaf',
                        'Nest flower',
                        'Echo flower',
                        'River flower',
                      ][i]
                    }
                  </p>
                ),
            )}
          </>
        ) : p === 'companion' ? (
          <>
            <h2>Lakshman</h2>
            <p>
              {s.order === 'Wait' && s.wait
                ? 'Waiting in ' + world[s.wait[0]].name
                : 'Travelling through ' + world[s.room].name}
            </p>
            <button
              onClick={() => {
                const goal = storyGoal(s)
                const side = available(s).find((q) => q.id === s.tracked)
                const hint = (side && objective(side, s)) ?? goal
                converse(
                  [
                    has(s, 'reflection')
                        ? lines.brother_today
                        : lines.brother_cave,
                  ],
                  undefined,
                  [
                    [
                      'Tumne wahan kya chhoda?',
                      () =>
                        converse(
                          [
                            lines.brother_feather,
                            lines.rama_lamp,
                          ],
                          () => save({}, 'reflection'),
                        ),
                    ],
                    [
                      'Raasta yaad hai?',
                      () =>
                        converse([
                          hint && routeHints[hint[0]] || lines.brother_rest,
                        ]),
                    ],
                    ['Chalo.', () => panel(null)],
                  ],
                )
              }}
            >
              Talk to Lakshman
            </button>
            <br />
            {orders.map((o, i) => (
              <button
                key={o}
                onClick={() => {
                  save({ order: o, wait: o === 'Wait' ? [s.room, s.x, s.feet] : undefined })
                  panel(null)
                  toast('Lakshman  ·  ' + o)
                }}
              >
                {s.order === o ? '✦ ' : ''}
                {o}
                <small>
                  {
                    [
                      'Travel together',
                      'Restore divine energy on the trail',
                      'Stay at this landing',
                      'Tend the other bell at the ashram',
                    ][i]
                  }
                </small>
              </button>
            ))}
          </>
        ) : p === 'power' ? (
          <Powers />
        ) : (
          <Puzzles key={p} />
        )}
        <footer>
          <button onClick={() => panel(null)}>{paused ? 'Resume' : 'Close'} · Esc</button>
        </footer>
      </section>
    </div>
  )
}
