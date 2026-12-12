import {useEffect,useState} from 'react'
import {useGame} from '../store/game'
import {local,speak,type Line} from '../game/story'

const flight:Line[]=[
 ['At the quiet hut, Ravana laid aside his disguise. Sita called into the forest for Ram.','शांत कुटिया के पास रावण ने अपना वेश त्यागा। सीता ने वन में राम को पुकारा।'],
 ['Ravana bore Sita away through the sky. An old eagle rose between her and Lanka.','रावण सीता को आकाश मार्ग से ले गया। एक वृद्ध गिद्ध उनके और लंका के बीच उठ खड़ा हुआ।'],
 ['Jatayu knew he might never fly again. Still he spread his wings.','जटायु जानते थे कि शायद फिर उड़ न सकें। फिर भी उन्होंने अपने पंख फैलाए।']
]
export function Passage(){
 const [beat,set]=useState(0)
 const close=()=>useGame.setState({passage:false})
 const {settings}=useGame()
 useEffect(()=>{
  if(beat>=flight.length){close();return}
  speak(flight[beat])
  const id=setTimeout(()=>set(beat+1),8000)
  return ()=>{clearTimeout(id);window.speechSynthesis?.cancel()}
 },[beat])
 return <section className="film">
 <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="dusk" x2="0" y2="1"><stop stopColor="#23112e"/><stop offset="1" stopColor="#ef8152"/></linearGradient></defs>
  <rect width="960" height="540" fill="url(#dusk)"/>
  <circle cx="490" cy="298" r="138" fill="#ffb763"/>
  <g fill="#281730" className="pan">{Array.from({length:19},(_,i)=><circle key={i} cx={i*68} cy={475+Math.cos(i)*30} r="110"/>)}</g>
  <path fill="#201324" stroke="#be7750" d="M80 460V335H288V460ZM34 335L184 218L334 335Z"/>
  <g fill="#2a1529" stroke="#ffc674" strokeWidth="2">
   <animateTransform attributeName="transform" type="translate" values="320 408;320 408;550 236;800 189" keyTimes="0;.3;.7;1" dur="24s" fill="freeze"/>
   <path d="M-60 0Q0 50 80 -10L61 -30H-45Z"/><circle cx="25" cy="-105" r="20"/>
   <path d="M8 -90H43L67 -30H-10ZM5 -119L1 -150L18 -138L25 -157L35 -138L51 -150L45 -119Z"/>
   <circle cx="-27" cy="-78" r="13"/><path fill="#bd343a" d="M-40 -67H-16L-5 -30H-55Z"/>
  </g>
  <g fill="#471e2b" stroke="#f9bf72" strokeWidth="2">
   <animateTransform attributeName="transform" type="translate" values="1120 418;1120 418;624 178;456 323" keyTimes="0;.47;.81;1" dur="24s" fill="freeze"/>
   <path d="M-80 4L-58 -15Q-43 -23 -27 -11L61 19L84 44L-32 19L-52 0Z"/>
   <path d="M-25 8Q-12 -47 132 -104L88 -56L113 -59L64 -27L86 -29L15 16Z">
    <animateTransform attributeName="transform" type="rotate" values="-23;34;-23" repeatCount="indefinite" dur="1.7s"/>
   </path>
  </g>
 </svg>
 <nav><button onClick={close}>Skip ›</button></nav>
 {settings.captions&&flight[beat]&&<div className="verse">{local(flight[beat])}</div>}
 </section>
}
