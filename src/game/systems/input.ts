export const defaultBindings = {
  left: 'KeyA', right: 'KeyD', jump: 'Space', dash: 'ShiftLeft', interact: 'KeyE', attack: 'KeyJ', heal: 'KeyQ', shield: 'KeyF',
  walk: 'KeyC',
} as const
export type Action = keyof typeof defaultBindings
export type Bindings = Record<Action, string>
export const actions = Object.keys(defaultBindings) as Action[]

export function keyName(code: string) {
  return code.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('ShiftRight', 'Right Shift')
}

const held = new Set<Action>()
const presses = new Set<Action>()
export const touch = {
  start(action: Action) { if (!held.has(action)) presses.add(action); held.add(action) },
  end(action: Action) { held.delete(action) },
  down(action: Action) { return held.has(action) },
  pressed(action: Action) { return presses.delete(action) },
  clear() { held.clear(); presses.clear() },
}
