import { path, has } from './state'
import { available, objective, storyGoal } from './quests'
import { world, type Room } from './world'
const coordinates: Record<Room, [number, number, string]> = {
  ashram: [77, 139, 'Ashram'],
  grove: [220, 139, 'Dandakaranya'],
  temple: [285, 47, 'Sky temple'],
  sanctum: [436, 47, 'Vows'],
  archive: [591, 47, 'Archive'],
  falls: [340, 225, 'Waterfall'],
  shrine: [191, 296, 'Shrine'],
  prism: [518, 225, 'Cistern'],
  roost: [370, 321, 'Echoes'],
  memory: [81, 47, 'Memory'],
}
export function Chart() {
  const s = path((v) => v.s)
  const side = available(s).find((q) => q.id === s.tracked)
  const target = storyGoal(s)?.[1],
    optional = side && objective(side, s)?.[1]
  return (
    <svg className="chart" viewBox="0 0 680 375" aria-label="Discovered paths">
      <path fill="none" stroke="#86dfd4" opacity=".22" strokeWidth="5" d="M-5 185 Q160 130 280 213 T685 146" />
      {s.seen.map((r) =>
        world[r].sites.map((i) => {
          if (!i.to || !s.seen.includes(i.to) || (i.need && !has(s, i.need))) return null
          const [x, y] = coordinates[r],
            [tx, ty] = coordinates[i.to]
          return (
            <path
              key={i.id}
              d={
                r === 'roost' && i.to === 'ashram'
                  ? 'M370 321 Q8 443 77 139'
                  : 'M' + x + ' ' + y + 'L' + tx + ' ' + ty
              }
              stroke="#c59f60"
              strokeDasharray="4 4"
              fill="none"
              strokeWidth="2"
            />
          )
        }),
      )}

      {s.seen.map((r) => {
        const [x, y, name] = coordinates[r]
        return (
          <g
            key={r}
            transform={'translate(' + x + ',' + y + ')'}
            textAnchor="middle"
            fill={s.room === r ? '#ffcf72' : '#f3e6cf'}
          >
            <text y="7" fontSize="26">
              {s.room === r ? '◆' : '❖'}
            </text>
            <text y="30" paintOrder="stroke" stroke="#102424" strokeWidth="6" fontSize="18">
              {target === r ? '✧ ' : optional === r ? '❀ ' : ''}
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
