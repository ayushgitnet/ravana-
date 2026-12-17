// Standalone development tool. Bound to loopback and never imported by the game.
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { originals, profiles } from '../src/path/voices/catalog.ts'
import { createHash } from 'node:crypto'

const run = promisify(execFile)
const base = 'src/path/voices/'
const audio = 'public/assets/audio/voices/'
const read = file => JSON.parse(readFileSync(base+file+'.json','utf8'))
const write = (file,data) => {
  const path = base+file+'.json'
  writeFileSync(path+'.tmp', JSON.stringify(data,null,2)+'\n')
  renameSync(path+'.tmp',path)
}
const host = '127.0.0.1:5188'
const python = process.env.VOICE_PYTHON || (process.platform === 'win32'
  ? '.npm-cache/vo/env/Scripts/python.exe' : '.npm-cache/vo/env/bin/python')
const canRender = () => existsSync(python) && existsSync(process.env.SUPERTONIC_DIR || '.npm-cache/vo/supertonic-3')
let busy = false

function library() {
  const demo = read('demo'), sessions = read('takes'), active = read('active')
  const casting = existsSync(base+'casting.json') ? read('casting') : {}
  const ids = [...new Set([...Object.keys(demo.lines),...Object.keys(originals)])]
  return ids.map(id => {
    const script = demo.lines[id], line = active[id], legacy = originals[id]
    const takes = [...(sessions[id] ?? [])].reverse().concat([{
      file:legacy.audioFile, source:'kokoro', review:'legacy', script:legacy,
      voice:profiles[legacy.speakerId].voiceId,
    }]).map(t => ({...t, available:existsSync(audio+t.file)}))
    const speaker = script?.speakerId ?? line.speakerId
    const voice = demo.cast[speaker]
    return { id, name:profiles[speaker].name, speaker, voice, demo:!!script,
      casting:casting[speaker]?.voice === voice ? casting[speaker]?.review : 'pending',
      current:line.audioFile, takes, script, missing:!existsSync(audio+line.audioFile) ||
        (!!script && line.source === 'kokoro') }
  })
}

async function change({action,id,file}) {
  const row = library().find(l=>l.id===id)
  if (!row?.demo) throw Error('Only demo lines can be changed.')
  if (action === 'regenerate') {
    if (!canRender()) throw Error('Local model unavailable')
    await run(python,['scripts/generate-voices.py','--line',id,'--force'])
    return
  }
  if (['cast','recast'].includes(action)) {
    const cast = existsSync(base+'casting.json') ? read('casting') : {}
    cast[row.speaker] = { voice:row.voice, review:action === 'cast' ? 'approved' : 'rejected' }
    write('casting',cast)
    return
  }
  const sessions = read('takes')
  const take = sessions[id]?.find(t=>t.file===file)
  if (!take || !['approved','rejected','pending'].includes(action)) throw Error('Unknown take or action')
  if (action==='approved') {
    if (createHash('sha256').update(readFileSync(audio+file)).digest('hex') !== take.sha256)
      throw Error('Recording changed. Import the new performance first.')
    for (const other of sessions[id]) if (other.review==='approved') other.review='pending'
  }
  take.review=action
  write('takes',sessions)
  await run(process.execPath,['--experimental-strip-types','scripts/voice-assets.mjs'])
}

createServer(async (req,res) => {
  const send = (code,data,type='application/json') => {
    res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'"})
    res.end(type==='application/json'? JSON.stringify(data):data)
  }
  try {
    if(req.headers.host!==host) return send(403,'Loopback only')
    const url = new URL(req.url,'http://'+host)
    if(req.method==='GET'){
      if(url.pathname==='/')return send(200,readFileSync('scripts/voice-studio.html'),'text/html; charset=utf-8')
      if(url.pathname==='/library')return send(200,{lines:library(),canRender:canRender()})
      if(url.pathname==='/take'){
        const file=url.searchParams.get('file')
        if(library().some(l=>l.takes.some(t=>t.file===file && t.available)))
          return send(200,readFileSync(audio+file),'audio/ogg')
      }
      return send(404,'Not found')
    }
    if(req.method!=='POST'||url.pathname!=='/review'||req.headers.origin!=='http://'+host||
      req.headers['content-type']!=='application/json')return send(403,'Local requests only')
    if(busy)return send(409,'Session busy')
    let payload=''
    for await (const chunk of req) {
      payload+=chunk
      if(payload.length>2048)return send(413,'Too large')
    }
    if(busy)return send(409,'Session busy')
    busy=true
    try { await change(JSON.parse(payload)) } finally { busy=false }
    send(200,'Saved')
  } catch(error){
    console.error(error.message)
    send(400,'Could not save. Check the Voice Studio terminal.')
  }
}).listen(5188,'127.0.0.1',()=>console.log('Voice Studio running at http://'+host))

