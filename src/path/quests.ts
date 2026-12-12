import { has, type Journey } from './state'
import type { Room } from './world'
export type Objective = [flag: string, room: Room, label: string, hint: string]
type Quest = {
  id: string
  title: string
  category: string
  giver: string
  description: string
  requires: string[]
  steps: Objective[]
  reward: string
}
export const quests: Quest[] = [
  {
    id: 'lost',
    title: 'The Lost Companion',
    category: 'Main Story',
    giver: 'Shri Ram',
    description:
      'Lakshman disappeared in an illusion. Sita waits safely at the ashram. Follow the traces he left in the forest.',
    requires: [],
    reward: 'Lakshman returns and reveals a shortcut home.',
    steps: [
      ['guide', 'grove', 'Find the forest sage', 'Follow the marks on the banyan, east of the deer.'],
      [
        'visitedTemple',
        'grove',
        'Find the temple above the river',
        'Climb the shelves above the cave arch to the east.',
      ],
      [
        'dial',
        'temple',
        'Read the mural and align the sky stones',
        'The three central stones turn together in pairs.',
      ],
      ['templeOpen', 'temple', 'Restore the three lamps', 'Follow the mural from first light to twilight.'],
      [
        'mudra',
        'sanctum',
        'Enter the central chamber and claim the Dharma Mudra',
        'Return to the arch under the three lamps.',
      ],
      [
        'trace',
        'falls',
        'Find Lakshman’s mark in the waterfall cave',
        'Return to the forest floor. Climb the two western steps inside the cave.',
      ],
      ['beam', 'prism', 'Guide moonlight through the cistern', 'Beyond the waterfall, climb to the upper mirror.'],
      [
        'freed',
        'roost',
        'Break the guardian’s illusion',
        'A feather on the western ledge reveals how to answer the call.',
      ],
      ['joined', 'roost', 'Reach Lakshman', 'Cross the clearing and speak to your brother.'],
    ],
  },
  {
    id: 'home',
    title: 'A lamp in the window',
    category: 'Companion Quest',
    giver: 'Lakshman',
    description: 'Tell Sita what happened. Reunite the two bells at the hermitage.',
    requires: ['joined'],
    reward: 'The brothers can rest with Sita. Shared restoration.',
    steps: [
      ['home', 'ashram', 'Reunite with Sita', 'Take the east arch from the hall.'],
      [
        'bond',
        'ashram',
        'Ring the two bells together',
        'Stand at the eastern bells. Use C to ask Lakshman to interact.',
      ],
    ],
  },
  {
    id: 'shrine',
    title: 'The Forgotten Shrine',
    category: 'Sacred Mystery',
    giver: 'Rishi Aruna',
    description: 'The waterfall conceals a sanctuary where light travels backwards.',
    requires: ['shrineQuest'],
    reward: '+30 energy capacity and the lore of the returning light.',
    steps: [
      ['hidden', 'falls', 'Unveil the waterfall', 'Use Divine Sight near the waterfall after finding the Mudra.'],
      ['shrineWall', 'shrine', 'Read the carving', 'Read the wall below the west lamp.'],
      ['wicks', 'shrine', 'Kindle the reflected sky', 'Reverse the order of the temple mural.'],
      ['votive', 'shrine', 'Offer the three flames', 'The altar is below the eastern flame.'],
    ],
  },
  {
    id: 'plants',
    title: 'The Sacred Herbs',
    category: 'Side Quest',
    giver: 'Sita',
    description: 'Identify the plants in Sita’s sketches. Leave the flowers needed by the forest animals.',
    requires: ['herbQuest'],
    reward: 'Five herb slots and a replenished pouch.',
    steps: [
      ['basket', 'ashram', 'Examine Sita’s basket', 'Look east of Sita.'],
      ['ashLeaf', 'ashram', 'Identify the nest flower', 'Climb above the basket.'],
      ['riverLeaf', 'grove', 'Identify the river flower', 'Above the sage, follow the two mossy ledges.'],
      ['caveLeaf', 'falls', 'Identify the echo flower', 'Above the falling water, on the eastern ledge.'],
      ['supplied', 'ashram', 'Return the three samples to Sita', 'Speak to her in the courtyard.'],
    ],
  },
  {
    id: 'text',
    title: 'The Lost Manuscript',
    category: 'Exploration',
    giver: 'The temple scribes',
    description: 'Broken pages describe the quiet work of a keeper.',
    requires: ['pages'],
    reward: 'Archive passage, hidden inscription and a refill.',
    steps: [
      ['leafA', 'temple', 'Read the painted fragment', 'Search the high western shelf.'],
      ['leafB', 'temple', 'Read the torn palm leaf', 'Look on the eastern floor.'],
      ['book', 'sanctum', 'Reassemble the pages', 'Follow the two fragments above the Mudra.'],
      ['archiveGift', 'archive', 'Find the last page', 'Look above the hidden chamber.'],
    ],
  },
  {
    id: 'atri',
    title: 'The Wisdom of Atri',
    category: 'Mythology Discovery',
    giver: 'Atri and Anasuya',
    description: 'Consider how to share the water of a single spring.',
    requires: ['counsel'],
    reward: 'Sacred Restoration at any resting place.',
    steps: [
      [
        'atri',
        'ashram',
        'Divide the water fairly',
        'Speak with Atri again. Leave enough for the deer downstream.',
      ],
    ],
  },
  {
    id: 'echo',
    title: 'The Echoes of Vishwamitra',
    category: 'Sacred Mystery',
    giver: 'An ancient tree',
    description: 'Relive a memory of learning to listen before acting.',
    requires: ['remember'],
    reward: 'Vayu blessing for greater jumping height.',
    steps: [
      ['tones', 'memory', 'Follow the three tones', 'Climb left, right, then centre.'],
      ['vayu', 'memory', 'Meet the teacher', 'Find Vishwamitra beneath the last branch.'],
    ],
  },
]
export const available = (s: Journey) => quests.filter((q) => q.requires.every((f) => has(s, f)))
export const objective = (q: Quest, s: Journey) => q.steps.find(([flag]) => !has(s, flag))
export const storyGoal = (s: Journey) =>
  objective(quests[0], s) ?? (has(s, 'joined') ? objective(quests[1], s) : undefined)
export const lore = [
  [
    'reflection',
    'The feather',
    'In this imagined conversation, Lakshman leaves a single feather behind for the keeper.',
  ],
  ['guide', 'Rishi Aruna', 'An original forest guide. His story about the lost companion is a game invention.'],
  ['mudra', 'Dharma Mudra', 'A fictional sign of trust. Its light reveals what water hides.'],
  [
    'freed',
    'Mayuraksha',
    'A fictional keeper who trapped travellers to protect them from loss. Listening ended the illusion.',
  ],
  [
    'joined',
    'Lakshman',
    'Ram’s brother chose to share the years of exile. The cave rescue is an original episode.',
  ],
  [
    'home',
    'Sita',
    'Sita accompanied Ram into exile. Her protected hermitage and the flower puzzle are creative adaptations.',
  ],
  [
    'votive',
    'Returning light',
    'The hidden sanctuary reflects the day in reverse. Its extra energy is a game reward.',
  ],
  [
    'atri',
    'Atri and Anasuya',
    'The sage and his wife are remembered for their hospitality in the forest. The water puzzle is fictional.',
  ],
  [
    'vayu',
    'Vishwamitra',
    'The sage guided the young brothers on an earlier journey. The playable river memory is imagined.',
  ],
  [
    'archiveGift',
    'A keeper’s hand',
    'The fictional fragment records the names of travellers who lit the way for strangers.',
  ],
]
