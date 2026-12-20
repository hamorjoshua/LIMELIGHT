import {
  actors,
  acclaim,
  performance,
  houses,
  names,
  preview,
  rent,
  review,
  roles,
  scripts,
  verdict,
  isRep,
  specialNotices,
  type Bill,
  type Direction,
  type Edition,
  type State,
} from '../engine/index.ts'
import { btn, go, money, sign } from './session.ts'
import { poster, portrait, trio } from './art.ts'
import { plays, type Line } from './plays.ts'

export const face = (id: string) => `<i class="face" ${portrait(id)} aria-hidden="true"></i>`
export const stars = (n: number) =>
  `<span class="review" role="img" aria-label="${n} of 5 stars">${'★'.repeat(n)}<span>${'★'.repeat(5 - n)}</span></span>`

const illos = [
  'Ada holds up a string of pearls as Rose feels for her necklace.',
  'Pearls above an open jewellery box',
  'Four doors and a flying hat',
  'A steamer under a full moon',
  'Swallows around a bell at dawn',
  'A letter sealed with red wax',
  'A mask at the ball',
  'The audience applauds',
  'Rose draws a chair up to the table for Ada.',
  'Ada and Rose hold up identical watches.',
  'One pearl on the parquet',
  'A visiting card and a pocket watch',
  'A very wet terrier',
  'Hands reaching out of four doors',
  'Flowers embroidered on the lining of a coat',
  'A suitcase and a bowler hat over a splash',
  'A rider passes through the gates',
  'The keeper’s chain',
  'Hands fold a letter',
  'A key beside the burning letter',
  'Dancers silhouetted above a discarded mask',
  'A wedding ring on a white glove',
  'A ghost light on the empty stage',
  'The festival queue under a golden marquee',
]
function still(i: number) {
  const sheet = ['scenes', 'finales', 'festival'][Math.floor(i / 8)]
  return `<div class="still ${sheet}" role="img" aria-label="${illos[i]}" style="--sx:${(i % 2) * 100}%;--sy:${(Math.floor((i % 8) / 2) * 100) / 3}%"></div>`
}
// Each plate has a lead and a supporting ending. The first is specific to Ada and Rose.
function illustration(b: Bill, ending = false) {
  const plate = b.id === 0 && b.cast.startsWith('AR') ? 0 : b.id + 1
  return ending ? 8 + plate * 2 + Number(performance(b) === 'support') : plate
}
const scriptText = (b: Bill, text: string) =>
  text.replaceAll('~', names[b.cast[0]!]!).replaceAll('^', names[b.cast[1]!]!)
const lines = (b: Bill, exchanges: Line[]) =>
  exchanges
    .map(([i, words]) => {
      const who = b.cast[i]!
      return `<div class="speech">${face(who)}<div><small>${names[who]}</small>“${words}”</div></div>`
    })
    .join('')

function reward(b: Bill, d: Direction) {
  const role = scripts[b.id]!.lead
  if (d.reward === 'notice')
    return `<b>${specialNotices[role]}</b> +1 appeal next time ${names[b.cast[0]!]} leads in ${roles[role]}.`
  if (d.reward === 'ovation')
    return `<b>${b.sold ? 'Critics’ pick' : 'Personal notice'}</b> +${d.amount} to the season score tonight.`
  if (d.reward === 'encore')
    return `<b>${b.sold ? 'Encore' : 'Collection'}</b> +£${d.amount} tonight only.`
  return ''
}

function finalBeat(b: Bill) {
  const beat = plays[b.id]![performance(b)]
  const school = actors[b.cast[0]!]![3]
  const match = school === actors[b.cast[1]!]![3]
  return `${lines(b, beat.lines)}<p class="aside">${scriptText(b, beat.business)}</p>
    ${match ? `<div class="chemistry"><small>✦ Chemistry · ${school} school</small>${scriptText(b, beat.chemistry)}</div>` : ''}`
}

