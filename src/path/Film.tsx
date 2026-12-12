import { useEffect, useRef, useState } from 'react'
import court from '../assets/path/court.png'
import exile from '../assets/path/exile.png'
import forest from '../assets/backgrounds/forest.png'
import { path, start } from './state'
import { score, speak, hush } from './sound'
import { useGame } from '../store/game'
export const shots: [number, string, string][] = [
  [
    0,
    'Bahut samay pehle, Ayodhya nagari mein Maharaj Dasharath ka shasan tha. Unka rajya samriddhi aur dharma ka prateek tha.',
    'बहुत समय पहले, अयोध्या नगरी में महाराज दशरथ का शासन था। उनका राज्य समृद्धि और धर्म का प्रतीक था।',
  ],
  [
    8,
    'Maharaj Dasharath ke chaar putra the — Ram, Bharat, Lakshman aur Shatrughna. Shri Ram apne kartavya aur maryada ke liye jaane jaate the.',
    'महाराज दशरथ के चार पुत्र थे — राम, भरत, लक्ष्मण और शत्रुघ्न। श्री राम अपने कर्तव्य और मर्यादा के लिए जाने जाते थे।',
  ],
  [
    17,
    'Manthara ke prabhav mein aakar, Kaikeyi ne Maharaj Dasharath se apne do vachan maange.',
    'मंथरा के प्रभाव में आकर, कैकेयी ने महाराज दशरथ से अपने दो वचन मांगे।',
  ],
  [
    27,
    'Pehla vachan tha Bharat ka rajyabhishek, aur doosra Shri Ram ke liye chaudah varsh ka vanvas.',
    'पहला वचन था भरत का राज्याभिषेक, और दूसरा श्री राम के लिए चौदह वर्ष का वनवास।',
  ],
  [
    37,
    'Shri Ram ne pita ke vachan aur dharma ki raksha ke liye vanvas sweekar kiya. Mata Sita aur Lakshman bhi unke saath chal pade.',
    'श्री राम ने पिता के वचन और धर्म की रक्षा के लिए वनवास स्वीकार किया। माता सीता और लक्ष्मण भी उनके साथ चल पड़े।',
  ],
  [
    46,
    'Ayodhya se door, vanon mein unki ek aisi yatra shuru hui jo yugon tak yaad rakhi jayegi.',
    'अयोध्या से दूर, वनों में उनकी एक ऐसी यात्रा शुरू हुई जो युगों तक याद रखी जाएगी।',
  ],
  [54, 'Yeh kahani hai kartavya, tyag, sahas aur dharma ki.', 'यह कहानी है कर्तव्य, त्याग, साहस और धर्म की।'],
]
export function Atmosphere() {
  return (
    <div className="moonlight">
      <div className="mist" />
      {Array.from({ length: 44 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 43) % 99) + '%',
            top: 25 + ((i * 19) % 75) + '%',
            animationDelay: -(i % 13) + 's',
            animationDuration: 7 + (i % 8) + 's',
          }}
        />
      ))}
    </div>
  )
}
function finish() {
  hush()
  if (path.getState().replay) path.setState({ mode: 'title', replay: false })
  else start()
}
export function Film() {
  const [frozen, setFrozen] = useState(false),
    [index, change] = useState(0),
    [replay, setReplay] = useState(0)
  const elapsed = useRef(0),
    settings = useGame((s) => s.settings)
  const [sub, setSub] = useState(settings.captions)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Escape') finish()
      if (e.code === 'Space') {
        e.preventDefault()
        setFrozen((p) => !p)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (frozen) {
      window.speechSynthesis?.pause()
      return
    }
    window.speechSynthesis?.resume()
    let before = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      elapsed.current += (now - before) / 1000
      before = now
      if (elapsed.current >= 60) {
        clearInterval(timer)
        finish()
        return
      }
      change(shots.filter(([n]) => n <= elapsed.current).length - 1)
    }, 60)
    return () => clearInterval(timer)
  }, [frozen])
  useEffect(() => {
    score(index < 2 ? 'court' : 'exile')
    speak(shots[index][2])
    return hush
  }, [index, replay])
  const wide = index === 4 || index === 5
  return (
    <main className="pathFilm">
      <div className={'frame ' + (wide ? 'wide' : '')}>
        <div
          key={index + '-' + replay}
          className="shot"
          style={{
            backgroundImage: 'url(' + (index === 6 ? forest : wide ? exile : court) + ')',
            backgroundSize: index === 6 ? 'cover' : wide ? 'auto 200%' : '200% 200%',
            backgroundPosition: wide
              ? '46% ' + (index === 4 ? '0%' : '100%')
              : (index % 2) * 100 + '% ' + (index >= 2 ? 100 : 0) + '%',
            animationPlayState: frozen ? 'paused' : 'running',
          }}
        />
      </div>
      <Atmosphere />
      {index === 6 && (
        <h1>
          RAVANA<small>THE PATH OF DHARMA</small>
        </h1>
      )}
      {sub && <p>{shots[index][1]}</p>}
      <nav>
        <button onClick={() => setFrozen(!frozen)}>{frozen ? 'Resume' : 'Pause'}</button>
        <button onClick={() => setSub(!sub)}>Subtitles {sub ? 'on' : 'off'}</button>
        <button
          onClick={() => {
            elapsed.current = 0
            change(0)
            setReplay(replay + 1)
            setFrozen(false)
          }}
        >
          Replay
        </button>
        <button onClick={finish}>Skip ›</button>
      </nav>
    </main>
  )
}
