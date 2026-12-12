import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Passage } from './Passage'
import { Homecoming } from './Story'
import { Wheel, FieldNotes } from './Wheel'
import { acceptQuest, blessings } from '../game/systems/exploration'
import { Cinematic, Narrator } from './Story'
import { chapters, local, tell } from '../game/story'
import moonValley from '../assets/backgrounds/forest.png'
import { ForestHud, Lotus, Moonlight, TrailMap, Portrait } from './ForestUI'
import { GameCanvas } from '../hooks/GameCanvas'
import { dialogue as dialogueText, translations } from '../game/dialogues/text'
import { enableAudio } from '../game/systems/audio'
import { actions, keyName, touch, type Action } from '../game/systems/input'
import { newRun, advanceRun, experience, gateReady } from '../game/systems/save'
import { useGame } from '../store/game'
import { stages } from '../game/levels/stages'
import { arrowRules } from '../game/config/arrows'
import { Settings } from './Settings'

type Panel = 'chapters' | 'abilities' | 'settings' | 'credits'
const panels: Panel[] = ['chapters', 'settings', 'abilities', 'credits']

function Modal({
  title,
  children,
  label,
  close,
}: {
  title: string
  children: ReactNode
  label: string
  close?: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        close?.()
      }}
    >
      <header>
        <h2>{title}</h2>
        {close && (
          <button className="close" aria-label={label} onClick={close}>
            ×
          </button>
        )}
      </header>
      {children}
    </dialog>
  )
}

function TouchControls() {
  const language = useGame((state) => state.settings.language)
  const copy = translations[language]
  const icons: Record<Action, string> = {
    left: '←',
    right: '→',
    jump: '↑',
    dash: '»',
    interact: '✦',
    attack: '➶',
    heal: '+',
    shield: '⬡',
    walk: '·',
  }
  const button = (action: Action) => (
    <button
      key={action}
      aria-label={copy[action]}
      onPointerDown={(event) => {
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        touch.start(action)
      }}
      onLostPointerCapture={() => touch.end(action)}
      onPointerUp={() => touch.end(action)}
      onPointerCancel={() => touch.end(action)}
    >
      {icons[action]}
    </button>
  )
  return (
    <div className="touch">
      <div>
        {button('left')}
        {button('right')}
      </div>
      <div>
        {actions
          .slice(2)
          .filter((action) => action !== 'walk')
          .map(button)}
      </div>
    </div>
  )
}

