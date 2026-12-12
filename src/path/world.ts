export type Room =
  'grove' | 'ashram' | 'temple' | 'sanctum' | 'falls' | 'prism' | 'roost' | 'shrine' | 'archive' | 'memory'
export type Art =
  | 'arch'
  | 'shrine'
  | 'diya'
  | 'cache'
  | 'sage'
  | 'sita'
  | 'herb'
  | 'peacock'
  | 'lakshman'
  | 'seal'
  | 'note'
  | 'lotus'
export type Site = {
  id: string
  title: string
  art: Art
  x: number
  y: number
  to?: Room
  need?: string
  mark?: string
}
type Shelf = [number, number, number]
export type Place = {
  name: string
  bg: 'valley' | 'ashram' | 'temple' | 'cave'
  width: number
  ledges: Shelf[]
  sites: Site[]
  tint: number
  description: string
}
const site = (id: string, title: string, art: Art, x: number, y = 254, mark?: string): Site => ({
  id,
  title,
  art,
  x,
  y,
  mark,
})
const door = (to: Room, title: string, x: number, y = 254, need?: string): Site => ({
  ...site('to-' + to, title, 'arch', x, y),
  to,
  need,
})
const lamp = (name: string, x: number, y: number, mark: string) => site('lamp' + mark, name, 'diya', x, y, mark)
export const world: Record<Room, Place> = {
  grove: {
    name: 'Dandakaranya',
    bg: 'valley',
    width: 1130,
    tint: 0xbaddca,
    description: 'Sita ashram mein surakshit hain. Lakshman ki aawaaz is nadi ke paas kho gayi thi.',
    ledges: [
      [218, 348, 196],
      [397, 515, 144],
      [686, 815, 193],
      [860, 974, 130],
    ],
    sites: [
      door('ashram', 'Protected ashram', 49),
      site('bark', 'A mark on the bark', 'note', 210),
      site('sage', 'Speak to Rishi Aruna', 'sage', 331),
      site('riverLeaf', 'Inspect the river flowers', 'herb', 458, 144),
      site('rest', 'Rest at the sacred tree', 'shrine', 555),
      door('falls', 'Waterfall cave', 725, 254, 'mudra'),
      door('temple', 'Old temple trail', 918, 130, 'guide'),
      site('memoryStone', 'Listen to the ancient tree', 'seal', 1050),
    ],
  },
  ashram: {
    name: 'The sheltered ashram',
    bg: 'ashram',
    width: 780,
    tint: 0xffedce,
    description: 'Vrikshon ke beech ek surakshit aangan. Yahan se van ki har dhwani sunai deti hai.',
    ledges: [
      [233, 352, 190],
      [392, 505, 135],
    ],
    sites: [
      door('grove', 'Forest trail', 55),
      site('sita', 'Speak to Sita', 'sita', 190),
      site('basket', 'Study the herb basket', 'cache', 320),
      site('ashLeaf', 'Inspect the nest flowers', 'herb', 445, 135),
      site('atri', 'Maharishi Atri', 'sage', 545),
      site('pair', 'The two bells', 'seal', 695),
    ],
  },
  temple: {
    name: 'Temple of the Turning Sky',
    bg: 'temple',
    width: 930,
    tint: 0xffdda3,
    description: 'Mandir ki deewaar par din ka poora chakra ukera gaya hai.',
    ledges: [
      [138, 253, 190],
      [287, 395, 134],
      [536, 650, 189],
      [702, 825, 128],
    ],
    sites: [
      door('grove', 'Banyan canopy', 48),
      site('mural', 'Read the sky mural', 'note', 153),
      lamp('Lamp of twilight', 222, 190, '☾'),
      site('leafA', 'Painted fragment', 'cache', 350, 134),
      site('dial', 'Turn the sky stones', 'seal', 387),
      door('sanctum', 'Central chamber', 502, 254, 'templeOpen'),
      lamp('Lamp of dawn', 605, 189, '☀'),
      lamp('Lamp of bloom', 756, 128, '❀'),
      site('leafB', 'Torn palm leaf', 'note', 851),
    ],
  },
  sanctum: {
    name: 'Chamber of vows',
    bg: 'temple',
    width: 576,
    tint: 0xcbb1ff,
    description: 'Patthar ke neeche jal ki dhwani hai. Ek mohar tumhara intezaar kar rahi hai.',
    ledges: [
      [150, 270, 194],
      [310, 427, 132],
    ],
    sites: [
      door('temple', 'Temple court', 47),
      site('mudra', 'Dharma Mudra', 'shrine', 270),
      site('book', 'Restore the manuscript', 'note', 374, 132),
      door('archive', 'The lotus archive', 516, 254, 'book'),
    ],
  },
  archive: {
    name: 'Lotus archive',
    bg: 'temple',
    width: 576,
    tint: 0x90e1cd,
    description: 'Har pankti ke peeche kisi yatri ki yaad hai.',
    ledges: [
      [130, 243, 185],
      [300, 420, 124],
    ],
    sites: [
      door('sanctum', 'Chamber of vows', 55),
      site('archiveGift', 'Read the last page', 'cache', 361, 124),
      door('prism', 'Passage behind the mural', 510, 254, 'mudra'),
    ],
  },
  falls: {
    name: 'The veil of water',
    bg: 'cave',
    width: 868,
    tint: 0xc7eaff,
    description: 'Jharne ke peeche ki deewaar par Lakshman ke haath ka nishaan hai.',
    ledges: [
      [125, 241, 193],
      [264, 388, 133],
      [490, 596, 194],
      [638, 758, 139],
    ],
    sites: [
      door('grove', 'Back to the river', 56),
      site('potion', 'Cave herb', 'herb', 192, 193),
      site('trace', 'Read the water inscription', 'note', 330, 133),
      site('echo', 'The silent waterfall', 'lotus', 423),
      door('shrine', 'Behind the waterfall', 551, 194, 'hidden'),
      site('caveLeaf', 'Inspect the echo flowers', 'herb', 700, 139),
      door('prism', 'Follow the feather', 809),
    ],
  },
  shrine: {
    name: 'The forgotten shrine',
    bg: 'cave',
    width: 690,
    tint: 0xc68dce,
    description: 'Bujhe hue deep mein bhi kisi ki prarthana baaki hai.',
    ledges: [
      [142, 254, 194],
      [298, 418, 133],
      [473, 590, 190],
    ],
    sites: [
      door('falls', 'Waterfall', 48),
      site('shrineWall', 'Read the reverse carving', 'note', 142),
      site('wick0', 'West flame', 'diya', 209, 194, '☀'),
      site('wick1', 'High flame', 'diya', 356, 133, '☾'),
      site('wick2', 'East flame', 'diya', 540, 190, '❀'),
      site('votive', 'Offer the three lights', 'shrine', 619),
    ],
  },
  prism: {
    name: 'The mirror cistern',
    bg: 'cave',
    width: 775,
    tint: 0x96dcd9,
    description: 'Ek hi kiran hai, par har darpan mein uske anek roop hain.',
    ledges: [
      [110, 242, 194],
      [268, 392, 133],
      [450, 567, 180],
    ],
    sites: [
      door('falls', 'Veil of water', 44),
      site('prismNote', 'Faded diagram', 'note', 174),
      site('mirror', 'Direct the moonbeam', 'seal', 325, 133),
      site('gem', 'A glint under the ledge', 'cache', 487),
      door('archive', 'Lotus archive', 528, 180, 'book'),
      door('roost', 'Hall of echoes', 705, 254, 'beam'),
    ],
  },
  roost: {
    name: 'Hall of echoes',
    bg: 'cave',
    width: 729,
    tint: 0xb197e8,
    description: 'Mayuraksha, is kahani ka kalpit rakshak, bhatke hue logon ko apni yaadon mein rok leta hai.',
    ledges: [
      [152, 270, 193],
      [340, 461, 149],
    ],
    sites: [
      door('prism', 'Mirror cistern', 52),
      site('plume', 'Listen to the feathers', 'note', 221, 193),
      site('guardian', 'Mayuraksha', 'peacock', 370),
      site('brother', 'Reach Lakshman', 'lakshman', 556),
      door('ashram', 'Hidden path to Sita', 681, 254, 'joined'),
    ],
  },
  memory: {
    name: 'Memory of the river',
    bg: 'valley',
    width: 745,
    tint: 0xffca87,
    description: 'Vishwamitra ke saath guzare din. Is kalpit smriti mein dono bhai nadi ka geet sunte hain.',
    ledges: [
      [113, 238, 190],
      [280, 405, 127],
      [458, 575, 187],
    ],
    sites: [
      door('grove', 'Return to the present', 47),
      site('toneLow', 'First memory', 'diya', 176, 190, '१'),
      site('toneMid', 'Second memory', 'diya', 513, 187, '२'),
      site('toneHigh', 'Last memory', 'diya', 340, 127, '३'),
      site('teacher', 'Vishwamitra', 'sage', 655),
    ],
  },
}
export const roomIds = Object.keys(world) as Room[]
export const nearest = (room: Room, x: number, feet: number, enabled: (site: Site) => boolean) =>
  world[room].sites
    .filter((s) => enabled(s) && Math.abs(s.y - feet) < 24 && Math.abs(s.x - x) < 33)
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]
