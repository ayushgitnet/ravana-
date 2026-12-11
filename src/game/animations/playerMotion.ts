export type PlayerAction = 'bow-draw' | 'bow-release' | 'ability' | 'shield' | 'recovery'
export type PlayerState = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'land' | 'dash' | PlayerAction | 'victory' | 'cinematic'

export class PlayerMotion {
  private time = 0
  private distance = 0
  private grounded = false
  private descending = false
  private landedUntil = 0
  private action: { state: PlayerAction; end: number } | null = null

  get currentAction() {
    return this.action && this.time < this.action.end ? this.action.state : null
  }

  play(state: PlayerAction, duration: number) {
    this.action = { state, end: this.time + duration }
  }

  clearBow() {
    if (this.action?.state.startsWith('bow-')) this.action = null
  }

  step(delta: number, travel: number, speed: number, vertical: number, grounded: boolean, dashing: boolean) {
    this.time += delta
    const landed = grounded && !this.grounded && this.descending
    if (landed) this.landedUntil = this.time + 105
    if (!grounded && vertical > 105) this.descending = true
    if (grounded) this.descending = false
    this.grounded = grounded
    if (grounded && speed >= 12) this.distance += Math.abs(travel)
    else if (speed < 12) this.distance = 0

    let state: PlayerState
    const action = this.currentAction
    if (action) state = action
    else if (dashing) state = 'dash'
    else if (!grounded) state = vertical < -20 ? 'jump' : 'fall'
    else if (this.time < this.landedUntil) state = 'land'
    else if (speed > 105) state = 'run'
    else if (speed >= 12) state = 'walk'
    else state = 'idle'
    const gait = Math.floor(this.distance * 4 / (state === 'run' ? 37 : 27)) % 4
    return { state, gait, landed, breath: Math.floor(this.time / 520) % 4 === 2 }
  }

  reset() {
    this.distance = 0
    this.grounded = this.descending = false
    this.landedUntil = 0
    this.action = null
  }
}
