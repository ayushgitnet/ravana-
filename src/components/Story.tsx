import {useEffect,useState} from 'react'
import {useGame} from '../store/game'
import {local,prologue,speak} from '../game/story'
import {forestMusic,stopMusic} from '../game/systems/audio'
import './story.css'
import '../assets/cinematics/prologue.css'

export function Narrator(){
 const {queue,paused:menu,wheel,dialogue,settings,choice}=useGame()
 const paused=menu||wheel||choice
 const line=queue[0]
 useEffect(()=>{
  if(!line||paused||dialogue)return
  speak(line)
  const id=setTimeout(()=>useGame.setState(s=>({queue:s.queue.slice(1)})),Math.max(5200,local(line).length*76))
  return ()=>{clearTimeout(id);window.speechSynthesis?.cancel()}
 },[line,paused,dialogue,settings.voice,settings.language])
 return line&&!paused&&!dialogue&&settings.captions?<div className="verse">{local(line)}</div>:null
}

function Figure({x,color,walking=false,crown=false,lean=0}:{x:number,color:string,walking?:boolean,crown?:boolean,lean?:number}){
 return <g transform={`translate(${x} 422) rotate(${lean})`} fill="#28172a" stroke="#eab677" strokeWidth="1.5">
 {[1,-1].map(i=><path key={i} d="M-7 -50h14L5 -6l12 6h-23Z">{walking&&<animateTransform attributeName="transform" type="rotate" values={`${18*i} 0 -50;${-18*i} 0 -50;${18*i} 0 -50`} dur="1.3s" repeatCount="indefinite"/>}</path>)}
 <circle cy="-139" r="20"/><circle cx="-12" cy="-157" r="9"/>
 {crown&&<path fill="#f3b743" d="M-20 -149l-5 -26 15 9 10 -24 10 24 15 -9 -5 26Z"/>}
 <path d="M-12 -121Q-31 -118 -16 -82L-29 -27Q0 -16 30 -28L14 -82Q27 -116 10 -121Z" fill={color}/>
 <path d="M-16 -117L15 -76L29 -30L-6 -70Z" fill="#f5ad46"/>
 <path d="M-15 -108Q-25 -75 17 -72L30 -90L18 -87L11 -82L0 -110">{!walking&&<animateTransform attributeName="transform" type="rotate" values="0; -16; 0" dur="5s" repeatCount="indefinite"/>}</path>
 </g>
}
export function Homecoming(){
 useEffect(()=>{speak(['Ram and Sita returned to Ayodhya. The light of Dharma shone in every home.','राम और सीता अयोध्या लौटे। घर घर में धर्म का प्रकाश था।']);return ()=>window.speechSynthesis?.cancel()},[])
 return <svg className="homecoming" viewBox="0 0 960 540">
   <defs><pattern id="diyas" width="18" height="10" patternUnits="userSpaceOnUse"><path d="M3 6Q8 14 14 6Z" fill="#f39133"/><ellipse cx="8" cy="4" rx="1.7" ry="3" fill="#ffe791"><animate attributeName="ry" values="2;4;2" repeatCount="indefinite" dur="1.4s"/></ellipse></pattern></defs>
   <rect width="960" height="540" fill="#241026" opacity=".65"/>
   <rect y="330" width="960" height="210" fill="url(#diyas)"/>
   <g transform="translate(0 -90)"><Figure x={410} color="#165675" crown/><Figure x={550} color="#bd4333" crown/></g>
 </svg>
}
function Painting({beat}:{beat:number}){
 const court=beat<5, departure=beat===5||beat===6
 return <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor={court?'#572740':'#183642'}/><stop offset=".66" stopColor={beat===9?'#705683':'#ffbc68'}/><stop offset="1" stopColor="#532b30"/></linearGradient>
 <g id="tower" stroke="#ffcf83" strokeWidth="2"><path d="M-44 0V-138H44V0M-54 -138Q-46 -170 0 -198Q46 -170 54 -138ZM0 -198v-27"/>
 {[-24,0,24].map(x=><path key={x} transform={`translate(${x})`} fill="#361b32" d="M-9 -62v-43q9 -25 18 0v43Z"/>)}</g>
 </defs>
 <rect width="960" height="540" fill="url(#sky)"/>
 <g className="pan">
 <circle cx="540" cy="240" r="126" fill="#ffdf92"/>
 {Array.from({length:36},(_,i)=><path key={i} transform={`rotate(${i*10} 540 240)`} d="M530 109L540 74L550 109Z" fill="#ffe3a1" opacity=".45"/>)}
 {(court||departure)&&<g className={departure?'recede':''}>{Array.from({length:13},(_,i)=><use key={i} href="#tower" fill={i%2?'#904145':'#662c40'} x={i*88} y={370+45*Math.sin(i*2)}/>)}</g>}
 {!court&&Array.from({length:11},(_,i)=><g key={i} fill={i%2?'#173639':'#23504b'} transform={`translate(${i*107} ${70*Math.cos(i*3)})`}><path d="M-30 430Q20 211 -77 70L15 145L61 62Q3 205 31 430"/><ellipse cy="30" rx="134" ry="112"/></g>)}
 {!court&&<path fill="#62343a" stroke="#eebb77" d="M665 390v-90h150v90M630 300l110 -79 110 79Z"/>}
 </g>
 <path d="M0 385Q350 357 960 385V540H0" fill="#2b1926"/>
 {court&&[50,910].map(x=><use key={x} href="#tower" transform={`translate(${x} 430) scale(2.4)`} fill="#33182a"/>)}
 {court&&<Figure x={310} color="#703346" crown lean={beat>=3?14:0}/>}
 {beat===2&&<Figure x={470} color="#43233c" lean={16}/>}
 {beat>=2&&beat<=4&&<Figure x={580} color="#ae3944" crown/>}
 {beat>=7&&<Figure x={690} color="#b65625" lean={-6}/>}
 {beat===9&&[110,805].map(x=><g key={x} className="shade"><Figure x={x} color="#150f22" crown/></g>)}
 {beat!==2&&beat!==3&&<g className={departure||beat===7?'march':''}>
 {beat!==4&&<><Figure x={court?430:310} color="#546543" walking={!court&&beat<10}/><Figure x={court?530:395} color="#c1423f" walking={!court&&beat<10}/></>}
 <Figure x={court?685:484} color="#296072" crown={beat<2} walking={!court&&beat<10}/></g>}
 {departure&&[80,150,215].map(x=><Figure key={x} x={x} color="#733640" lean={9}/>)}
 {Array.from({length:32},(_,i)=><circle key={i} cx={i*31} cy="420" r="3" fill="#ffde73"><animate attributeName="cy" values="420;140" dur={5+i%6+'s'} begin={-i+'s'} repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur={5+i%6+'s'} begin={-i+'s'} repeatCount="indefinite"/></circle>)}
 </svg>
}
export function Cinematic({finish}:{finish:()=>void}){
 const [ticks,set]=useState(0)
 const [paused,pause]=useState(false)
 const {settings,settingsChange}=useGame()
 const beat=Math.min(11,Math.floor(ticks/90))
 useEffect(()=>{if(!paused){forestMusic();return stopMusic}},[paused])
 useEffect(()=>{
  if(paused)return
  const id=setInterval(()=>set(t=>t+1),100)
  return ()=>clearInterval(id)
 },[paused])
 useEffect(()=>{
  if(!paused)speak(prologue[beat])
  return ()=>window.speechSynthesis?.cancel()
 },[beat,paused,settings.language,settings.voice])
 useEffect(()=>{if(ticks>=1080)finish()},[ticks,finish])
 return <section ref={el=>{const svg=el?.querySelector('svg');if(paused)svg?.pauseAnimations();else svg?.unpauseAnimations()}} className={'film '+(paused?'still':'')}>
 <Painting key={beat<2?0:beat<5?1:beat<7?2:beat<10?3:4} beat={beat}/>
 <nav><button onClick={()=>pause(!paused)}>{paused?'▶ Resume':'Ⅱ Pause'}</button>
 <button onClick={()=>settingsChange({language:settings.language==='en'?'hi':'en'})}>EN / हिन्दी</button>
 <button onClick={()=>settingsChange({captions:!settings.captions})}>CC {settings.captions?'✓':'–'}</button>
 <button onClick={()=>settingsChange({voice:settings.voice?0:.8})}>Voice {settings.voice?'✓':'–'}</button>
 <button onClick={()=>set(0)}>↺ Replay</button><button onClick={finish}>Skip ›</button></nav>
 {(settings.captions||beat===11)&&<div key={'verse'+beat} className="verse">{local(prologue[beat])}</div>}
 <progress max="1080" value={ticks}/>
 </section>
}
