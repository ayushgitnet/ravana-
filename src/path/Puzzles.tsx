import { lines } from './voices/catalog'
import { useEffect, useState } from 'react'
import { current, has, panel, path, save, talk, toast } from './state'
import { marks, record, reward } from './director'
import { useGame } from '../store/game'
import { voices, hush, ring } from './sound'

export function skyStep(a: number[], i: number) {
  return a.map((n, j) => (j === i || j === (i + 1) % 3 ? (n + 1) % 3 : n))
}
export function beamPath(a: number[]) {
  const nodes = [
      [16, 72],
      [16, 19],
      [55, 19],
      [55, 72],
    ],
    points = [[0, 72]]
  let dx = 1,
    dy = 0
  for (let j = 0; j < 4; j++) {
    const [x, y] = nodes[j]
    points.push([x, y])
    const slope = a[j] ? 1 : -1
    ;[dx, dy] = [slope * dy, slope * dx]
    const [tx, ty] = nodes[j + 1] ?? [94, 72]
    if (Math.sign(tx - x) !== dx || Math.sign(ty - y) !== dy) {
      points.push([x + 100 * dx, y + 100 * dy])
      return { points, done: false }
    }
  }
  points.push([94, 72])
  return { points, done: true }
}
export const calls = [
  [0, 2, 1],
  [1, 0, 1, 2],
  [2, 0, 1, 2, 1],
]
function Guardian() {
  const round = path((v) => v.s.puzzles.song?.[0] ?? 0),
    call = calls[round] ?? calls[0]
  const [index, setIndex] = useState(-1),
    [input, setInput] = useState<number[]>([]),
    [cycle, setCycle] = useState(0)
  const [message, setMessage] = useState('Listen to the keeper’s call.')
  useEffect(() => {
    setIndex(-1)
    setInput([])
    const timers = [...call, -1].map((n, i) =>
      window.setTimeout(
        () => {
          setIndex(i)
          if (n >= 0) ring(n + 1)
        },
        600 + i * 850,
      ),
    )
    return () => timers.forEach(clearTimeout)
  }, [call, cycle])
  function answer(n: number) {
    ring(n + 1)
    if (n !== call[call.length - 1 - input.length]) {
      save({ health: Math.max(15, current().health - 10) })
      setMessage('The echo fades. Begin with the last note.')
      setCycle(cycle + 1)
      return
    }
    if (input.length + 1 === call.length) {
      if (round === 2) {
        talk(
          [lines.keeper_free],
          () => reward('freed', 'The veil dissolves. Reach Lakshman.'),
        )
        return
      }
      record('song', [round + 1])
      setIndex(-1)
      setMessage('A feather falls. Listen once more.')
    } else setInput([...input, n])
  }
  return (
    <>
      <h2>Mayuraksha · {round + 1} / 3</h2>
      <p>{message}</p>
      <div className="sigils">
        {marks.map((m, i) => (
          <button
            key={m}
            disabled={index < call.length}
            className={index >= 0 && call[index] === i ? 'shine' : ''}
            onClick={() => answer(i)}
          >
            {m}
          </button>
        ))}
      </div>
      <p>
        {index < call.length
          ? '♪  ' + call.map((_, j) => (j === index ? '✦' : '·')).join('   ')
          : 'Return in reverse   ' + call.map((_, j) => marks[input[j]] ?? '◇').join(' ')}
      </p>
      <button onClick={() => setCycle(cycle + 1)}>Listen again</button>
    </>
  )
}
function DialHints() {
  const { puzzleHints, captions } = useGame(v => v.settings)
  const [beat, setBeat] = useState(0)
  const [level, setLevel] = useState(0)
  const [cooling, cool] = useState(false)
  useEffect(() => {
    if (!cooling) return
    const timer = setTimeout(() => cool(false), 3000)
    return () => clearTimeout(timer)
  },[cooling])
  useEffect(() => () => hush(),[])
  if (!puzzleHints) return null
  const hint = level === 1 ? lines.dial_hint : lines.dial_answer
  return <>
    <button disabled={cooling} onClick={() => {
      setBeat(0)
      voices.play({ onBeat:setBeat, line: level ? lines.dial_answer : lines.dial_hint, priority: 2 })
      setLevel(Math.min(2,level + 1))
      cool(true)
    }}>{['Ask for a hint', 'Explain the order', 'Repeat hint'][level]}</button>
    {captions && level > 0 && <p>{hint.beats[beat]?.subtitle ?? hint.beats[0].subtitle}</p>}
  </>
}