export function App() {
  const mode = useGame((state) => state.mode)
  const settings = useGame((state) => state.settings)
  const saved = useGame((state) => state.saved)
  const run = useGame((state) => state.run)
  const health = useGame((state) => state.health)
  const energy = useGame((state) => state.energy)
  const boostSeconds = useGame((state) => state.boostSeconds)
  const notice = useGame((state) => state.notice)
  const prompt = useGame((state) => state.prompt)
  const passage = useGame((s) => s.passage)
  const choice = useGame((s) => s.choice)
  const wheel = useGame((state) => state.wheel)
  const paused = useGame((state) => state.paused)
  const dialogue = useGame((state) => state.dialogue)
  const [panel, setPanel] = useState<Panel | null>(null)
  const copy = translations[settings.language]
  const hanuman = [16, 17, 18, 19, 20, 27].includes(run.stage)
  const stage = stages[run.stage]
  const chapter = chapters[run.stage]
  const stageTitle = local(chapter.title)
  const activeDialogue = dialogue ? dialogueText[settings.language][dialogue] : null
  const open = (resume = false) => {
    enableAudio()
    setPanel(null)
    if (resume) useGame.getState().start(true)
    else useGame.setState({ mode: 'film' })
  }
  const title = () => {
    setPanel(null)
    useGame.getState().menu()
  }
  const pause = () => {
    touch.clear()
    useGame.setState((state) => ({ paused: !state.paused }))
  }
  const advance = () => {
    if (dialogue === 'ending') {
      const current = useGame.getState()
      const finished = advanceRun(current.run)
      if (!finished.completed) return
      current.updateRun(finished)
      useGame.setState({ mode: 'complete', dialogue: null })
    } else {
      useGame.setState({ dialogue: null })
    }
  }

  useEffect(() => {
    document.documentElement.lang = settings.language
  }, [settings.language])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => {
      if (useGame.getState().notice === notice) useGame.setState({ notice: null })
    }, 2600)
    return () => window.clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (
        event.code !== 'Escape' ||
        event.repeat ||
        mode !== 'play' ||
        useGame.getState().passage ||
        useGame.getState().choice ||
        useGame.getState().wheel ||
        panel ||
        paused ||
        dialogue
      )
        return
      event.preventDefault()
      touch.clear()
      useGame.setState({ paused: true })
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [mode, panel, paused, dialogue])

  const controls = (
    <div className="controls">
      <span>
        <kbd>{keyName(settings.bindings.left)}</kbd>
        <kbd>{keyName(settings.bindings.right)}</kbd> {copy.move}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.jump)}</kbd> {copy.jump}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.dash)}</kbd> {copy.dash}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.interact)}</kbd> {copy.interact}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.attack)}</kbd>
        <kbd>{copy.click}</kbd> {hanuman ? local(['Wind pulse', 'पवन शक्ति']) : copy.attack}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.heal)}</kbd> {copy.heal} · {local(['Hold for wheel', 'चक्र के लिए दबाए रखें'])}
      </span>
      <span>
        <kbd>{keyName(settings.bindings.shield)}</kbd> {copy.shield}
      </span>
    </div>
  )

  if (mode === 'film') return <Cinematic finish={() => useGame.getState().start()} />
  return (
    <main
      data-reduced={settings.reduced}
      className={mode === 'play' ? 'play-screen' : 'title-screen'}
      style={mode !== 'play' ? { backgroundImage: 'url(' + moonValley + ')' } : undefined}
    >
      {mode === 'menu' && (
        <>
          <div className="title-shade" />
          <Moonlight />
          <header className="masthead">
            <span aria-hidden="true" className="sigil">
              ◇
            </span>
            <span>{copy.inspiration}</span>
          </header>
          <section className="title-content">
            <div className="title-ornament" aria-hidden="true">
              <span />
              <Lotus />
              <span />
            </div>
            <h1>RAVANA</h1>
            <p className="subtitle">{copy.subtitle}</p>
            <p className="tagline">{copy.tagline}</p>
            <nav className="journey-menu" aria-label={copy.chapters}>
              <button className="primary" onClick={() => open()}>
                <span aria-hidden="true">◇</span>
                {copy.new}
                <span aria-hidden="true">›</span>
              </button>
              <button className="menu-option" onClick={() => open(true)} disabled={!saved}>
                <span aria-hidden="true">·</span>
                {copy.continue}
              </button>
              {panels.map((id) => (
                <button
                  className="menu-option"
                  key={id}
                  onClick={() => {
                    enableAudio()
                    setPanel(id)
                  }}
                >
                  <span aria-hidden="true">·</span>
                  {copy[id]}
                </button>
              ))}
            </nav>
          </section>
          <footer className="title-footer">
            <div>
              <span className="gold-dot" /> {copy.chapter} <span aria-hidden="true">/</span> {copy.forest}
            </div>
            <button
              className="language"
              onClick={() =>
                useGame.getState().settingsChange({ language: settings.language === 'en' ? 'hi' : 'en' })
              }
            >
              {settings.language === 'en' ? 'EN  /  हिन्दी' : 'हिन्दी  /  EN'}
            </button>
          </footer>
        </>
      )}

      {mode === 'play' && (
        <>
          <GameCanvas />
          {passage ? <Passage /> : <Narrator />}
          {wheel && <Wheel />}
          {choice && (
            <Modal title="Choose a form · रूप चुनें" label={copy.close}>
              {['Grow · विशाल', 'Shrink · सूक्ष्म'].map((v, i) => (
                <button
                  key={v}
                  className="secondary"
                  onClick={() => {
                    useGame.setState({ choice: false })
                    if (i) window.dispatchEvent(new Event('shrink'))
                    else tell(chapter.hint, true)
                  }}
                >
                  {v}
                </button>
              ))}
            </Modal>
          )}
          {run.stage === 0 ? (
            <ForestHud
              pause={pause}
              map={() => {
                pause()
                setPanel('chapters')
              }}
            />
          ) : (
            <header className="hud">
              <div>
                <p className="caption">
                  {hanuman ? 'Hanuman' : run.stage === 28 ? 'Lakshman' : copy.stage} {run.stage + 1}/
                  {stages.length}
                </p>
                <h2>{stageTitle}</h2>
                <div className="vitals">
                  <div
                    className="track health"
                    role="meter"
                    aria-label={copy.health}
                    aria-valuenow={health}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: health + '%' }} />
                  </div>
                  <div
                    className="track energy"
                    role="meter"
                    aria-label={copy.energy}
                    aria-valuenow={energy}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span style={{ width: energy + '%' }} />
                  </div>
                </div>
                {!hanuman && (
                  <div
                    className={'quiver-count' + (run.arrows === 0 ? ' quiver-empty' : '')}
                    role="meter"
                    aria-label={copy.arrows}
                    aria-valuemin={0}
                    aria-valuemax={arrowRules.capacity}
                    aria-valuenow={run.arrows}
                  >
                    <i className="quiver-icon" aria-hidden="true" />
                    <span>
                      {run.arrows}
                      <span className="quiver-capacity"> / {arrowRules.capacity}</span>
                    </span>
                  </div>
                )}
              </div>
              <div className="mission">
                <p className="caption">{copy.objective}</p>
                <strong>
                  {!run.accepted
                    ? chapter.speaker
                      ? local(['Meet ', 'मिलें · ']) + local(chapter.speaker)
                      : copy.guide
                    : !run.shrine
                      ? copy.shrine
                      : run.stage === 2 && !run.sight
                        ? local(chapter.hint)
                        : gateReady(run)
                          ? copy.gateGoal
                          : run.stage >= 3 && run.lamps.length < stage.lamps.length
                            ? local(chapter.hint)
                            : run.defeated.length < stage.enemies.length
                              ? copy.defeat
                              : copy.lamps}
                </strong>
                {boostSeconds > 0 && (
                  <span className="boost-status">
                    {copy.boosted} · {boostSeconds}s
                  </span>
                )}
                <span className="mission-progress">
                  ◇ {run.lamps.length}/{stage.lamps.length} · {copy.enemies} {run.defeated.length}/
                  {stage.enemies.length} · {experience(run)} XP
                </span>
              </div>
              <button className="pause" aria-label={copy.pause} onClick={pause}>
                Ⅱ
              </button>
            </header>
          )}
          {notice && (
            <div className="notice" role="status" key={notice.sequence}>
              {copy[notice.id]}
            </div>
          )}
          {prompt && !activeDialogue && !paused && (
            <div className="prompt">
              <kbd>{settings.touch ? '✦' : keyName(settings.bindings.interact)}</kbd>{' '}
              {prompt === 'guide' && chapter.speaker
                ? local(chapter.speaker)
                : prompt === 'light' && run.stage >= 10
                  ? local(['Activate seal', 'मुद्रा जगाएँ'])
                  : copy[prompt]}
            </div>
          )}
          {!settings.touch && run.stage !== 0 && controls}
          {settings.touch && !paused && !activeDialogue && <TouchControls />}
        </>
      )}

      {mode === 'complete' && (
        <section className="completion">
          <Homecoming />
          <h1>{local(['Return to Ayodhya', 'अयोध्या वापसी'])}</h1>
          <p>{local(chapters[29].end)}</p>
          <p>
            {copy.experience} <strong>{experience(run)} XP</strong>
          </p>
          <button className="primary" onClick={title}>
            {copy.back}
          </button>
          <button className="secondary" onClick={() => open()}>
            {copy.replay}
          </button>
        </section>
      )}

      {panel && (
        <Modal title={copy[panel]} label={copy.close} close={() => setPanel(null)}>
          {panel === 'settings' && <Settings />}
          {panel === 'chapters' && (
            <div className="chapter-card">
              <TrailMap run={mode === 'play' ? run : (saved ?? run)} />
              <p className="caption">
                {copy.chapter} · {copy.preview}
              </p>
              <h3>{copy.forest}</h3>
              {saved?.completed && (
                <section className="chapters">
                  {chapters.map((c, i) => (
                    <details key={i}>
                      <summary>
                        {i + 1} · {local(c.title)}
                      </summary>
                      <p>{local(c.end)}</p>
                      <button
                        className="secondary"
                        onClick={() => {
                          setPanel(null)
                          useGame.getState().start()
                          useGame.setState({
                            replaying: true,
                            run: { ...newRun(), stage: i, sight: i > 2, akshayaTarkash: i > 8 },
                          })
                        }}
                      >
                        {copy.replay} · {i + 1}
                      </button>
                    </details>
                  ))}
                </section>
              )}
              {mode === 'menu' && (
                <button className="primary" onClick={() => open()}>
                  {copy.begin}
                </button>
              )}
              {mode === 'menu' && saved && !saved.completed && (
                <button className="secondary" onClick={() => open(true)}>
                  {copy.continue}
                </button>
              )}
            </div>
          )}
          {panel === 'abilities' && (
            <div>
              {chapters.slice(0, (saved?.stage ?? 0) + 1).map((c, i) => (
                <details key={i}>
                  <summary>{local(c.title)}</summary>
                  <p>{local((saved && i < saved.stage) || saved?.completed ? c.end : c.request)}</p>
                </details>
              ))}
              <h3>{local(['Divine abilities', 'दिव्य शक्तियाँ'])}</h3>
              <p>Hold the healing key to choose a blessing. These are fictional game adaptations.</p>
              <ul className="ability-list">
                {blessings
                  .map(([icon, title, desc]) => icon + ' ' + title + ' · ' + desc)
                  .map((ability) => (
                    <li key={ability}>{ability}</li>
                  ))}
              </ul>
            </div>
          )}
          {panel === 'credits' && (
            <div className="credit-copy">
              <p>{copy.inspiration}</p>
              <p>{copy.creditDialogue}</p>
              <p>{copy.creditArt}</p>
              <p>{copy.creditSound}</p>
            </div>
          )}
        </Modal>
      )}

      {paused && !panel && (
        <Modal title={copy.paused} label={copy.close} close={pause}>
          {controls}
          <FieldNotes />
          <button className="secondary" onClick={() => setPanel('chapters')}>
            {copy.chapters}
          </button>
          <p className="controls">
            <span>
              <kbd>{keyName(settings.bindings.walk)}</kbd> {copy.walk}
            </span>
          </p>
          <div className="pause-actions">
            <button className="primary" onClick={pause}>
              {copy.resume}
            </button>
            <button className="secondary" onClick={() => setPanel('settings')}>
              {copy.settings}
            </button>
            {run.shrine && (
              <button
                className="secondary"
                onClick={() => {
                  window.dispatchEvent(new Event('rest'))
                  pause()
                }}
              >
                Return to shrine · वापस जाएँ
              </button>
            )}
            <button className="secondary" onClick={title}>
              {copy.back}
            </button>
          </div>
        </Modal>
      )}

      {activeDialogue && (
        <Modal
          title={
            dialogue === 'guide'
              ? chapter.speaker
                ? local(chapter.speaker)
                : 'Forest sage · वन ऋषि'
              : activeDialogue.speaker
          }
          label={copy.close}
          close={advance}
        >
          {dialogue === 'guide' && run.stage === 0 ? (
            <Portrait />
          ) : (
            dialogue === 'guide' &&
            (!chapter.speaker || run.stage === 3) && (
              <svg className="portrait" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="40" fill="#743727" stroke="#e6b653" />
                <path fill="#ffa640" d="M12 69Q45 30 78 69Q45 101 12 69" />
                <circle cx="45" cy="22" r="14" fill="#ddd1b1" />
                <ellipse cx="45" cy="42" rx="18" ry="21" fill="#ad5a36" />
                <path d="M26 41Q45 61 64 41Q64 66 45 76Q26 66 26 41" fill="#fff2d2" />
                <path d="M34 40h6m9 0h6M45 26v9" stroke="#381526" strokeWidth="3" />
              </svg>
            )
          )}
          <p className="dialogue-line">
            {dialogue === 'guide'
              ? local(chapter.request)
              : dialogue === 'ending'
                ? local(chapter.end)
                : activeDialogue.line}
          </p>
          {dialogue === 'guide' && (
            <button
              className="secondary"
              onClick={() => {
                advance()
                tell(chapter.hint, true)
              }}
            >
              Hint · संकेत
            </button>
          )}
          <button
            className="primary"
            onClick={() => {
              if (dialogue === 'guide') {
                acceptQuest()
              }
              advance()
            }}
          >
            {dialogue === 'guide' ? 'Accept · स्वीकार' : copy.next}
          </button>
        </Modal>
      )}
    </main>
  )
}
