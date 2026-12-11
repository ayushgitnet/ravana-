import type { EnemyReward } from './arrows'

type Rakshasa = {
  hp: number
  speed: number
  range: number
  windup: number
  rest: number
  damage: number
  color: number
  height: number
  halfWidth: number
  tier: EnemyReward
}
export const rakshasas = {
  forest: { hp: 2, speed: 61, range: 44, windup: 470, rest: 760, damage: 16, color: 0xe4a26b, height: 48, halfWidth: 12, tier: 'regular' },
  armoured: { hp: 3, speed: 43, range: 48, windup: 560, rest: 1040, damage: 21, color: 0xe6bb6b, height: 57, halfWidth: 15, tier: 'elite' },
  maya: { hp: 3, speed: 48, range: 158, windup: 690, rest: 1150, damage: 18, color: 0xcda7f4, height: 51, halfWidth: 12, tier: 'regular' },
  flying: { hp: 2, speed: 72, range: 112, windup: 650, rest: 950, damage: 17, color: 0xb1e2ad, height: 47, halfWidth: 15, tier: 'regular' },
  guardian: { hp: 7, speed: 57, range: 171, windup: 780, rest: 1080, damage: 24, color: 0xf1bb68, height: 72, halfWidth: 19, tier: 'miniboss' },
  elite: { hp: 4, speed: 64, range: 166, windup: 710, rest: 900, damage: 21, color: 0xe3a3ee, height: 59, halfWidth: 14, tier: 'elite' },
} as const satisfies Record<string, Rakshasa>

export type EnemyKind = keyof typeof rakshasas
