import {useEffect,useState} from 'react'
import {useGame} from '../store/game'
import {blessings,unlocked} from '../game/systems/exploration'
import {encounters} from '../game/systems/encounters'
import {chapters,events,local,tell,type Line} from '../game/story'

export function Wheel(){
 const {run,energy}=useGame()
 const [idx,focus]=useState(0)
 function choose(i:number){
  if(unlocked(run,i)&&energy>=blessings[i][3])useGame.setState({wheel:false,cast:i})
 }
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(e.code==='Escape')useGame.setState({wheel:false})
   if(/^[1-8]$/.test(e.key))choose(Number(e.key)-1)
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 })
 const [,name,desc,cost]=blessings[idx]
 const lock=['Speak to the sage','Speak to the sage','Collect a spark','Rest at a shrine','Reach the ashram',run.recovered?'Already used':'Collect two sparks','Return a spark to the sage in Maya','Later act']
 return <section className="wheel" role="dialog" aria-label="Divine abilities">
  <div>{blessings.map(([icon,title,,price],i)=>{
    const angle=i*Math.PI/4
    return <button key={title} aria-label={title} aria-disabled={!unlocked(run,i)||energy<price}
     style={{left:50+40*Math.sin(angle)+'%',top:50-40*Math.cos(angle)+'%'}}
     onFocus={()=>focus(i)} onPointerEnter={()=>focus(i)} onClick={()=>{focus(i);choose(i)}}>{icon}<small>{i+1}</small></button>
  })}
  <article><b>{name}</b><p>{unlocked(run,idx)?desc:lock[idx]}</p>{cost} / {energy} ✧<br/><button onClick={()=>useGame.setState({wheel:false})}>Close · Esc</button></article>
  </div>
 </section>
}

export function FieldNotes(){
 const {run,encounter}=useGame()
 const lines:Line[]=[...chapters.slice(0,run.stage).map(c=>c.end)]
 for(const [index,entry] of Object.entries(encounters)){
   if(+index<run.stage||(+index===run.stage&&encounter))lines.push(entry.line)
 }
 if(run.accepted)lines.push(chapters[run.stage].request)
 if(run.shrine)lines.push(chapters[run.stage].hint)
 if(run.motes.length)lines.push(events.spark)
 if(run.gifts.some(g=>g.includes('herb')))lines.push(events.herb)
 if(run.sight)lines.push(events.sight)
 return <details><summary>Field journal · यात्रा वृत्तांत</summary>
 <p>Ramayana-inspired retelling · Challenges and blessings are fictional game rules.</p>
 <p>✧ {run.motes.length} sparks · +20 energy each. Two unlock one recovery per stage.</p>
 <p>✚ Healing herb · +50 health. ◆ Forest essence · temporary boost. Supplies refill arrows.</p>
 <p>{run.gifts.length} gifts collected · {run.chests.length} caches opened</p>
 {lines.map(l=><button key={l[0]} className="secondary" onClick={()=>{useGame.setState({paused:false});tell(l,true)}}>▷ {local(l)}</button>)}
 </details>
}
