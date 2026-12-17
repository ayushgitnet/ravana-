// Regenerate runtime metadata and the recording sheet from the scripts and on-disk sessions.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { originals, profiles } from '../src/path/voices/catalog.ts'
import demo from '../src/path/voices/demo.json' with { type: 'json' }
import sessions from '../src/path/voices/takes.json' with { type: 'json' }

const root = 'public/assets/audio/voices/'
const active = {}
const issues = []
const order = { human: 0, neural: 1, supertonic: 2 }
function duration(file) {
  if (!existsSync(root + file)) return 0
  const buf = readFileSync(root + file)
  const start = buf.indexOf('vorbis'), end = buf.lastIndexOf('OggS')
  if (start < 0 || end < start) return 0
  return Math.round(Number(buf.readBigUInt64LE(end + 6)) * 1000 / buf.readUInt32LE(start + 11))
}
function valid(take, script) {
  if (take.review === 'rejected' || !isDeepStrictEqual(script,take.script)) return false
  if (take.source === 'supertonic' && take.voice !== demo.cast[script.speakerId]) return false
  if (!existsSync(root + take.file) ||
      createHash('sha256').update(readFileSync(root + take.file)).digest('hex') !== take.sha256 ||
      Math.abs(duration(take.file) - take.durationMs) > 2) {
    issues.push(take.file)
    return false
  }
  return true
}
for (const [id, base] of Object.entries(originals)) {
  const script = demo.lines[id]
  const candidates = script ? [...(sessions[id] ?? [])].reverse().filter(t => valid(t,script)) : []
  candidates.sort((a,b) => Number(b.review === 'approved') - Number(a.review === 'approved')
    || order[a.source] - order[b.source])
  const take = candidates[0]
  if (script && !take) issues.push(id + ' needs a new performance')
  if (take) {
    const {speakerId, beats, ...direction} = script
    active[id] = {
      id, speakerId, speakerName:profiles[speakerId].name, voiceProfile:speakerId, ...direction,
      source:take.source, voice:take.voice, review:take.review, audioFile:take.file,
      durationMs:take.durationMs, subtitle:beats.map(b=>b.subtitle).join(' '),
      spokenText:beats.map(b=>b.spokenText).join(' '),
      beats:beats.map((b,i)=>({...b,startMs:take.starts[i]})),
      alternatives:candidates.slice(1).map(t=>({audioFile:t.file,durationMs:t.durationMs,starts:t.starts})),
    }
  } else {
    // Keep text and recording paired when a demo is unavailable or rejected.
    const durationMs = duration(base.audioFile)
    const line = active[id] = {...base,durationMs}
    if (!durationMs) {
      line.review = line.source = 'missing'
      issues.push(line.audioFile)
    }
    const sub = base.subtitle.split(/(?<=[.!?])\s+/)
    const hi = base.spokenText.split(/(?<=[।!?])\s+/)
    if (sub.length === hi.length && sub.length > 1 && durationMs) {
      const total = hi.join('').length
      let used = 0
      line.beats = hi.map((spokenText,i) => {
        const startMs = Math.round(used / total * durationMs)
        used += spokenText.length
        return {subtitle:sub[i], spokenText, startMs, pace:1, pauseMs:0}
      })
    }
  }
}
const rows = Object.values(active).map(l => '| ' + [l.id, l.speakerName, l.subtitle, l.spokenText,
  l.emotion, l.style, l.audioFile, l.durationMs, l.source, l.review].join(' | ') + ' |')
const sheet = `# RAVANA V7 voice register

All files are relative to \`public/assets/audio/voices/\`. The demo has ${Object.keys(demo.lines).length} directed cues. Pending synthetic performances require listening review. Legacy takes are provisional. Sample IDs are auditions. No browser speech is required for a present file.

Missing or invalid assets and outstanding replacements — ${issues.join(', ') || 'none'}.

| ID | Character | Roman subtitle | Hindi recording script | Emotion | Direction | Expected file | ms | Source | Review |
|---|---|---|---|---|---|---|---|---|---|
${rows.join('\n')}
`
const json = JSON.stringify(active,null,2) + '\n'
const outputs = {'src/path/voices/active.json':json, [root+'manifest.json']:json, 'VOICE_ASSETS_REQUIRED.md':sheet}
for (const [path,content] of Object.entries(outputs)) {
  if (existsSync(path) && readFileSync(path,'utf8').replaceAll('\r','') === content) continue
  if (process.argv.includes('--check')) issues.push(path + ' is stale')
  else writeFileSync(path,content)
}
console.log(Object.keys(active).length, 'lines,', issues.length, 'issues', issues)
if (issues.length && process.argv.includes('--check')) process.exitCode = 1