export function Puzzles() {
  const { panel: kind, s, herb } = path()
  const [msg, setMsg] = useState('')
  const a = s.puzzles[kind!] ?? []
  const choices = (labels: string[], fn: (i: number) => void) => (
    <div className="sigils">
      {labels.map((m, i) => (
        <button
          key={i}
          onClick={() => {
            ring(i)
            fn(i)
          }}
        >
          {m}
        </button>
      ))}
    </div>
  )
  if (kind === 'guardian') return <Guardian />
  if (kind === 'dial') {
    const d = a.length === 3 ? a : [1, 2, 0]
    return (
      <>
        <h2>Sky stones</h2>
        <p>Each stone carries its right neighbour. The last carries the first.</p>
        {choices(
          d.map((n) => marks[n]),
          (i) => {
            const next = skyStep(d, i)
            record('dial', next)
            if (next.join('') === '012') reward('dial', 'The three lamp bowls open.')
          },
        )}
        <DialHints />
        <p>From dawn to dusk · ☀ ❀ ☾</p>
      </>
    )
  }
  if (kind === 'mirror') {
    const d = a.length === 4 ? a : [1, 1, 0, 1],
      beam = beamPath(d)
    return (
      <>
        <h2>The moon cistern</h2>
        <p>Turn each mirror to bring the moonbeam to the lotus.</p>
        <div className="beam">
          <svg viewBox="0 0 100 90">
            <polyline
              points={beam.points.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke="#ffe5a7"
              strokeWidth="1"
            />
          </svg>
          {[
            [16, 72],
            [16, 19],
            [55, 19],
            [55, 72],
          ].map(([x, y], i) => (
            <button
              aria-label={'Mirror ' + (i + 1)}
              key={i}
              style={{ left: x + '%', top: (y / 90) * 100 + '%' }}
              onClick={() => {
                const next = d.map((n, j) => (i === j ? 1 - n : n))
                record('mirror', next)
                ring(i)
                if (beamPath(next).done) reward('beam', 'Moonlight falls on the hall door.')
              }}
            >
              {d[i] ? '＼' : '／'}
            </button>
          ))}
          <b>❀</b>
        </div>
      </>
    )
  }
  if (kind === 'book') {
    const pages = ['Bloom', 'Root', 'Seed', 'Bud']
    return (
      <>
        <h2>A keeper’s hand</h2>
        <p>Arrange the fragments in the order of growth.</p>
        {choices(pages, (i) => {
          if (i !== [2, 1, 3, 0][a.length]) {
            record('book', [])
            setMsg('The thread unravels. Start from a seed.')
            return
          }
          record('book', [...a, i])
          setMsg('')
          if (a.length === 3) reward('book', 'The lotus archive opens.')
        })}
        <p>{msg || a.map((i) => pages[i]).join('  →  ')}</p>
      </>
    )
  }
  if (kind === 'herb')
    return (
      <>
        <h2>{herb === 'ashLeaf' ? 'Nest' : herb === 'riverLeaf' ? 'River' : 'Echo'} flowers</h2>
        <p>Which bloom matches Sita’s drawing?</p>
        {choices(['❀', '☾', '✦'], (i) => {
          if (herb === ['ashLeaf', 'riverLeaf', 'caveLeaf'][i]) reward(herb, 'A single sample for the ashram.')
          else setMsg('A bird shelters here. Leave this one in peace.')
        })}
        <p>{msg}</p>
      </>
    )
  if (kind === 'atri') {
    const shares = a.length === 3 ? a : [0, 0, 6]
    return (
      <>
        <h2>The single spring</h2>
        <p>
          Six cups. The guest needs one more than the garden. Leave twice the garden’s share for the deer, plus
          one.
        </p>
        {choices(
          ['Guest', 'Garden', 'Deer'].map((n, i) => n + ' · ' + shares[i]),
          (i) => {
            const next = [...shares]
            if (!next[i]) return
            next[i]--
            next[(i + 1) % 3]++
            record('atri', next)
            if (next.join('') === '213') reward('atri', 'Sacred Restoration awakened')
          },
        )}
        <p>Pass one cup to the next vessel. Deer pass to Guest.</p>
      </>
    )
  }
  if (kind === 'bond')
    return (
      <>
        <h2>Two voices</h2>
        <p>Lakshman rings the lower bell. Meet his note as the rings touch.</p>
        <div className="pulse">
          <span />
        </div>
        <button
          onClick={() => {
            const circle = document.querySelector('.pulse span')!.getBoundingClientRect()
            if (Math.abs(circle.width - 80) < 17) {
              save({ health: 100, energy: has(s, 'votive') ? 130 : 100 })
              reward('bond', 'The bells sing across the valley. The brothers rest.')
            } else setMsg('Listen for the meeting of the rings.')
          }}
        >
          Ring together
        </button>
        <p>{msg}</p>
      </>
    )
  return (
    <button
      onClick={() => {
        panel(null)
        toast('Return to the trail.')
      }}
    >
      Return
    </button>
  )
}
