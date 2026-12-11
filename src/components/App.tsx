import { useEffect, useRef, useState, type ReactNode } from 'react'
import lanka from '../assets/lanka.png'
import { GameCanvas } from '../hooks/GameCanvas'
import { dialogue as dialogueText, translations } from '../game/dialogues/text'
import { enableAudio } from '../game/systems/audio'
import { actions, keyName, touch, type Action } from '../game/systems/input'
import { advanceRun, experience, gateReady } from '../game/systems/save'
import { useGame } from '../store/game'
import { stages } from '../game/levels/stages'
import { arrowRules } from '../game/config/arrows'
import { Settings } from './Settings'

type Panel = 'chapters' | 'abilities' | 'settings' | 'credits'
const panels: Panel[] = ['chapters', 'abilities', 'settings', 'credits']

function Modal({ title, children, label, close }: { title: string; children: ReactNode; label: string; close?: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="modal" aria-label={title} onCancel={event => { event.preventDefault(); close?.() }}>
    <header><h2>{title}</h2>{close && <button className="close" aria-label={label} onClick={close}>×</button>}</header>
    {children}
  </dialog>
}

function TouchControls() {
  const language = useGame(state => state.settings.language)
  const copy = translations[language]
  const icons: Record<Action, string> = { left: '←', right: '→', jump: '↑', dash: '»', interact: '✦', attack: '➶', heal: '+', shield: '⬡', walk: '·' }
  const button = (action: Action) => <button key={action} aria-label={copy[action]}
    onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); touch.start(action) }}
    onLostPointerCapture={() => touch.end(action)} onPointerUp={() => touch.end(action)} onPointerCancel={() => touch.end(action)}>
    {icons[action]}
  </button>
  return <div className="touch"><div>{button('left')}{button('right')}</div><div>{actions.slice(2).filter(action => action !== 'walk').map(button)}</div></div>
}

