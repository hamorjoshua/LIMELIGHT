import { houses, runAt, scripts, rent, names, type State } from '../engine/index.ts'
import { btn, sign } from './session.ts'

// Portraits and stage figures use the same left-to-right order on each sheet.
const trios = [
  ['CUY', 'newcomers'],
  ['phz', 'players-a'],
  ['lgb', 'players-b'],
] as const
export function trio(id: string) {
  for (const [actors, sheet] of trios) {
    const column = actors.indexOf(id)
    if (column >= 0) return { sheet, x: column * 50 }
  }
}

export function portrait(id: string) {
  const cell = trio(id)
  if (cell)
    return `style="--portraits:var(--${cell.sheet});--cols:300%;--rows:100%;--x:${cell.x}%;--y:0%"`
  const hire = 'LMNOGSQ'.indexOf(id)
  const i = hire >= 0 ? hire : 'ARKBDEFIJVHPTW'.indexOf(id)
  const rows = hire >= 0 ? 3 : 4
  return `style="--x:${((i % 4) * 100) / 3}%;--y:${(Math.floor(i / 4) * 100) / (rows - 1)}%;${hire >= 0 ? '--portraits:var(--agency);--rows:300%' : ''}"`
}
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
export const poster = (i: number) =>
  `<i class="poster" aria-hidden="true" style="--px:${(i % 3) * 50}%;--py:${Math.floor(i / 3) * 100}%"></i>`
export function board(s: State) {
  return `<div class="stage${s.phase === 'cast' || s.phase === 'prepare' ? ' offstage' : ''}"><div class="bills">${houses
    .map((h, i) => {
      const b = runAt(s, i),
        closing = b && s.close.includes(String(b.id))
      const content = `<span class="theatre">${h}</span><span class="bill">${b ? `<em>${closing ? 'Closing' : b.sold ? 'Sold out' : 'Playing'}</em><b>${scripts[b.id]!.name}</b><span class="run-age">${b.appeal} pts · Wk ${s.week - b.start + 1}</span><span class="net">${s.week === 12 ? 'Final' : 'Next'} ${sign(b.income - rent(s.week - b.start + (s.week === 12 ? 1 : 2)))}</span>` : s.phase === 'cast' && scripts[s.script]?.house === i ? `${poster(s.script)}<em>Audition</em>` : '<span class="star">✦</span><em>Dark</em>'}</span>`
      return btn(
        b && s.phase === 'close' ? 'close:' + b.id : '?house' + i,
        content,
        'house' + (closing ? ' closing' : ''),
        false,
        `aria-label="${h} · ${b ? scripts[b.id]!.name : 'dark'}"`,
      )
    })
    .join('')}</div></div>
 <div class="weeks">${repeat(12, (i) => `<span class="${i + 1 === s.week ? 'now' : i + 1 < s.week ? 'past' : ''} ${i > 8 ? 'fest' : ''}">${i + 1}</span>`)}</div>`
}
export function details(s: State, i: number): [string, string] {
  const b = runAt(s, i)
  return [
    houses[i]!,
    (b
      ? `<p>${scripts[b.id]!.name} · ${[...b.cast].map((k) => names[k]).join(', ')}. Appeal ${b.appeal}. Next week's net ${sign(b.income - rent(s.week - b.start + 2))}.</p>`
      : '') +
      scripts
        .map((p, j) =>
          p.house === i
            ? `<div class="production">${poster(j)}<div><h3>${p.name}</h3><p>${s.used.includes(j) ? 'Already produced' : 'Sellout at ' + p.target} · ${names[p.crew]}</p></div></div>`
            : '',
        )
        .join(''),
  ]
}
