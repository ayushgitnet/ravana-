import Phaser from 'phaser'
import { forest } from './forest'
import { stages } from './stages'

export function drawForest(scene: Phaser.Scene, stage: (typeof stages)[number],city=false) {
  const rng = new Phaser.Math.RandomDataGenerator(['dandakaranya'])
  scene.add.rectangle(0, 0, 576, 324, 0x142519).setOrigin(0).setScrollFactor(0)
  scene.add.image(0, 0, city?'lanka':'forest').setOrigin(0).setDisplaySize(1360, 510)
    .setPosition(-40, -110).setScrollFactor(0.38, 0).setTint(stage.tint)
  const haze = scene.add.graphics().setScrollFactor(0)
  haze.fillGradientStyle(0x101a13, 0x101a13, 0x213718, 0x0d1a16, 0.35, 0.28, 0.01, 0.10)
  haze.fillRect(0, 0, 576, 324)
  const water = scene.add.graphics()
  water.fillStyle(0x123b37, 0.75).fillRect(0, 280, forest.width, 56)
  for (let i = 0; i < 95; i++) {
    const y = rng.between(282, 322)
    water.fillStyle(rng.pick([0x497761, 0xb6aa62, 0x275f55]), rng.realInRange(0.1, 0.6))
    water.fillRect(rng.between(0, forest.width), y, rng.between(4, 30), 1)
  }
  scene.tweens.add({ targets: water, alpha: 0.72, duration: 1500, yoyo: true, repeat: -1 })
  const stones = scene.add.graphics().setDepth(2)
  const terrain = [...stage.ground.map(([a, b]) => [a, b, forest.floor, 86]), ...stage.ledges.map(([a, b, y]) => [a, b, y, 12])]
  for (const [a, b, y, h] of terrain) {
    stones.fillStyle(0x282b24).fillRect(a, y, b - a, h)
    for (let x = a; x < b; x += 15) {
      const width = Math.min(15, b - x)
      stones.fillStyle(rng.pick([0x474637, 0x3c4233, 0x56513c])).fillRect(x, y + 4, width, h > 15 ? 13 : 7)
      stones.fillStyle(rng.pick([0x8e8252, 0x626f40, 0x95a051])).fillRect(x, y, width, rng.between(1, 3))
      stones.fillStyle(0x292b23).fillRect(x, y + 6, 1, 7)
      if (h > 15) {
        for (let row = 18; row < h; row += 7) {
          stones.fillStyle(rng.pick([0x32372d, 0x30382a, 0x202923, 0x3a392e]))
          stones.fillRect(x + rng.between(0, 3), y + row, Math.max(1, width - 3), rng.between(2, 6))
        }
        if (rng.frac() > 0.54) {
          const stem = x + 4
          stones.fillStyle(0x536c3a).fillRect(stem, y - 7, 1, 7)
          stones.fillStyle(0x77864b).fillRect(stem - 3, y - 6, 3, 1).fillRect(stem + 1, y - 4, 4, 1)
        }
      }
    }
  }
  const foreground = scene.add.graphics().setScrollFactor(1.16, 0).setDepth(8)
  for (let x = 35; x < forest.width * 1.14; x += rng.between(70, 170)) {
    const height = rng.between(16, 48)
    foreground.fillStyle(0x142821, 0.85)
    for (let leaf = -2; leaf <= 2; leaf++) {
      foreground.fillTriangle(x, 324, x + leaf * 12, 324 - height + Math.abs(leaf) * 7, x + 7, 324)
    }
  }
}

export function altar(scene: Phaser.Scene, x: number, floor: number, shrine = false) {
  const stone = scene.add.graphics().setDepth(3)
  const width = shrine ? 48 : 23
  const height = shrine ? 37 : 19
  stone.fillStyle(0x272920).fillRect(x - width / 2, floor - 4, width, 4)
  stone.fillStyle(0x706449).fillRect(x - width / 2 + 3, floor - 7, width - 6, 4)
  if (shrine) {
    stone.fillStyle(0x3f3b2b).fillRect(x - 16, floor - 29, 32, 24)
    stone.fillStyle(0x8c7750).fillRect(x - 15, floor - 28, 5, 22).fillRect(x + 10, floor - 28, 5, 22)
    stone.fillStyle(0x8a754b).fillTriangle(x - 23, floor - 28, x, floor - 49, x + 23, floor - 28)
    stone.fillStyle(0xb59b62).fillRect(x - 23, floor - 29, 46, 3).fillRect(x - 10, floor - 39, 20, 2)
  } else {
    stone.fillStyle(0x897750).fillRect(x - 3, floor - 14, 6, 8).fillRect(x - 9, floor - 18, 18, 4)
    stone.fillStyle(0xc8a561).fillRect(x - 9, floor - 18, 18, 1)
  }
  const flameY = floor - height + (shrine ? 15 : -3)
  const glow = scene.add.circle(x, flameY, 12, 0xfbbb4f, 0.2).setDepth(4).setVisible(false)
  const flame = scene.add.triangle(x, flameY, 0, 8, 3, 0, 6, 8, 0xffce68).setDepth(5).setVisible(false)
  scene.tweens.add({ targets: [glow, flame], scaleY: 0.78, duration: 390, yoyo: true, repeat: -1 })
  return (lit: boolean) => { glow.setVisible(lit); flame.setVisible(lit) }
}

export function drawGate(scene: Phaser.Scene, x: number) {
  const y = forest.floor
  const gate = scene.add.graphics().setDepth(3)
  gate.fillStyle(0x29271c).fillRoundedRect(x - 33, y - 85, 66, 85, 32)
  for (const side of [-1, 1]) {
    const col = x + side * 32 - 6
    gate.fillStyle(0x64573d).fillRect(col, y - 69, 12, 69)
    gate.fillStyle(0x9b844f).fillRect(col, y - 70, 2, 69)
    for (let i = 10; i < 70; i += 10) gate.fillRect(col - 1, y - i, 14, 1)
  }
  gate.lineStyle(3, 0xc4a368).arc(x, y - 54, 30, Math.PI, 2 * Math.PI).strokePath()
  const seal = scene.add.rectangle(x, y - 36, 13, 13, 0xae864a).setAngle(45).setStrokeStyle(1, 0xe8c47e).setDepth(4)
  return (open: boolean) => { seal.setFillStyle(open ? 0xf6ce68 : 0x9b7641, open ? 1 : 0.75) }
}

export function drawChest(scene: Phaser.Scene, x: number, opened: boolean) {
  const art = scene.add.graphics().setDepth(4)
  const y = forest.floor
  const draw = (open: boolean) => {
    art.clear()
    art.fillStyle(0x211c18).fillRect(x - 14, y - 15, 28, 15)
    art.fillStyle(0x764b2b).fillRect(x - 12, y - 11, 24, 9)
    art.fillStyle(0xab7441).fillRect(x - 12, y - (open ? 18 : 15), 24, 4)
    art.fillStyle(0xc9a260).fillRect(x - 10, y - 12, 2, 10).fillRect(x + 8, y - 12, 2, 10)
    if (!open) art.fillStyle(0xf5ce80).fillRect(x - 2, y - 12, 4, 4)
  }
  draw(opened)
  return draw
}
