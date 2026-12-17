import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {channel:'chrome'})
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    const original = AudioBufferSourceNode.prototype.start
    window.played = []
    window.live = new Set()
    window.overlaps = 0
    AudioBufferSourceNode.prototype.start = function(...args) {
      if (!this.loop && this.buffer?.sampleRate === this.context.sampleRate && this.buffer.duration !== 3) {
        const speaker = document.querySelector('.pathFilm p')?.dataset.speaker
        if (speaker) {
          window.played.push([speaker, this.buffer.duration, args[1], performance.now()])
          if (window.live.size) window.overlaps++
          window.live.add(this)
          this.addEventListener('ended', () => window.live.delete(this))
          const stop = this.stop.bind(this)
          this.stop = () => { window.live.delete(this); stop() }
        }
      }
      return original.apply(this,args)
    }
  })
  await page.goto(process.env.GAME_URL ?? 'http://localhost:5173')
  const click = name => page.getByRole('button',{ name }).first().click()
  await click('Settings')
  const autoplay = page.getByLabel('Dialogue autoplay')
  await autoplay.check()
  await page.getByLabel('Puzzle voice hints').uncheck()
  await page.reload()
  await click('Settings')
  assert.ok(await autoplay.isChecked())
  assert.equal(await page.getByLabel('Puzzle voice hints').isChecked(),false)
  await page.getByLabel('Puzzle voice hints').check()
  await page.keyboard.press('Escape')
  await click('Begin Journey')
  await page.waitForFunction(() => played.length === 1)
  await click('Pause')
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(() => live.size),0)
  const first = await page.locator('.pathFilm p span').textContent()
  assert.equal(first, 'Ayodhya…')
  await click('Resume')
  await page.waitForFunction(() => played.length === 2)
  assert.ok(await page.evaluate(() => played[1][2] > 0))
  await page.waitForFunction(() => document.querySelector('.pathFilm p span')?.textContent.startsWith('Saryu'))
  await click('Replay')
  await page.waitForFunction(() => played.length === 3)
  await page.getByRole('button',{name:/Skip/}).click()
  assert.equal(await page.evaluate(() => live.size),0)
  const summary = await page.evaluate(async () => {
    const { lines,profiles } = await import('/src/path/voices/catalog.ts')
    const ctx = new AudioContext()
    let total = 0
    for(const l of Object.values(lines)){
      const data = await fetch('/assets/audio/voices/'+l.audioFile)
      const buffer = await ctx.decodeAudioData(await data.arrayBuffer())
      if(buffer.duration < .7 || !buffer.getChannelData(0).some(x => Math.abs(x) > .1)) throw Error(l.id)
      total += buffer.duration
    }
    await ctx.close()
    return [Object.keys(profiles).length,Object.keys(lines).length,Math.round(total),speechSynthesis.getVoices().filter(v=>v.lang.startsWith('hi')).length]
  })
  console.log('Cast, recordings, seconds, browser Hindi voices',summary)
  await page.evaluate(async () => {
    const {talk}=await import('/src/path/state.ts')
    const {lines}=await import('/src/path/voices/catalog.ts')
    talk([lines.sage_ask,lines.rama_path])
  })
  await page.getByText('Kuch aur poochhna chahte hain, Prabhu?').waitFor()
  await page.getByText('Maharishi, main',{exact:false}).waitFor({timeout:6500})
  await page.keyboard.press('Escape')
  await page.evaluate(async () => (await import('/src/path/state.ts')).panel('dial'))
  await click('Ask for a hint')
  await page.getByText('Ek patthar ghumaaiye',{exact:false}).waitFor()
  await click('Explain the order')
  await page.getByText('Baayen se shuru',{exact:false}).waitFor()
  await page.reload()
  await page.getByRole('button',{name:/Replay opening/}).click()
  await page.waitForSelector('.pathFilm')
  await page.waitForSelector('.pathFilm',{state:'detached',timeout:95000})
  const [actual,expected,overlaps] = await page.evaluate(async () => [
    played,(await import('/src/path/Film.tsx')).shots.map(s=>s[2].speakerId),window.overlaps,
  ])
  assert.deepEqual(actual.map(x=>x[0]),expected)
  assert.equal(overlaps,0)
  for(let i=1;i<actual.length;i++)
    assert.ok(actual[i][3]-actual[i-1][3] >= actual[i-1][1]*1000-100, 'cut short at '+i)
  assert.deepEqual(errors,[])
  console.log('Voice playback verified',actual.map(([id,duration])=>[id,duration.toFixed(2)]))
} finally {
  await browser.close()
}