function response(b: Bill) {
  const lead = performance(b) === 'lead'
  const bow = !b.sold
    ? ''
    : !lead
      ? ' They call for ^ again. ~ steps aside and applauds with them.'
      : b.direction?.promoted
        ? ' ^ takes ~ by the hand. This time the bow belongs to ~.'
        : ''
  const crowd = [
    '',
    'The last line is lost under the sound of coats being gathered.',
    'A few hands clap in the stalls. Up in the circle, an empty seat folds shut.',
    'A full house stays for the bows. A programme flutters down from the gallery.',
    'The applause brings them back twice. A bouquet lands at the feet of ' +
      (lead ? '~' : '^') +
      '.',
    (lead ? 'One breath of silence.' : 'The gallery starts it.') +
      ` Then the whole ${houses[scripts[b.id]!.house]} rises as one.`,
  ]
  return scriptText(b, crowd[review(b)]! + bow)
}

function headline(b: Bill) {
  const player = names[b.cast[performance(b) === 'lead' ? 0 : 1]!]
  const house = houses[scripts[b.id]!.house]
  if (!b.sold) return `An uneven night at the ${house}`
  if (b.direction?.promoted && b.direction.cue === 'lead') return `A star is born at the ${house}`
  return review(b) >= 4 ? `${player} steals the show` : `${player} wins over the ${house}`
}

function criticism(b: Bill) {
  const beat = plays[b.id]![performance(b)]
  const quote = b.sold
    ? beat.review
    : review(b) === 1
      ? 'A brave choice. The stalls were still puzzling it out on the way to the cloakroom.'
      : 'There is a fine show hiding in this one. Tonight we caught only glimpses of it.'
  return scriptText(b, quote)
}

function credits(b: Bill) {
  return `<div class="credits">${[...b.cast].map((k, i) => `<div>${face(k)}<small>${['Lead', 'Support', 'Crew'][i]}</small>${names[k]}</div>`).join('')}</div>`
}

function reviewColumn(b: Bill) {
  const d = b.direction!
  return `<div class="clipping">
    <small>First night · ${houses[scripts[b.id]!.house]} · ${scripts[b.id]!.name}</small>
    <h2>${headline(b)}</h2>
    <div class="byline">${stars(review(b))} <b>${b.sold ? 'Sold out' : 'Seats available'}</b> · Appeal ${b.appeal} / ${scripts[b.id]!.target}</div>
    <blockquote>“${criticism(b)}”</blockquote>
    ${credits(b)}
    ${d.promoted ? `<p class="promotion">★ ${names[b.cast[0]!]} becomes a star. Future auditions count this card toward the two-star limit.</p>` : ''}
    ${d.reward !== 'none' ? `<p class="award">${reward(b, d)}</p>` : ''}
    ${b.redeemed === undefined ? '' : `<p class="award">“Remember ${names[b.cast[0]!]} in <em>${scripts[b.redeemed]!.name}</em>? So did the box office.” +1 appeal tonight.</p>`}
    </div>`
}

const festival = [
  [
    'The opening gala',
    'steps out to deliver a prison letter. A single glove stands in for the missing prisoner.',
  ],
  [
    'The midnight concert',
    'sings the second verse without the piano. The people in the upper circle supply the chords.',
  ],
  [
    'The last word',
    'plays all three theatre managers arguing over the same bouquet. At the final bow it goes to the stagehands.',
  ],
]
function dispatch(s: State, e: Edition, bills: Bill[]) {
  const guest = festival[e.week - 10]
  if (guest && e.guest)
    return `<section class="guest"><small>Festival · Night ${e.week - 9} · ${isRep(s) ? 'Double notices' : 'Special guest'}</small>
      <h3>${guest[0]}</h3>${bills.some((b) => b.start === e.week) ? '' : still(e.week === 12 ? 7 : 23)}<div class="solo">${face(e.guest)}<p><b>${names[e.guest]}</b> ${guest[1]}</p></div></section>`
  if (bills.length === 0)
    return `<small>Backstage</small><h2>A dark night</h2>${still(22)}<p class="reaction">Only the ghost light burns. The three houses still cost £5 to keep.</p>`
  const b = featured(e, bills)!
  return `<small>${houses[scripts[b.id]!.house]} · Week ${e.week - b.start + 1} of the run</small>
     <h2>${scripts[b.id]!.name}</h2>${still(illustration(b))}
     <p class="reaction">${anecdote(b, e.week)}</p>`
}

// Follow the same production from the stalls to the next morning’s paper.
function featured(e: Edition, bills: Bill[]) {
  return (
    bills.find((b) => b.start === e.week) ??
    bills.find((b) => b.start === e.week - 1) ??
    bills[(e.week - 1) % bills.length]
  )
}

