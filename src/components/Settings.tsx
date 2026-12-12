import { useEffect, useState } from 'react'
import { translations } from '../game/dialogues/text'
import { actions, defaultBindings, keyName, type Action } from '../game/systems/input'
import { useGame, type Language, type Settings as Preferences } from '../store/game'

export function Settings() {
  const preferences = useGame(state => state.settings)
  const change = useGame(state => state.settingsChange)
  const [listen, setListen] = useState<Action | null>(null)
  const copy = translations[preferences.language]
  useEffect(() => {
    if (!listen) return
    const capture = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.code === 'Escape') { setListen(null); return }
      if (!event.code || event.code === 'Tab' || event.code.startsWith('Arrow') || event.ctrlKey || event.metaKey || event.altKey) return
      const bindings = { ...preferences.bindings }
      const previous = bindings[listen]
      const occupied = actions.find(action => action !== listen && bindings[action] === event.code)
      if (occupied) bindings[occupied] = previous
      bindings[listen] = event.code
      change({ bindings })
      setListen(null)
    }
    window.addEventListener('keydown', capture, true)
    return () => window.removeEventListener('keydown', capture, true)
  }, [listen, preferences.bindings, change])
  return <div className="settings-grid">
    <label>{copy.language}<select value={preferences.language} onChange={e => change({ language: e.target.value as Language })}>
      <option value="en">English</option><option value="hi">हिन्दी</option>
    </select></label>
    <label>{copy.graphics}<select value={preferences.graphics} onChange={e => change({ graphics: e.target.value as Preferences['graphics'] })}>
      <option value="low">{copy.low}</option><option value="medium">{copy.medium}</option><option value="high">{copy.high}</option>
    </select></label>
    <label>Reduced motion · कम गति<input type="checkbox" checked={preferences.reduced} onChange={e=>change({reduced:e.target.checked})}/></label>
    <label>Difficulty · कठिनाई<select value={preferences.difficulty} onChange={e=>change({difficulty:e.target.value as Preferences['difficulty']})}>
    {['Katha','Yoddha','Mahaveer'].map(v=><option key={v}>{v}</option>)}</select></label>
    <label>Narration · कथावाचन<input type="range" min="0" max="1" step=".05" value={preferences.voice} onChange={e => change({voice:Number(e.target.value)})}/></label>
    <label>Subtitles · उपशीर्षक<input type="checkbox" checked={preferences.captions} onChange={e=>change({captions:e.target.checked})}/></label>
    <label>{copy.music}<input type="range" min="0" max="1" step=".01" value={preferences.music} onChange={e => change({ music: Number(e.target.value) })} /></label>
    <label>{copy.effects}<input type="range" min="0" max="1" step=".01" value={preferences.effects} onChange={e => change({ effects: Number(e.target.value) })} /></label>
    <label>{copy.touch}<input type="checkbox" checked={preferences.touch} onChange={e => change({ touch: e.target.checked })} /></label>
    <h3>{copy.keys}</h3>
    {actions.map(action => <div key={action} className="setting-row"><span>{copy[action]}</span>
      <button onClick={() => setListen(action)}>{listen === action ? copy.change : keyName(preferences.bindings[action])}</button>
    </div>)}
    <button className="secondary" onClick={() => { change({ bindings: { ...defaultBindings } }); setListen(null) }}>{copy.reset}</button>
  </div>
}
