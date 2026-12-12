import '../assets/portraits/rishi.css'
import { useEffect } from 'react'
import { useGame } from '../store/game'
import { chapters, local, speak } from '../game/story'
import { blessings } from '../game/systems/exploration'
import { gateReady, type Run } from '../game/systems/save'
import { translations } from '../game/dialogues/text'
import { keyName } from '../game/systems/input'
import { enableAudio, forestMusic, stopMusic } from '../game/systems/audio'

export function Lotus({ fill = 1 }: { fill?: number }) {
  return (
    <svg viewBox="0 0 44 36" aria-hidden="true">
      <path
        fill="#151e23"
        stroke="#cc9955"
        d="M22 33C10 34 4 25 2 16L10 19L9 7L17 12L22 2L27 12L35 7L34 19L42 16Q39 33 22 33Z"
      />
      <g
        style={{ clipPath: 'inset(' + 100 * (1 - fill) + '% 0 0)' }}
        stroke="#ffe1a2"
        strokeWidth="1.1"
        fill="#c45330"
      >
        <path d="M22 32Q12 22 2 16Q6 34 22 32Q38 34 42 16Q32 22 22 32Z" />
        <path fill="#f39649" d="M22 32Q9 26 9 7Q22 14 22 32Q35 26 35 7Q22 14 22 32Z" />
        <path fill="#fff0b4" d="M22 30Q11 20 22 2Q33 20 22 30Z" />
      </g>
    </svg>
  )
}

export function Moonlight() {
  useEffect(() => {
    const play = () => {
      enableAudio()
      forestMusic()
    }
    window.addEventListener('pointerdown', play, { once: true })
    window.addEventListener('keydown', play, { once: true })
    return () => {
      window.removeEventListener('pointerdown', play)
      window.removeEventListener('keydown', play)
      stopMusic()
    }
  }, [])
  return (
    <div className="moonlight" aria-hidden="true">
      <div className="mist" />
      {Array.from({ length: 38 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 43) % 99) + '%',
            top: 30 + ((i * 17) % 70) + '%',
            animationDelay: -(i % 13) + 's',
            animationDuration: 7 + (i % 9) + 's',
          }}
        />
      ))}
    </div>
  )
}

export function ForestHud({ pause, map }: { pause: () => void; map: () => void }) {
  const { run, settings, health, energy, inCave, activePower, boostSeconds } = useGame()
  const copy = translations[settings.language]
  const mission = inCave
    ? run.offering
      ? copy.exitCave
      : copy.relic
    : !run.accepted
      ? copy.guide
      : !run.shrine
        ? copy.shrine
        : gateReady(run)
          ? copy.gateGoal
          : run.lamps.length === 3
            ? copy.defeat
            : copy.lamps
  return (
    <header className="forestHud">
      <div className="vow">
        <svg
          className="chakra"
          viewBox="0 0 64 64"
          role="meter"
          aria-label={copy.energy}
          aria-valuenow={energy}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <circle cx="32" cy="32" r="27" fill="#061d20" stroke="#c49a53" />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="#78e7d4"
            strokeWidth="3"
            pathLength="100"
            strokeDasharray={energy + ' 100'}
            transform="rotate(-90 32 32)"
          />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={'rotate(' + i * 45 + ' 32 32)'}
              d="M32 14Q21 27 32 32Q43 27 32 14Z"
              fill="#164242"
              stroke="#f6ce80"
            />
          ))}
          <circle cx="32" cy="32" r="5" fill="#ffe2a0" />
        </svg>
        <div>
          <div
            className="petals"
            role="meter"
            aria-label={copy.health}
            aria-valuenow={health}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {[0, 1, 2, 3, 4].map((i) => (
              <Lotus key={i} fill={Math.min(1, Math.max(0, health / 20 - i))} />
            ))}
          </div>
          <div className="stock">
            <i className="quiver-icon" /> {run.arrows} <span> · </span>
            {activePower !== null
              ? blessings[activePower][0] + ' ' + blessings[activePower][1]
              : keyName(settings.bindings.heal) + '  ' + local(['Blessings', 'आशीर्वाद'])}
            {boostSeconds > 0 ? ' ✧ ' + boostSeconds + 's' : ''}
          </div>
        </div>
      </div>
      <div className="quest">
        <small>{inCave ? local(['Lotus Hollow', 'कमल गुफा']) : local(['Dandakaranya', 'दंडकारण्य'])}</small>
        {mission}
        {run.shrine && !inCave && run.accepted && !gateReady(run) && (
          <p>
            ✦ {run.lamps.length}/3　{copy.enemies} {run.defeated.length}/2
          </p>
        )}
      </div>
      <button aria-label={copy.chapters} onClick={map}>
        ◇
      </button>
      <button aria-label={copy.pause} onClick={pause}>
        Ⅱ
      </button>
    </header>
  )
}

export function TrailMap({ run }: { run: Run }) {
  const inCave = useGame((s) => s.mode === 'play' && s.inCave)
  const points = [
    local(['Ashram', 'आश्रम']),
    run.shrine || run.stage ? local(['Shrine', 'देवस्थान']) : '?',
    run.lamps.length || run.stage ? local(['River', 'नदी']) : '?',
    run.stage || gateReady(run) ? local(['East gate', 'पूर्व द्वार']) : '?',
  ]
  return (
    <div className="trail">
      <svg viewBox="0 0 480 170" role="img" aria-label="Dandakaranya">
        <path
          d="M55 45Q108 17 170 45T295 45T420 45M170 45Q222 76 202 120"
          fill="none"
          stroke="#a08855"
          strokeDasharray="4 4"
        />
        {[...points, run.hollow ? local(['Lotus Hollow', 'कमल गुफा']) : '???'].map((name, i) => {
          const x = [55, 170, 295, 420, 202][i],
            y = i === 4 ? 120 : 45
          return (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
              <path
                d="M0 -11L9 0L0 11L-9 0Z"
                fill={name.startsWith('?') ? '#413822' : inCave && i === 4 ? '#77f8d7' : '#f9d48e'}
                stroke="#f4c678"
              />
              <text textAnchor="middle" y="28" fill="#eed6a1" fontSize="14">
                {name}
              </text>
            </g>
          )
        })}
      </svg>
      <p>
        {run.hollow
          ? local([
              'The arch east of the shrine leads beneath the banyan roots.',
              'देवस्थान के पूर्व का द्वार बरगद की जड़ों के नीचे जाता है।',
            ])
          : local([
              'Rest at the shrine, then seek the arch before the first river crossing.',
              'देवस्थान पर विश्राम करें। नदी से पहले द्वार खोजें।',
            ])}
      </p>
    </div>
  )
}

export function Portrait() {
  const settings = useGame((s) => s.settings)
  useEffect(() => {
    speak(chapters[0].request)
    return () => window.speechSynthesis?.cancel()
  }, [settings.language])
  return <div className="rishi" aria-hidden="true" />
}
