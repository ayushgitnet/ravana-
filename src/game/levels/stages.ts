import {search} from './search'
import { routes } from './janasthana'
import { forest } from './forest'
import type { EnemyKind } from '../config/rakshasas'

type EnemySpawn = { id: string; kind: EnemyKind; x: number; patrol: readonly [number, number] }
type Gift = { id: string; kind: 'heal' | 'boost'; x: number; y: number }
export type Stage = {
  ground: readonly (readonly [number, number])[]
  ledges: readonly (readonly [number, number, number])[]
  lamps: readonly { id: string; x: number; y: number }[]
  motes: readonly { id: string; x: number; y: number }[]
  gate: number
  shrine: number
  supplies: readonly { id: string; x: number }[]
  tint: number
  enemies: readonly EnemySpawn[]
  gifts: readonly Gift[]
}

export const stages: readonly Stage[] = [
  {
    ...forest, tint: 0xc1d0be, supplies: [{ id: 'ford-supplies', x: 412 }],
    enemies: [
      { id: 'river-shadow', kind: 'forest', x: 850, patrol: [740, 915] },
      { id: 'ruin-shadow', kind: 'armoured', x: 1710, patrol: [1640, 1800] },
    ],
    gifts: [{ id: 'herb', kind: 'heal', x: 1190, y: 236 }, { id: 'sun', kind: 'boost', x: 1620, y: 236 }],
  },
  {
    ground: [[0, 470], [630, 1010], [1160, 1530], [1680, 2240]],
    ledges: [[511, 567, 220], [1059, 1110, 213], [1574, 1632, 217], [764, 891, 189], [1280, 1405, 183], [1785, 1920, 183]],
    lamps: [{ id: 'cascade', x: 830, y: 189 }, { id: 'watch', x: 1840, y: 183 }],
    motes: [{ id: 'cascade', x: 539, y: 199 }, { id: 'ledge', x: 1350, y: 159 }, { id: 'watch', x: 1880, y: 160 }],
    gate: 2110, shrine: 240, tint: 0x8dbbbb, supplies: [{ id: 'cascade-supplies', x: 692 }],
    enemies: [
      { id: 'creek-stalker', kind: 'forest', x: 375, patrol: [323, 441] },
      { id: 'falls-caster', kind: 'maya', x: 942, patrol: [833, 980] },
      { id: 'watch-stalker', kind: 'flying', x: 1320, patrol: [1250, 1470] },
      { id: 'gate-caster', kind: 'armoured', x: 1970, patrol: [1840, 2055] },
    ],
    gifts: [{ id: 'herb', kind: 'heal', x: 735, y: 236 }, { id: 'sun', kind: 'boost', x: 1720, y: 236 }],
  },
  {
    ground: [[0, 500], [675, 1120], [1280, 1590], [1750, 2240]],
    ledges: [[545, 607, 215], [1175, 1232, 211], [1634, 1692, 220], [770, 873, 192], [1360, 1480, 182], [1830, 1940, 187]],
    lamps: [{ id: 'sanctum', x: 1420, y: 182 }, { id: 'sealed-gate', x: 2070, y: 254 }],
    motes: [{ id: 'crossing', x: 574, y: 194 }, { id: 'sanctum', x: 1450, y: 160 }, { id: 'gate', x: 1870, y: 164 }],
    gate: 2162, shrine: 225, tint: 0xc68f83, supplies: [{ id: 'sanctum-supplies', x: 835 }],
    enemies: [
      { id: 'pass-caster', kind: 'maya', x: 400, patrol: [348, 460] },
      { id: 'stone-stalker', kind: 'armoured', x: 812, patrol: [742, 922] },
      { id: 'stone-caster', kind: 'flying', x: 1038, patrol: [960, 1085] },
      { id: 'sanctum-caster', kind: 'elite', x: 1460, patrol: [1350, 1535] },
      { id: 'guardian', kind: 'guardian', x: 1990, patrol: [1820, 2125] },
    ],
    gifts: [{ id: 'herb', kind: 'heal', x: 960, y: 236 }, { id: 'sanctum-herb', kind: 'heal', x: 1500, y: 236 }, { id: 'sun', kind: 'boost', x: 1790, y: 236 }],
  },
  ...routes,...search.map(book=>book.stage),
]
