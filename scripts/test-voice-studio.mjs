import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const browser=await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
try {
  const page=await browser.newPage()
  page.setDefaultTimeout(7000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://127.0.0.1:5188')
  await page.locator('#line option').first().waitFor({state:'attached'})
  assert.equal(await page.locator('#line option').count(),30)
  await page.click('#play')
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>0.1)
  await page.selectOption('#speaker','forest_sage')
  await page.selectOption('#line','sage_warning')
  await page.selectOption('#file','forest_sage/sage_warning.ogg')
  assert.match(await page.innerText('#details'),/Kokoro/)
  await page.click('#scene')
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>0.1)
  await page.selectOption('#scope','missing')
  assert.equal(await page.locator('#line option').count(),0)
  await page.selectOption('#scope','demo')
  await page.setViewportSize({width:390,height:844})
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=390))
  assert.deepEqual(errors,[])
  console.log('Studio play, filtering, take comparison, scene playback and narrow layout passed')
}finally{await browser.close()}
