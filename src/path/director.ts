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
  const read = (line: string) => talk([['Inscription', line]])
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
        'Lakshman ne ped par teen pankh banaye hain. Purab mein ek rishi unhi pankhon ko dekh rahe hain.',
      )
    case 'sage': {
      const ask = () =>
        talk(
          [
            [
              'Rishi Aruna',
              knows('votive')
                ? 'Jharne mein phir deep jhalak rahe hain. Aapka aabhar.'
                : knows('joined')
                  ? 'Dono bhaiyon ko saath dekhkar hriday prasann hai.'
                  : 'Poochhiye, Prabhu.',
            ],
          ],
          undefined,
          [
            ['Mandir ka marg?', () => read('Gufa ke upar do chattanein hain. Doosri se mandir ka dwar dikhega.')],
            [
              'Main aapki sahayata kaise kar sakta hoon?',
              () =>
                talk(
                  [
                    [
                      'Rishi Aruna',
                      knows('votive')
                        ? 'Aapne toh deep jala diye. Ab unki dekhbhaal main karunga.'
                        : 'Jharne ke peechhe ek mandir hai. Mudra milne par Divya Drishti se jal ke paar dekhiye. Kya aap wahan ke deep jala sakte hain?',
                    ],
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
          [
            'Rishi Aruna',
            'Prabhu Ram, is van mein ek rahasyamayi maya phail rahi hai. Lakshman ek pracheen gufa ke andar us maya mein phans gaye hain.',
            'प्रभु राम, इस वन में एक रहस्यमयी माया फैल रही है। लक्ष्मण एक प्राचीन गुफा के अंदर उस माया में फंस गए हैं।',
          ],
          ['Ram', 'Maharishi, kripya mujhe us sthan ka marg batayein.', 'महर्षि, कृपया मुझे उस स्थान का मार्ग बताएं।'],
          [
            'Rishi Aruna',
            'Van ke purane mandir mein ek divya chihn chhupa hai. Uske bina gufa ka dwar nahi khulega.',
            'वन के पुराने मंदिर में एक दिव्य चिह्न छुपा है। उसके बिना गुफा का द्वार नहीं खुलेगा।',
          ],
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
        '☀    Pehli kiran se    ❀    kamal khila. Phir    ☾    chaand ne use sulaya. Pattharon aur deepon ka yahi kram hai.',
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
          ? 'Pehle beej, phir jad.  •  Seed → Root'
          : 'Phir kali aur aakhir mein phool.  •  Bud → Bloom',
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
      return read('Raat ko jab bhi koi yatri is raaste se guzra, usne agle yatri ke liye ek deep chhod diya.')
    case 'trace':
      save({}, 'trace')
      return read(
        'Bhaiya, paani mein mera chehra ulta tha. Rakshak ki pukaar bhi ulte kram mein lautana. Aage darpanon mein raasta hai.',
      )
    case 'echo':
      return knows('hidden')
        ? toast('Climb the stone on the right.')
        : s.active === 'Divya Drishti'
          ? reward('hidden', 'A doorway shines above the waterfall.')
          : toast('The falling water bends your sight. Try Divya Drishti.')
    case 'shrineWall':
      save({}, 'shrineWall')
      return read('Jal mein din ulta chalta hai.   ☾    ❀    ☀')
    case 'votive':
      if (!knows('wicks')) return toast('The shrine awaits three flames.')
      save({ energy: 130 }, 'votive')
      return toast('Returning light  ·  Divine energy 130')
    case 'prismNote':
      return read('Chaand ki kiran ko chaaron darpanon se modkar kamal tak pahunchao. Pehle upar, phir daayen.')
    case 'mirror':
      return knows('beam')
        ? toast('The way is lit.')
        : knows('trace')
          ? panel('mirror')
          : toast('Look for Lakshman’s mark above the waterfall entrance.')
    case 'plume':
      save({}, 'plume')
      return read('Aakhri swar se shuru karo. Answer the guardian in reverse, from the last sound to the first.')
    case 'gem':
      save({ arrows: Math.min(30, s.arrows + 3), energy: maxEnergy(s) }, 'gem')
      return toast('Moonstone found  ·  Energy restored and three light arrows')
    case 'guardian':
      if (knows('freed')) return read('Mayuraksha ne aaj pehli baar apne pankh samet liye.')
      if (knows('metKeeper')) return panel('guardian')
      return talk(
        [
          [
            'Mayuraksha',
            'Main Mayuraksha hoon. Jab mere saathi chale gaye, maine yahan waqt rok diya. Ab koi akela nahin hoga.',
          ],
          ['Ram', 'Kisi ko rok lena uska saath dena nahin hai. Apni yaad mujhe sunao.'],
          ['Mayuraksha', 'Toh meri pukaar ko ek pratidhwani ki tarah lauta do.'],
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
              [
                'Lakshman',
                'Bhaiya, is gufa ki maya ne mujhe yahan rok diya tha.',
                'भैया, इस गुफा की माया ने मुझे यहाँ रोक दिया था।',
              ],
              [
                'Ram',
                'Lakshman, ab hum saath milkar apni yatra aage badhayenge.',
                'लक्ष्मण, अब हम साथ मिलकर अपनी यात्रा आगे बढ़ाएंगे।',
              ],
              ['Lakshman', 'Purab ka raasta seedha ashram jaata hai. Sita bhabhi hamari raah dekh rahi hongi.'],
            ],
            () => reward('joined', 'Lakshman has joined your journey.'),
          )
    case 'sita':
      if (knows('joined') && !knows('home'))
        return talk(
          [
            ['Sita', 'Tum dono ki aahat ko main door se hi pehchaan gayi.'],
            ['Lakshman', 'Bhabhi, aaj dono ghantiyan phir ek saath bajengi.'],
          ],
          () => reward('home', 'Reunited  ·  The bells of the ashram'),
        )
      if (['riverLeaf', 'caveLeaf', 'ashLeaf'].every(knows) && !knows('supplied'))
        return talk([['Sita', 'Tumne har paudhe par kuch phool chhode. Ab panchhi bhi lautenge.']], () => {
          save({ herbs: 5 }, 'supplied')
          toast('Herb pouch expanded  ·  5 slots')
        })
      return talk(
        [
          [
            'Sita',
            knows('supplied')
              ? 'Dekho, panchhiyon ne phir se ghosla banaya hai.'
              : knows('herbQuest')
                ? 'Tokri mein mere banaye chitra hain.'
                : 'Main yahan surakshit hoon. Ashram ke liye teen phool chahiye. Meri tokri mein unke chitra hain. Doosre phool panchhiyon ke liye chhod dena.',
          ],
        ],
        () => save({}, 'herbQuest'),
      )
    case 'basket':
      if (!knows('herbQuest')) return toast('Ask Sita about her sketches.')
      save({}, 'basket')
      return read('Ghosla  ❀  Five petals    ·    Nadi  ☾  Crescent    ·    Gufa  ✦  Star')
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
        ? talk([['Anasuya', 'Kal subah hiran bhi yahan paani peene aayenge.']])
        : knows('counsel')
          ? panel('atri')
          : talk(
              [
                ['Atri', 'Ek hi dhaara hai. Iska jal kiska hai?'],
                [
                  'Anasuya',
                  'Atithi ke saath unka bhi dhyaan rakho jo bol nahin sakte. Neeche hirnon ka jhund hai.',
                ],
                ['Atri', 'Soch kar lautna. Milkar jal baantenge.'],
              ],
              () => save({}, 'counsel'),
            )
    case 'pair':
      if (knows('bond')) return toast('The bells sing together.')
      if (!knows('home')) return toast('Bring the brothers home to Sita.')
      return s.order === 'Interact'
        ? panel('bond')
        : talk([['Lakshman', 'Bhaiya, mujhe doosri ghanti par bulao. Choose Interact in companion orders.']])
    case 'memoryStone':
      return talk(
        [['Ram', 'Isi tarah ki shaakh ke neeche Vishwamitra ne hamein nadi ka geet sunaya tha.']],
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
          [
            'Vishwamitra',
            knows('tones')
              ? 'Ab tumne hawa ki taal sun li. Isi ke saath udaan bharna.'
              : 'Pehle nadi ki teen dhwaniyan suno. Baayen, daayen, phir beech mein.',
          ],
        ],
        () => {
          if (knows('tones')) reward('vayu', 'Vayu blessing  ·  Higher leaps')
        },
      )
  }
}