export function App() {
  const mode = useGame(state => state.mode)
  const settings = useGame(state => state.settings)
  const saved = useGame(state => state.saved)
  const run = useGame(state => state.run)
  const health = useGame(state => state.health)
  const energy = useGame(state => state.energy)
  const boostSeconds = useGame(state => state.boostSeconds)
  const notice = useGame(state => state.notice)
  const prompt = useGame(state => state.prompt)
  const paused = useGame(state => state.paused)
  const dialogue = useGame(state => state.dialogue)
  const [panel, setPanel] = useState<Panel | null>(null)
  const copy = translations[settings.language]
  const stage = stages[run.stage]
  const stageTitle = [copy.forest, copy.falls, copy.sanctum][run.stage]
  const activeDialogue = dialogue ? dialogueText[settings.language][dialogue] : null
  const open = (resume = false) => {
    enableAudio()
    setPanel(null)
    useGame.getState().start(resume)
  }
  const title = () => { setPanel(null); useGame.getState().menu() }
  const pause = () => { touch.clear(); useGame.setState(state => ({ paused: !state.paused })) }
  const advance = () => {
    if (dialogue === 'ending') {
      const current = useGame.getState()
      const finished = advanceRun(current.run)
      if (!finished.completed) return
      current.updateRun(finished)
      useGame.setState({ mode: 'complete', dialogue: null })
    } else { useGame.setState({ dialogue: null }) }
  }

  useEffect(() => { document.documentElement.lang = settings.language }, [settings.language])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => {
      if (useGame.getState().notice === notice) useGame.setState({ notice: null })
    }, 2600)
    return () => window.clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.code !== 'Escape' || event.repeat || mode !== 'play' || panel || paused || dialogue) return
      event.preventDefault()
      touch.clear()
      useGame.setState({ paused: true })
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [mode, panel, paused, dialogue])

  const controls = <div className="controls">
    <span><kbd>{keyName(settings.bindings.left)}</kbd><kbd>{keyName(settings.bindings.right)}</kbd> {copy.move}</span>
    <span><kbd>{keyName(settings.bindings.jump)}</kbd> {copy.jump}</span>
    <span><kbd>{keyName(settings.bindings.dash)}</kbd> {copy.dash}</span>
    <span><kbd>{keyName(settings.bindings.interact)}</kbd> {copy.interact}</span>
    <span><kbd>{keyName(settings.bindings.attack)}</kbd><kbd>{copy.click}</kbd> {copy.attack}</span>
    <span><kbd>{keyName(settings.bindings.heal)}</kbd> {copy.heal}</span>
    <span><kbd>{keyName(settings.bindings.shield)}</kbd> {copy.shield}</span>
  </div>

  return <main className={mode === 'play' ? 'play-screen' : 'title-screen'} style={mode !== 'play' ? { backgroundImage: 'url(' + lanka + ')' } : undefined}>
    {mode === 'menu' && <>
      <div className="title-shade" />
      <header className="masthead"><span aria-hidden="true" className="sigil">◇</span><span>{copy.inspiration}</span></header>
      <section className="title-content">
        <div className="title-ornament" aria-hidden="true"><span /> ◇ <span /></div>
        <h1>RAVANA</h1>
        <p className="subtitle">{copy.subtitle}</p>
        <p className="tagline">{copy.tagline}</p>
        <nav className="journey-menu" aria-label={copy.chapters}>
          <button className="primary" onClick={() => open()}><span aria-hidden="true">◇</span>{copy.new}<span aria-hidden="true">›</span></button>
          <button className="menu-option" onClick={() => open(true)} disabled={!saved}><span aria-hidden="true">·</span>{copy.continue}</button>
          {panels.map(id => <button className="menu-option" key={id} onClick={() => { enableAudio(); setPanel(id) }}><span aria-hidden="true">·</span>{copy[id]}</button>)}
        </nav>
      </section>
      <footer className="title-footer">
        <div><span className="gold-dot" /> {copy.chapter} <span aria-hidden="true">/</span> {copy.forest}</div>
        <button className="language" onClick={() => useGame.getState().settingsChange({ language: settings.language === 'en' ? 'hi' : 'en' })}>
          {settings.language === 'en' ? 'EN  /  हिन्दी' : 'हिन्दी  /  EN'}
        </button>
      </footer>
    </>}

    {mode === 'play' && <>
      <GameCanvas />
      <header className="hud">
        <div><p className="caption">{copy.stage} {run.stage + 1}/{stages.length}</p><h2>{stageTitle}</h2>
          <div className="vitals">
            <div className="track health" role="meter" aria-label={copy.health} aria-valuenow={health} aria-valuemin={0} aria-valuemax={100}><span style={{ width: health + '%' }} /></div>
            <div className="track energy" role="meter" aria-label={copy.energy} aria-valuenow={energy} aria-valuemin={0} aria-valuemax={100}><span style={{ width: energy + '%' }} /></div>
          </div>
          <div className={'quiver-count' + (run.arrows === 0 ? ' quiver-empty' : '')} role="meter"
            aria-label={copy.arrows} aria-valuemin={0} aria-valuemax={arrowRules.capacity} aria-valuenow={run.arrows}>
            <i className="quiver-icon" aria-hidden="true" /><span>{run.arrows}<span className="quiver-capacity"> / {arrowRules.capacity}</span></span>
          </div>
        </div>
        <div className="mission"><p className="caption">{copy.objective}</p>
          <strong>{gateReady(run) ? copy.gateGoal : run.defeated.length < stage.enemies.length ? copy.defeat : copy.lamps}</strong>
          {boostSeconds > 0 && <span className="boost-status">{copy.boosted} · {boostSeconds}s</span>}
          <span className="mission-progress">◇ {run.lamps.length}/{stage.lamps.length} · {copy.enemies} {run.defeated.length}/{stage.enemies.length} · {experience(run)} XP</span>
        </div>
        <button className="pause" aria-label={copy.pause} onClick={pause}>Ⅱ</button>
      </header>
      {notice && <div className="notice" role="status" key={notice.sequence}>{copy[notice.id]}</div>}
      {prompt && !activeDialogue && !paused && <div className="prompt"><kbd>{settings.touch ? '✦' : keyName(settings.bindings.interact)}</kbd> {copy[prompt]}</div>}
      {!settings.touch && controls}
      {settings.touch && !paused && !activeDialogue && <TouchControls />}
    </>}

    {mode === 'complete' && <section className="completion">
      <p className="caption">{copy.chapter} · {copy.forest}</p>
      <h1>{copy.complete}</h1>
      <p>{copy.experience} <strong>{experience(run)} XP</strong></p>
      <button className="primary" onClick={title}>{copy.back}</button>
      <button className="secondary" onClick={() => open()}>{copy.replay}</button>
    </section>}

    {panel && <Modal title={copy[panel]} label={copy.close} close={() => setPanel(null)}>
      {panel === 'settings' && <Settings />}
      {panel === 'chapters' && <div className="chapter-card"><p className="caption">{copy.chapter} · {copy.preview}</p><h3>{copy.forest}</h3>
        <button className="primary" onClick={() => open()}>{copy.begin}</button>
        {saved && !saved.completed && <button className="secondary" onClick={() => open(true)}>{copy.continue}</button>}
      </div>}
      {panel === 'abilities' && <div><p>{copy.lockedAbilities}</p><ul className="ability-list">
        {['Agneyastra · अग्नेयास्त्र', 'Varunastra · वरुणास्त्र', 'Vayavastra · वायव्यास्त्र', 'Brahmastra · ब्रह्मास्त्र', 'Dharma Kavach · धर्म कवच', 'Akshaya Tarkash · अक्षय तरकश'].map(ability => <li key={ability}>{ability}</li>)}
      </ul></div>}
      {panel === 'credits' && <div className="credit-copy"><p>{copy.inspiration}</p><p>{copy.creditDialogue}</p><p>{copy.creditArt}</p><p>{copy.creditSound}</p></div>}
    </Modal>}

    {paused && !panel && <Modal title={copy.paused} label={copy.close} close={pause}>
      {controls}
      <p className="controls"><span><kbd>{keyName(settings.bindings.walk)}</kbd> {copy.walk}</span></p>
      <div className="pause-actions"><button className="primary" onClick={pause}>{copy.resume}</button>
        <button className="secondary" onClick={() => setPanel('settings')}>{copy.settings}</button>
        <button className="secondary" onClick={title}>{copy.back}</button>
      </div>
    </Modal>}

    {activeDialogue && <Modal title={activeDialogue.speaker} label={copy.close} close={advance}>
      <p className="dialogue-line">{activeDialogue.line}</p>
      <button className="primary" onClick={advance}>{copy.next}</button>
    </Modal>}
  </main>
}
