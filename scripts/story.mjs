// Run against the Vite development server. The test intercepts one module in
// its own browser context. No debug API or teleport key ships in the game.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const p = await b.newPage({ viewport: { width: 1152, height: 648 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e.message)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log(m.text().slice(0, 180))
  }
})
p.setDefaultTimeout(16000)
const wait = (t) => p.waitForTimeout(t)
const snap = (name) => p.screenshot({ path: 'node_modules/' + name + '.jpg', quality: 90 })
await p.route('**/src/path/WorldScene.ts*', async (route) => {
  const response = await route.fetch()
  await route.fulfill({
    response,
    body: (await response.text()).replace(
      'this.pan(0);',
      'this.pan(0);window.sc=this;window.rooms=world;window.session=path;',
    ),
  })
})
const state = () => p.evaluate(() => window.session.getState().s)
const key = (k) => p.keyboard.press(k)
const button = (t) => p.getByRole('button', { name: t }).first().click()
const flag = async (f) => assert.ok((await state()).flags.includes(f), f)
const room = async (r) => {
  await p.waitForFunction(
    (r) => window.sc?.room === r && sc.hero.sprite.body?.blocked.down && sc.hero.sprite.active,
    r,
  )
  console.log(r)
}
// Use the real physics body and proximity checks. Reposition between sites
// after the keyboard traversal so this test does not time the story.
async function go(id) {
  await p.waitForFunction(
    () => window.sc?.room === session.getState().s.room && sc.hero.sprite.active && !session.getState().panel,
  )
  await p.evaluate((id) => {
    const a = rooms[sc.room].sites.find((x) => x.id === id)
    if (!a) throw Error(id)
    sc.hero.reset(a.x, a.y - 19)
  }, id)
  await p.waitForFunction(
    (id) =>
      session.getState().focus === rooms[sc.room].sites.find((x) => x.id === id).title &&
      sc.hero.sprite.body.blocked.down,
    id,
  )
  await key('e')
  await wait(150)
}
const next = async (n = 1) => {
  for (let i = 0; i < n; i++) await p.locator('.advance').click()
}
const sig = async (...ns) => {
  for (const n of ns) await p.locator('.sigils button').nth(n).click()
}
async function walk(x) {
  await p.keyboard.down('d')
  await p.waitForFunction((x) => sc.hero.sprite.x >= x, x)
  await p.keyboard.up('d')
  await wait(235)
}
async function jump(x, y) {
  await p.keyboard.down('Space')
  await walk(x)
  await p.keyboard.up('Space')
  await p.waitForFunction((y) => sc.hero.sprite.body.blocked.down && Math.abs(sc.hero.sprite.y + 19 - y) < 1, y)
}
async function route(...steps) {
  for (const action of steps) {
    if (typeof action === 'number') await next(action)
    else if (Array.isArray(action)) await sig(...action)
    else if (action.startsWith('>')) {
      await go('to-' + action.slice(1))
      await room(action.slice(1))
    } else if (action.startsWith('+')) await flag(action.slice(1))
    else await go(action)
  }
}
try {
  await p.goto(process.env.GAME_URL ?? 'http://localhost:5173')
  await p.evaluate(() => localStorage.setItem('ravana.settings.v1', JSON.stringify({ graphics: 'low', voice: 0 })))
  await p.reload()
  await button('Begin Journey')
  await button('Pause')
  await wait(650)
  await snap('movie')
  await button('Resume')
  if (process.argv.includes('--film')) {
    await button('Replay')
    const [times, length] = await p.evaluate(async () => {
      const { shots } = await import('/src/path/Film.tsx')
      const start = performance.now(),
        changes = []
      let last = ''
      while (document.querySelector('.pathFilm')) {
        const t = document.querySelector('.pathFilm p')?.dataset.id
        if (t !== last) {
          last = t
          changes.push([shots.findIndex((x) => x[2].id === t), (performance.now() - start) / 1000])
        }
        await new Promise((r) => setTimeout(r, 80))
      }
      return [changes, (performance.now() - start) / 1000]
    })
    console.log(times, length)
    assert.equal(times.length, 12)
    assert.ok(Math.abs(length - 60) < 1)
    times.forEach(([index, t], i) => {
      assert.equal(index, i)
      assert.ok(Math.abs(t - [0, 8, 17, 20, 24, 27, 33, 37, 40.5, 43.5, 46, 54][i]) < 1)
    })
  } else await button('Skip')
  await room('grove')
  await walk(302)
  await snap('forest')
  await key('e')
  await snap('aruna')
  await next(3)
  await button('Main aapki')
  await next()
  await flag('guide')
  await flag('shrineQuest')
  await walk(651)
  await jump(786, 193)
  await jump(908, 130)
  await snap('climb')
  await key('e')
  await room('temple')
  await walk(125)
  await jump(227, 190)
  await jump(337, 134)
  await key('e')
  await next()
  await walk(493)
  await jump(622, 189)
  await jump(744, 128)
  await p.reload()
  await button('Continue Journey')
  await room('temple')
  assert.equal((await state()).feet, 128)
  await route('>grove', 'to-falls')
  assert.equal((await state()).room, 'grove')
  await route('>temple', 'mural', 1, 'dial', [0, 1, 2], '+dial', 'lamp☀', 'lamp❀', 'lamp☾', '+templeOpen')
  await snap('templeGame')
  await route(
    'leafB',
    1,
    '>sanctum',
    'mudra',
    '+mudra',
    'book',
    [2, 1, 3, 0],
    '>archive',
    'archiveGift',
    1,
    '>sanctum',
    '>temple',
    '>grove',
    '>falls',
    'trace',
    1,
  )
  await key('q')
  await button('Divya Drishti')
  await route(
    'echo',
    '+hidden',
    '>shrine',
    'shrineWall',
    1,
    'wick1',
    'wick2',
    'wick0',
    'votive',
    '+votive',
    '>falls',
    '>prism',
    'gem',
    '+gem',
    'mirror',
  )
  await snap('mirrors')
  for (const n of [1, 2, 3]) await button('Mirror ' + n)
  await route('+beam', '>roost', 'guardian')
  await snap('keeper')
  await route(3, [1, 2, 0], [2, 1, 0, 1], [1, 2, 1, 0, 2], 1, '+freed', 'brother')
  await wait(1250)
  await snap('brothers')
  await route(3, '+joined', '>ashram', 'sita', 2, '+home')
  for (const cmd of ['Wait', 'Follow', 'Assist', 'Interact']) {
    await key('c')
    await button(cmd)
    assert.equal((await state()).order, cmd)
  }
  await go('pair')
  await p.waitForFunction(
    () => Math.abs(document.querySelector('.pulse span').getBoundingClientRect().width - 80) < 6,
  )
  await p.evaluate(() => document.querySelector('.pulse+button').click())
  await flag('bond')
  await route(
    'sita',
    1,
    'basket',
    1,
    'ashLeaf',
    [0],
    'atri',
    3,
    'atri',
    [2, 2, 2, 0],
    '+atri',
    '>grove',
    'riverLeaf',
    [1],
    'memoryStone',
  )
  await button('Enter the memory')
  await room('memory')
  await route(
    'toneLow',
    'toneMid',
    'toneHigh',
    'teacher',
    1,
    '+vayu',
    '>grove',
    '>falls',
    'caveLeaf',
    [2],
    '>grove',
    '>ashram',
    'sita',
    1,
    '+supplied',
  )
  for (const k of ['j', 'm', 'i']) {
    await key(k)
    await p.waitForSelector('.parchment')
    if (k === 'm') {
      await wait(420)
      await snap('chart')
    }
    await key('Escape')
  }
  await key('c')
  await button('Talk to Lakshman')
  await button('Tumne wahan')
  await next(2)
  await flag('reflection')
  const was = await state()
  await p.reload()
  await button('Continue Journey')
  await room('ashram')
  assert.deepEqual((await state()).flags, was.flags)
  assert.deepEqual((await state()).puzzles, was.puzzles)
  assert.equal((await state()).order, 'Interact')
  await key('Escape')
  await button('Settings')
  await button('Interact')
  await key('r')
  await key('Escape')
  await key('r')
  await p.waitForSelector('.dialoguePanel')
  console.log('restored', was.flags, errors)
  assert.equal(errors.length, 0)
} catch (e) {
  console.log(e, await p.locator('body').innerText())
  await snap('error')
  process.exitCode = 1
} finally {
  await b.close()
}