function anecdote(b: Bill, week: number) {
  const age = week - b.start + 1
  const beat = plays[b.id]![performance(b)]
  const words = !b.sold
    ? 'There are empty rows, but ~ and ^ play to the last seat.'
    : age === 2
      ? beat.return
      : [
          'The autograph queue for ~ winds around the corner. ^ has lent out the last pencil.',
          'At the call of “Beginners!” a dozen people outside the stage door answer along with ~.',
          'A gallery regular knows every line. ^ leaves a gap for the next one.',
          'The stage door opens onto a pavement full of flowers for ~ and ^.',
        ][(b.id + age) % 4]!
  return scriptText(b, words)
}

function newspaper(s: State, e: Edition, archive = false) {
  const bills = e.productions.map((id) => s.history.find((b) => b.id === id)!)
  const premiere = bills.find((b) => b.start === e.week && b.direction)
  const title = premiere ? reviewColumn(premiere) : dispatch(s, e, bills)
  const box = houses
    .map((name, i) => {
      const b = bills.find((b) => scripts[b.id]!.house === i)
      if (!b) return `<div class="taking dark"><span>${name}</span>Dark</div>`
      const net = b.income - rent(e.week - b.start + 1)
      return `<div class="taking">${poster(b.id)}<span><small>${name}</small>${scripts[b.id]!.name}<br>${stars(review(b))}</span><b class="${net < 0 ? 'bad' : ''}">${sign(net)}</b></div>`
    })
    .join('')
  return `<div class="edition">
    <div class="mast">The London Evening Gazette</div>
    <div class="dateline"><small>Vol. I · No. ${e.week}</small><small>Arts &amp; Entertainments</small><small>One penny</small></div>
    <div class="columns">
      <div>${title}</div>
      <div class="books">
        ${premiere && e.guest ? dispatch(s, e, bills) : ''}
        <h3>At the box office</h3>${box}
        <p>${e.accounts}</p>
        <div class="takings"><span>Balance <b>${money(e.cash)}</b></span>${isRep(s) || e.week >= 10 ? `<span>Tonight <b>★ ${e.points}</b></span>` : ''}</div>
        ${archive ? '' : go('!dismiss', s.result ? 'See the season →' : 'Prepare next week →')}
      </div>
    </div>
  </div>`
}

// Five columns, three rows. The second player faces back across the stage.
function figure(id: string) {
  const actor = trio(id)
  if (actor)
    return `<i class="figure newcomer" style="background-image:var(--${actor.sheet}-stage);background-position:${actor.x}% 0"></i>`
  const cell = 'ARKBDEFIJVLMNOG'.indexOf(id)
  return `<i class="figure" style="background-position:${(cell % 5) * 25}% ${Math.floor(cell / 5) * 50}%"></i>`
}

function auditorium(b: Bill, closed: boolean) {
  const starsEarned = review(b)
  const cast = [names[b.cast[0]!], names[b.cast[1]!]]
  const action = `${cast.join(' and ')} on stage in ${scripts[b.id]!.name}`
  return `<div class="auditorium">
    <div class="apron" aria-hidden="true">
      <div class="scenery" style="background-position:${(b.id % 2) * 100}% ${Math.floor(b.id / 2) * 50}%">
        ${figure(b.cast[0]!)}${figure(b.cast[1]!)}
      </div>
      <div class="velvet"></div>
    </div>
    <div class="stalls waiting" aria-hidden="true" style="--row:${b.sold ? 100 : 20}%"></div>
    ${
      closed
        ? `<div class="stalls reception" aria-hidden="true" style="--row:${(starsEarned - 1) * 20}%"></div>
      <div class="critique">
        ${stars(starsEarned)}
        <blockquote>“${criticism(b)}”</blockquote>
        <cite>The London Evening Gazette</cite>
      </div>`
        : `<span class="stage-description">${action}</span>`
    }
  </div>`
}

function scene(b: Bill) {
  const play = plays[b.id]!
  return `<p class="aside">${play.setting}</p>
    ${lines(b, play.lines)}
    <p class="aside">${scriptText(b, play.pause)}</p>
    ${finalBeat(b)}`
}

