export type BowTiming = { draw: number; recovery: number }
export const bowTiming = { standard: { draw: 170, recovery: 190 }, sunfire: { draw: 115, recovery: 125 } } as const

export class BowCycle {
  private nextDraw = 0
  private pending: { releaseAt: number; facing: number; recovery: number } | null = null

  get drawing() { return this.pending !== null }

  begin(now: number, facing: number, timing: BowTiming) {
    if (this.pending || now < this.nextDraw) return false
    this.pending = { releaseAt: now + timing.draw, facing, recovery: timing.recovery }
    return true
  }

  release(now: number) {
    const draw = this.pending
    if (!draw || now < draw.releaseAt) return null
    this.pending = null
    this.nextDraw = now + draw.recovery
    return draw.facing
  }

  cancel() { this.pending = null }
}
