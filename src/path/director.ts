import { useGame } from '../store/game'
import { lines, type Line } from './voices/catalog'
import { current, has, save, maxEnergy, bagSize, talk, panel, path, toast, travel, type Journey } from './state'
import type { Site } from './world'
import { ring } from './sound'

export const marks = ['☀', '❀', '☾']
export function sequence(s: Journey) {
  return s.room === 'memory' ? ['१', '२', '३'] : s.room === 'shrine' ? [...marks].reverse() : marks
}
export const visible = (s: Journey, i: Site) =>
  !(
    (i.id === 'brother' && has(s, 'joined')) ||
    (i.need === 'hidden' && !has(s, 'hidden')) ||
    (['gem', 'potion'].includes(i.id) && has(s, i.id))
  )
export function lit(s: Journey, i: Site) {
  return !!i.mark && (s.puzzles[s.room] ?? []).includes(sequence(s).indexOf(i.mark))
}
export function record(name: string, values: number[], ...flags: string[]) {
  save({ puzzles: { ...current().puzzles, [name]: values } }, ...flags)
}
export function reward(flag: string, text: string) {
  save({}, flag)
  panel(null)
  ring(4)
  const cue = flag === 'joined' ? lines.quest_joined : flag === 'mudra' ? lines.quest_mudra :
    flag === 'dial' && useGame.getState().settings.puzzleHints ? lines.dial_done : null
  if (cue) path.setState({ cue })
  toast(text)
}
function ignite(i: Site) {
  const s = current(),
    room = s.room
  if (room === 'temple' && !has(s, 'dial')) return toast('Align the sky stones on the temple floor.')
  if (room === 'shrine' && !has(s, 'shrineWall')) return toast('Read the carving below the west flame.')
  const done = room === 'temple' ? 'templeOpen' : room === 'memory' ? 'tones' : 'wicks'
  const steps = s.puzzles[room] ?? []
  if (lit(s, i)) return toast('This flame is steady.')
  if (sequence(s)[steps.length] !== i.mark) {
    record(room, [])
    return toast(room === 'memory' ? 'The song begins again at १.' : 'The flames fade. Read the carving again.')
  }
  const next = [...steps, steps.length]
  record(room, next, ...(next.length === 3 ? [done] : []))
  ring(steps.length + 1)
  toast(
    next.length === 3
      ? {
          temple: 'The central chamber opens.',
          memory: 'Vishwamitra is waiting.',
          shrine: 'Carry the light to the altar.',
        }[room as 'temple' | 'memory' | 'shrine']
      : '✧  ' + sequence(s).slice(0, next.length).join('   ·   '),
  )
}
const locks: Record<string, string> = {
  guide: 'Find the sage by the river.',
  mudra: 'A seal is missing. Find the Dharma Mudra.',
  book: 'The keeper’s manuscript fits here.',
  templeOpen: 'Three lamps encircle the lock.',
  beam: 'Moonlight must reach this arch.',
  joined: 'Only the two brothers can open this passage.',
}
export function act(i: Site) {
  const s = current(),
    knows = (f: string) => has(s, f)
  const read = (line: Line) => talk([line])
  if (i.need && !knows(i.need)) return toast(locks[i.need])
  if (i.to) {
    if (i.to === 'temple') save({}, 'visitedTemple')
    travel(i.to)
    return
  }
  if (i.art === 'diya') return ignite(i)
  switch (i.id) {
    case 'bark':
      return read(
        lines.note_bark,
      )
    case 'sage': {
      const ask = () =>
        talk(
          [
            knows('votive')
                ? lines.sage_lights
                : knows('joined')
                  ? lines.sage_brothers
                  : lines.sage_ask,
          ],
          undefined,
          [
            ['Mandir ka marg?', () => talk([lines.sage_path])],
            [
              'Main aapki sahayata kaise kar sakta hoon?',
              () =>
                talk(
                  [
                    knows('votive')
                        ? lines.sage_thanks
                        : lines.sage_request,
                  ],
                  () => save({}, 'shrineQuest'),
                ),
            ],
            ['Pranam, Maharishi.', () => panel(null)],
          ],
        )
      if (knows('guide')) return ask()
      return talk(
        [
          lines.sage_warning,
          lines.rama_path,
          lines.sage_seal,
        ],
        () => {
          save({}, 'guide')
          ask()
        },
      )
    }
    case 'rest':
      save({ energy: maxEnergy(s), health: 100, arrows: Math.max(15, s.arrows) }, 'rest')
      return toast('Sacred tree  ·  Restored and saved')
    case 'mural':
      save({}, 'mural')
      return read(
        lines.note_mural,
      )
    case 'dial':
      return knows('dial')
        ? toast('☀   ❀   ☾    ·    Follow the day.')
        : knows('mural')
          ? panel('dial')
          : toast('Read the mural below the moon lamp.')
    case 'mudra':
      return knows('mudra')
        ? toast('The Mudra rests in your pouch.')
        : reward('mudra', 'Dharma Mudra  ·  Divya Drishti awakened')
    case 'leafA':
    case 'leafB':
      save({}, 'pages', i.id)
      return read(
        i.id === 'leafA'
          ? lines.note_leafA
          : lines.note_leafB,
      )
    case 'book':
      save({}, 'pages')
      return knows('book')
        ? toast('The archive is open.')
        : knows('leafA') && knows('leafB')
          ? panel('book')
          : toast('Find the two fragments in the temple court.')
    case 'archiveGift':
      save({ energy: maxEnergy(s) }, 'archiveGift')
      return read(lines.note_archiveGift)
    case 'trace':
      save({}, 'trace')
      return read(
        lines.note_trace,
      )
    case 'echo':
      return knows('hidden')
        ? toast('Climb the stone on the right.')
        : s.active === 'Divya Drishti'
          ? reward('hidden', 'A doorway shines above the waterfall.')
          : toast('The falling water bends your sight. Try Divya Drishti.')
    case 'shrineWall':
      save({}, 'shrineWall')
      return read(lines.note_shrineWall)
    case 'votive':
      if (!knows('wicks')) return toast('The shrine awaits three flames.')
      save({ energy: 130 }, 'votive')
      return toast('Returning light  ·  Divine energy 130')
    case 'prismNote':
      return read(lines.note_prismNote)
    case 'mirror':
      return knows('beam')
        ? toast('The way is lit.')
        : knows('trace')
          ? panel('mirror')
          : toast('Look for Lakshman’s mark above the waterfall entrance.')
    case 'plume':
      save({}, 'plume')
      return read(lines.note_plume)
    case 'gem':
      save({ arrows: Math.min(30, s.arrows + 3), energy: maxEnergy(s) }, 'gem')
      return toast('Moonstone found  ·  Energy restored and three light arrows')
    case 'guardian':
      if (knows('freed')) return read(lines.note_keeper)
      if (knows('metKeeper')) return panel('guardian')
      return talk(
        [
          lines.keeper_story,
          lines.rama_listen,
          lines.keeper_echo,
        ],
        () => {
          save({}, 'metKeeper')
          panel('guardian')
        },
      )
    case 'brother':
      return !knows('freed')
        ? toast('The guardian’s song binds him.')
        : talk(
            [
              lines.brother_found,
              lines.rama_reunited,
              lines.brother_east,
            ],
            () => reward('joined', 'Lakshman has joined your journey.'),
          )
    case 'sita':
      if (knows('joined') && !knows('home'))
        return talk(
          [
            lines.sita_home,
            lines.brother_bells,
          ],
          () => reward('home', 'Reunited  ·  The bells of the ashram'),
        )
      if (['riverLeaf', 'caveLeaf', 'ashLeaf'].every(knows) && !knows('supplied'))
        return talk([lines.sita_gift], () => {
          save({ herbs: 5 }, 'supplied')
          toast('Herb pouch expanded  ·  5 slots')
        })
      return talk(
        [
          knows('supplied')
              ? lines.sita_nest
              : knows('herbQuest')
                ? lines.sita_art
                : lines.sita_flowers,
        ],
        () => save({}, 'herbQuest'),
      )
    case 'basket':
      if (!knows('herbQuest')) return toast('Ask Sita about her sketches.')
      save({}, 'basket')
      return read(lines.note_basket)
    case 'potion':
      if (s.herbs >= bagSize(s)) return toast('Your herb pouch is full.')
      save({ herbs: s.herbs + 1 }, 'potion')
      return toast('Cave herb collected')
    case 'ashLeaf':
    case 'riverLeaf':
    case 'caveLeaf':
      if (knows(i.id)) return toast('Leave these flowers for the birds.')
      if (!knows('basket')) return toast('Sita keeps sketches in a basket.')
      path.setState({ herb: i.id })
      return panel('herb')
    case 'atri':
      return knows('atri')
        ? talk([lines.anasuya_deer])
        : knows('counsel')
          ? panel('atri')
          : talk(
              [
                lines.atri_spring,
                lines.anasuya_share,
                lines.atri_return,
              ],
              () => save({}, 'counsel'),
            )
    case 'pair':
      if (knows('bond')) return toast('The bells sing together.')
      if (!knows('home')) return toast('Bring the brothers home to Sita.')
      return s.order === 'Interact'
        ? panel('bond')
        : talk([lines.brother_call])
    case 'memoryStone':
      return talk(
        [lines.rama_memory],
        undefined,
        [
          [
            'Enter the memory',
            () => {
              save({}, 'remember')
              travel('memory')
            },
          ],
          ['Stay here', () => panel(null)],
        ],
      )
    case 'teacher':
      return talk(
        [
          knows('tones')
              ? lines.teacher_gift
              : lines.teacher_song,
        ],
        () => {
          if (knows('tones')) reward('vayu', 'Vayu blessing  ·  Higher leaps')
        },
      )
  }
}
