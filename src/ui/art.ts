import { houses, runAt, scripts, rent, names, type State } from '../engine/index.ts'
import { btn, sign } from './session.ts'

const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('')
const bulb = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="1.55" fill="#fff5bd"/><circle cx="${x}" cy="${y}" r="3" fill="#ffde87" opacity=".18"/>`
function arch(x: number, i: number, active: boolean) {
  const velvets = ['#a22a3c', '#8a2f42', '#792338']
  return `<g transform="translate(${x} 0)">
 <path fill="#260f21" stroke="#dda352" stroke-width="2" d="M-58 221V68Q-58 38 0 27Q58 38 58 68V221Z"/>
 <path fill="url(#drape)" d="M-49 218V78Q0 46 49 78V218Z"/>
 ${
   active
     ? `<path d="M-47 82H47V218H-47Z" fill="url(#lit)"/>
 <path fill="#ffecc1" opacity=".14" d="M-28 69L35 208H-53ZM28 69L-35 208H53Z"/>`
     : repeat(
         17,
         (j) =>
           `<rect x="${-48 + j * 5.7}" y="80" width="1.8" height="132" fill="#1a0e24" opacity=".35"/>`,
       )
 }
 ${[-1, 1]
   .map(
     (f) => `<g transform="scale(${f} 1)">
 <path d="M51 60H0Q9 109 43 156L29 212H53Z" fill="${velvets[i]}"/>
 ${repeat(6, (j) => `<path d="M${j * 8} 68Q${6 + j * 6} 110 43 156L${31 + j * 4} 213" fill="none" stroke="${j % 2 ? '#5f182e' : '#d04c51'}" stroke-width="3"/>`)}
 <path d="M38 153L50 149M39 157L50 153" stroke="#f3be68" stroke-width="2"/>
 <rect x="49" y="78" width="9" height="135" fill="url(#trim)"/>
 <path fill="#b47e44" d="M45 76H62L58 89H49ZM45 214L49 201H58L62 214Z"/>
 <path stroke="#4f2b27" fill="none" d="M46 80H60M48 84H59M46 210H60M48 205H59"/>
 </g>`,
   )
   .join('')}
 <path d="M-55 69Q-26 23 0 48Q26 23 55 69L49 91Q29 107 0 83Q-29 107 -49 91Z" stroke="#edbe6f" fill="#8a2832"/>
 <rect x="-54" y="48" width="108" height="31" rx="5" fill="url(#trim)" stroke="#ffe09a"/>
 <rect x="-51" y="51" width="102" height="25" rx="4" fill="#391e2e"/>
 <path d="M-20 39L-7 37L0 25L7 37L20 39L0 45Z" fill="#f8ca7b"/>
 <path fill="#311723" stroke="#ad754c" d="M-55 214H55L64 227H-64Z"/>
 ${repeat(10, (j) => bulb(-49 + j * 11, 219))}
 </g>`
}
export function board(s: State) {
  return `<div class="stage"><svg role="img" aria-label="Three theatre stages" viewBox="0 0 390 254">
 <defs>
 <linearGradient id="trim"><stop stop-color="#865029"/><stop offset=".35" stop-color="#ffdf8d"/><stop offset=".72" stop-color="#c08a4b"/><stop offset="1" stop-color="#835132"/></linearGradient>
 <linearGradient id="drape" x2="0" y2="1"><stop stop-color="#84223b"/><stop offset=".35" stop-color="#58192e"/><stop offset="1" stop-color="#30132a"/></linearGradient>
 <radialGradient id="lit"><stop stop-color="#964832"/><stop offset="1" stop-color="#411725"/></radialGradient></defs>
 <path fill="#291729" d="M0 0H390V254H0Z"/>
 ${repeat(65, (i) => `<path d="M${6 * i} 0v210" stroke="#673347" opacity=".38" stroke-width="2"/>`)}
 ${repeat(3, (i) => `<path d="M${i * 130 - 7} 0q72 64 144 0" fill="#6e2039" stroke="#d39550" stroke-width="1.5"/>`)}
 ${repeat(3, (i) => arch(66 + 129 * i, i, !!runAt(s, i)))}
 ${repeat(2, (j) => repeat(19, (i) => `<rect x="${i * 23 - 14 - j * 11}" y="${228 + j * 13}" width="21" height="24" rx="8" fill="${j ? '#421633' : '#66213b'}" stroke="#aa5451"/>`))}
 </svg>
 <div class="bills">${houses
   .map((h, i) => {
     const b = runAt(s, i),
       closing = b && s.close.includes(String(b.id))
     const content = `<span class="theatre">${h}</span><span class="bill">${b ? `<em>${closing ? 'Closing' : b.sold ? 'Sold out' : 'Playing'}</em><b>${scripts[b.id]!.name}</b><span class="run-age">Appeal ${b.appeal} · Wk ${s.week - b.start + 1}</span><span class="net">${s.week === 12 ? 'Final' : 'Next'} ${sign(b.income - rent(s.week - b.start + (s.week === 12 ? 1 : 2)))}</span>` : '<span class="star">✦</span><em>Dark</em>'}</span>`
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
            ? `<h3>${p.name}</h3><p>${s.used.includes(j) ? 'Already produced' : 'Sellout at ' + p.target} · ${names[p.crew]}</p>`
            : '',
        )
        .join(''),
  ]
}
