export const sanctuary = 2480
export const terraces = [
  [2615, 2725, 193],
  [2770, 2870, 137],
  [2910, 2990, 196],
] as const

export const forest = {
  width: 2240,
  floor: 254,
  start: 66,
  shrine: 286,
  gate: 2100,
  guide: 121,
  ground: [
    [0, 516], [654, 964], [1118, 1418], [1578, 2240],
  ],
  ledges: [
    [555, 606, 220], [1003, 1063, 224], [1465, 1527, 218],
    [768, 897, 192], [1245, 1355, 181], [1732, 1844, 190],
  ],
  lamps: [
    { id: 'river', x: 769, y: 254 },
    { id: 'canopy', x: 1310, y: 181 },
    { id: 'ruin', x: 1900, y: 254 },
  ],
  motes: [
    { id: 'crossing', x: 580, y: 200 },
    { id: 'fern', x: 839, y: 167 },
    { id: 'cairn', x: 1034, y: 205 },
    { id: 'canopy', x: 1280, y: 154 },
    { id: 'river', x: 1496, y: 196 },
    { id: 'watch', x: 1797, y: 165 },
  ],
} as const

export const lampIds: readonly string[] = forest.lamps.map(lamp => lamp.id)
export const moteIds: readonly string[] = forest.motes.map(mote => mote.id)