function stagePage(s: State, b: Bill, e?: Edition, closed = false) {
  const p = scripts[b.id]!
  const opening = b.start === s.week
  const night = s.week >= 10 ? `Festival · Night ${s.week - 9}` : `Week ${s.week}`
  const reception = [
    '',
    'A cold house',
    'Polite applause',
    'A full house',
    'Two bows',
    'A standing ovation',
  ][review(b)]
  const guests = festival[s.week - 10]
  const guest =
    e?.guest && guests ? `<p class="aside"><b>${names[e.guest]}</b> ${guests[1]}</p>` : ''
  const copy = closed
    ? `<small class="kicker">Curtain call</small><h3>${reception}</h3>
       <p class="reaction">${response(b)}</p>${guest}
       ${credits(b)}`
    : opening
      ? scene(b)
      : `<small class="kicker">Back on stage</small>
       <h3>${names[b.cast[0]!]} &amp; ${names[b.cast[1]!]}</h3>
       <p class="reaction">${anecdote(b, s.week)}</p>`
  const controls = !closed
    ? go(opening ? 'curtain' : '!review', 'Lower the curtain ↓')
    : opening
      ? go('!paper', 'Read the Gazette →')
      : btn('!paper', 'Gazette', 'link') +
        go('!dismiss', s.result ? 'See the season →' : 'Prepare next week →')
  return `<div class="performance ${closed ? 'curtain-call' : 'playing'}">
    <div class="play-title"><small>${night} · ${houses[p.house]} Theatre${opening ? ' · Opening night' : ''}</small>
      <h2>${p.name}</h2></div>
    ${auditorium(b, closed)}
    <div class="programme">
      ${copy}
      <div class="actions">${controls}</div>
    </div>
  </div>`
}

export function page(s: State, view: string) {
  if (s.phase === 'direct' && !s.result) return stagePage(s, preview(s)!)
  const e = s.editions?.at(-1)
  if (!view || e?.week !== s.week) return ''
  if (view !== 'paper' && e.productions.length) {
    const b = featured(
      e,
      s.history.filter((bill) => e.productions.includes(bill.id)),
    )
    // 'scene' in an older save is an already settled opening night.
    if (b) return stagePage(s, b, e, view !== 'reprise')
  }
  return newspaper(s, e)
}

export function scrapbook(s: State, topic: string): [string, string] {
  const editions = s.editions ?? []
  const selected = editions.find((e) => topic === 'press' + e.week)
  if (selected) {
    const b = s.history.find((b) => b.start === selected.week)
    const replay = b?.direction
      ? `<div class="reprint"><h3>${scripts[b.id]!.name}</h3>${still(illustration(b))}<p class="aside">${plays[b.id]!.setting}</p>
      ${lines(b, plays[b.id]!.lines)}<p class="aside">${scriptText(b, plays[b.id]!.pause)}</p>${still(illustration(b, true))}${finalBeat(b)}<p>${response(b)}</p></div>`
      : ''
    return [
      'Week ' + selected.week,
      btn('?press', '‹ All clippings', 'link') + newspaper(s, selected, true) + replay,
    ]
  }
  return [
    'Scrapbook',
    editions.length
      ? editions
          .slice()
          .reverse()
          .map((e) => {
            const b = s.history.find((b) => b.start === e.week && b.direction)
            const title = b
              ? headline(b)
              : e.guest
                ? festival[e.week - 10]![0]
                : e.productions.length
                  ? 'From the stalls'
                  : 'A dark night'
            return btn(
              '?press' + e.week,
              `${b ? poster(b.id) : e.guest ? face(e.guest) : '<i>✦</i>'}<span><small>Week ${e.week} · ${money(e.cash)}</small>${title}</span>›`,
              'cutting',
            )
          })
          .join('')
      : '<p>The Gazette will appear here after your first night. Return to any issue to reread the scene and see what your company earned.</p>',
  ]
}

export function ending(s: State) {
  const total = acclaim(s)
  const summary = s.won ? `${still(7)}<h3>${verdict(total, s.mode)} · ★ ${total}</h3>` : ''
  return (
    summary +
    `<div class="playbill">${(s.history ?? [])
      .map(
        (b) =>
          `<div class="taking">${poster(b.id)}<span><small>Week ${b.start} · ${names[b.cast[0]!]} &amp; ${names[b.cast[1]!]}</small>${scripts[b.id]!.name}</span>${stars(review(b))}</div>`,
      )
      .join('')}</div>${btn('?press', 'Open scrapbook', 'link')}`
  )
}
