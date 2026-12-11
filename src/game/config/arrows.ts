export const arrowRules = {
  starting: 15,
  capacity: 30,
  enemyReward: { regular: 2, elite: 4, miniboss: 8 },
  chestReward: 10,
  shrineReserve: 8,
  akshaya: { reserve: 6, interval: 2600 },
} as const

export type EnemyReward = keyof typeof arrowRules.enemyReward
