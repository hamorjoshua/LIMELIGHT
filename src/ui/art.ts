import { actors, houses, runAt, scripts, rent, names, type State } from '../engine/index.ts'
import { btn, sign } from './session.ts'

/** Sprite position on the company sheet. Hires without a portrait wear a mask and their initial. */
export function portrait(id: string) {
  let i = 'ARKBDEFIJVHPTW'.indexOf(id)
  const initial = i < 0 ? ` data-initial="${id}"` : ''
  if (i < 0) i = Number(actors[id]?.[1] || 0) > Number(actors[id]?.[0] || 0) ? 15 : 14
  return `style="--x:${((i % 4) * 100) / 3}%;--y:${(Math.floor(i / 4) * 100) / 3}%"${initial}`
}
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
export const poster = (i: number) =>
  `<i class="poster" aria-hidden="true" style="--px:${(i % 3) * 50}%;--py:${Math.floor(i / 3) * 100}%"></i>`
export function board(s: State) {
  const petals = s.won
    ? `<div class="petals" aria-hidden="true">${repeat(18, (i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i * 0.53) % 4}s;--s:${0.7 + ((i * 7) % 5) / 10};--r:${(i * 67) % 360}deg"></i>`)}</div>`
    : ''
  return `<div class="stage${s.won ? ' won' : ''}">${petals}<div class="bills">${houses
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
