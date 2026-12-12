import type Phaser from 'phaser'
import { rakshasas, type EnemyKind } from '../config/rakshasas'
import { makePixelAtlas, type Crop, type PixelPose } from './pixelAtlas'

type SourcePose = { crop: Crop; pivot: number; mask?: PixelPose['mask'] }
const roster: Record<EnemyKind, readonly [SourcePose, SourcePose]> = {
  forest: [
    { crop: [114, 6, 298, 485], pivot: 275 },
    { crop: [5, 40, 587, 398], pivot: 261, mask: [[0, 0], [592, 0], [592, 193], [518, 193], [518, 451], [0, 451]] },
  ],
  armoured: [
    { crop: [576, 3, 386, 487], pivot: 756 },
    { crop: [527, 52, 454, 386], pivot: 754, mask: [[593, 0], [985, 0], [985, 451], [520, 451], [520, 196], [593, 196]] },
  ],
  maya: [
    { crop: [1063, 3, 402, 489], pivot: 1270 },
    { crop: [1008, 17, 519, 427], pivot: 1311 },
  ],
  flying: [
    { crop: [20, 503, 428, 506], pivot: 258 },
    { crop: [15, 482, 478, 515], pivot: 281 },
  ],
  guardian: [
    { crop: [578, 490, 386, 530], pivot: 756 },
    { crop: [533, 473, 459, 528], pivot: 771 },
  ],
  elite: [
    { crop: [1096, 503, 313, 520], pivot: 1261 },
    { crop: [1024, 493, 494, 514], pivot: 1346 },
  ],
}

export function installRakshasaArt(scene: Phaser.Scene) {
  for (const kind of Object.keys(roster) as EnemyKind[]) {
    const [idle, attack] = roster[kind]
    const scale = rakshasas[kind].height / idle.crop[3]
    const pose = (name: string, source: SourcePose, action = false, change: Partial<PixelPose> = {}): PixelPose => ({
      name, ...source, source: action ? 'rakshasa-actions' : 'rakshasa-roster',
      scale: action && kind === 'guardian' ? scale * 1.03 : scale,
      opacityCutoff: 132, ...change,
    })
    const density=kind==='forest'||kind==='armoured'?3:1
    makePixelAtlas(scene, 'rakshasa-' + kind, 112*density, 87*density, [
      pose('idle', idle),
      pose('breath', idle, false, { heightScale: 0.975 }),
      pose('move0', idle, false, { widthScale: 1.045, heightScale: 0.97,
        stride: kind === 'flying' ? 0 : 3 }),
      pose('move1', kind === 'flying' ? attack : idle, kind === 'flying', { widthScale: 0.97, lift: 2,
        stride: kind === 'flying' ? 0 : -3 }),
      pose('windup', attack, true),
      pose('strike', attack, true, { widthScale: 1.05, heightScale: 0.97 }),
      pose('recover', idle, false, { widthScale: 1.04, heightScale: 0.89 }),
      pose('defeat', idle, false, { widthScale: 1.02, heightScale: 0.80 }),
    ].map(p=>({...p,scale:p.scale*density,opacityCutoff:density===1?p.opacityCutoff:0})))
  }
}
