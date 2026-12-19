import {
  actors,
  acclaim,
  balance,
  guestRole,
  houses,
  names,
  notices,
  preview,
  rent,
  review,
  roles,
  runAt,
  scripts,
  verdict,
  isRep,
  REP,
  type Bill,
  type State,
} from '../engine/index.ts'
import { money } from './session.ts'
import { poster, portrait } from './art.ts'

/** A portrait from the company sheet. */
export const face = (id: string) => `<i class="face" ${portrait(id)} aria-hidden="true"></i>`
export const stars = (n: number, of = 5) =>
  `<span class="review" role="img" aria-label="${n} of ${of} stars">${'★'.repeat(n)}<span>${'★'.repeat(of - n)}</span></span>`

/** Every element of a scene carries the second at which it enters. */
function clock() {
  let t = 0.15
  const at = (dt = 0) => {
    const now = t
    t += dt
    return `style="--at:${now.toFixed(2)}s"`
  }
  return {
    at,
    wait: (dt: number) => (t += dt),
    get now() {
      return t
    },
  }
}
type Clock = ReturnType<typeof clock>

function opening(c: Clock, s: State, bill: Bill) {
  const p = scripts[bill.id]!
  const [lead, support, crew] = [...bill.cast] as [string, string, string]
  const a = actors[lead]!,
    b = actors[support]!
  const famous = [...bill.cast].filter((k) => s.stars.includes(k))
  const parts: [string, number][] = [
    [`${names[lead]} · ${roles[p.lead]} lead`, Number(a[p.lead])],
    [`${names[support]} · ${roles[p.support]} support`, Number(b[p.support])],
  ]
  if (a[3] === b[3]) parts.push([`Both trained ${a[3]} school`, 1])
  if (famous.length)
    parts.push([famous.map((k) => '★ ' + names[k]).join(', ') + ' on the bill', famous.length])
  const cells = Math.max(p.target, bill.appeal)
  let out = `<header class="cue" ${c.at(0.35)}><small>${houses[p.house]} · Opening night · Week ${bill.start}</small><h2 id="show-title">${p.name}</h2></header>
  <div class="cast">${poster(bill.id)}${[lead, support, crew].map((k, i) => `<figure class="cue" ${c.at(0.18)}>${face(k)}<figcaption>${names[k]}<small>${['Lead', 'Support', 'Crew'][i]}</small></figcaption></figure>`).join('')}</div>`
  c.wait(0.2)
  let lit = 0
  const pips: string[] = []
  const lines = parts
    .map(([label, n]) => {
      const line = `<li class="cue" ${c.at(0)}><span>${label}</span><b>+${n}</b></li>`
      for (let j = 0; j < n; j++, lit++)
        pips.push(`<i class="pip on${lit >= p.target ? ' encore' : ''}" ${c.at(0.09)}></i>`)
      c.wait(0.32)
      return line
    })
    .join('')
  for (; lit < cells; lit++) pips.push('<i class="pip"></i>')
  const mark = `<b class="mark" style="--target:${p.target};--cells:${cells}">Sellout ${p.target}</b>`
  out += `<ul class="tally">${lines}</ul><div class="meter" role="img" aria-label="Appeal ${bill.appeal} of ${p.target}">${pips.join('')}${mark}</div>`
  const score = review(bill)
  out += `<div class="verdict"><strong class="stamp ${bill.sold ? '' : 'flat'}" ${c.at(0.5)}>${bill.sold ? 'Sold out' : 'Half house'}</strong>
  <p class="cue" ${c.at(0.3)}>${stars(score)}<span>${notices[score]}</span></p></div>`
  const buzz = isRep(s) ? REP.buzz * Math.max(0, score - 3) : 0
  if (buzz)
    out += `<p class="cue buzz" ${c.at(0.3)}>Word of mouth · +${money(buzz)} a week while it runs</p>`
  if (bill.sold && !s.stars.includes(lead))
    out += `<p class="promote cue" ${c.at(0.5)}>${face(lead)}<span><b>★ ${names[lead]} is a star</b> Billed as a star from their next production. Now counts toward the two-star audition limit.</span></p>`
  return out
}

const SEATS = 10
function night(c: Clock, s: State, after: State, title: boolean) {
  const festival = s.week >= 10
  const n = s.week - 9
  const failed = festival && !!after.result && !after.won && !after.nights?.[n - 1]
  const lit = houses.filter((_, i) => runAt(after, i)).length
  const name = failed
    ? 'The festival falters'
    : festival
      ? ['Opening gala', 'Second night', 'Closing night'][n - 1]
      : lit
        ? 'Curtain up'
        : 'A dark night'
  let out = `<header class="cue" ${c.at(0.4)}><small>${festival ? `Festival · Night ${n} of 3` : `Week ${s.week} · Tonight`}</small><h2 ${title ? 'id="show-title"' : ''}>${name}</h2></header><div class="houses">`
  out += houses
    .map((h, i) => {
      const b = runAt(after, i)
      if (!b)
        return `<div class="house-night dark cue" ${c.at(0.3)}><span class="empty">✦</span><small>${h}</small><b>Dark</b><em>No show</em></div>`
      const age = s.week - b.start + 1
      const net = b.income - rent(age)
      const filled = b.sold
        ? SEATS
        : Math.max(1, Math.round((SEATS * b.appeal) / scripts[b.id]!.target))
      const curtain = c.at(0.25)
      const seats = Array.from(
        { length: SEATS },
        (_, j) => `<i class="${j < filled ? 'on' : ''}" ${j < filled ? c.at(0.05) : ''}></i>`,
      ).join('')
      const cheer = !b.sold ? 'Thin house' : review(b) >= 4 ? 'Standing ovation' : 'Full house'
      return `<div class="house-night playing cue" ${curtain}><span class="curtain-drop" ${curtain}></span>${poster(b.id)}<small>${h} · ${age === 1 ? 'Premiere' : 'Week ' + age}</small><b>${scripts[b.id]!.name}</b><span class="seats" role="img" aria-label="${filled} of ${SEATS} rows filled">${seats}</span><em class="cue" ${c.at(0.15)}>${cheer}</em>${stars(review(b))}<span class="take cue ${net < 0 ? 'bad' : ''}" ${c.at(0.2)}>${net < 0 ? '' : '+'}${money(net)}${net < 0 ? ' · fees exceed takings' : ''}</span></div>`
    })
    .join('')
  out += '</div>'
  if (failed) return out + `<p class="cue lament" ${c.at(0.4)}>${after.result}</p>`
  const tonight = isRep(s)
    ? after.weekly.at(-1)
    : festival
      ? after.nights!.at(-1)!.reduce((x, y) => x + y, 0)
      : undefined
  const tally =
    tonight === undefined
      ? ''
      : `<p class="tonight cue" ${c.at(0.4)}><span>Notices tonight${isRep(s) && festival ? ` · festival ×${REP.festival}` : ''}</span><b>★ ${tonight}</b><span>Season</span><b>★ ${acclaim(after)}</b></p>`
  if (!festival) return out + tally
  out += `<p class="promote cue" ${c.at(0.5)}>${face(s.guest)}<span><b>Special guest · ${names[s.guest]}</b> ${roles[guestRole(s)]} ${actors[s.guest]![guestRole(s)]} · leaves the company with a bow</span></p>`
  return out + tally
}

function office(c: Clock, s: State, bill: Bill | null, after: State) {
  const { gross, cost } = balance(s, bill)
  const rows: [string, number][] = [
    ['Receipts', gross],
    ['Extensions', -cost],
    ['Company overhead', -5],
  ]
  if (bill) rows.push(['Opening costs', -2])
  const end = s.cash + balance(s, bill).net
  return `<div class="office cue" ${c.at(0.25)}><small>Box office</small>${rows.map(([k, v]) => `<p class="cue" ${c.at(0.12)}><span>${k}</span><b>${v > 0 ? '+' : ''}${money(v)}</b></p>`).join('')}<p class="total cue ${end < 0 ? 'bad' : ''}" ${c.at(0.3)}><span>Balance</span><b>${money(end)}</b></p></div>${after.result && !after.won && end < 0 ? `<p class="cue lament" ${c.at(0.3)}>${after.result}</p>` : ''}`
}

/** The season's productions in order, with their critics' stars. */
export function playbill(s: State) {
  const bills = s.history ?? []
  if (!bills.length) return ''
  return `<ol class="playbill">${bills
    .map(
      (b) =>
        `<li>${poster(b.id)}<span><b>${scripts[b.id]!.name}</b><small>Week ${b.start} · ${houses[scripts[b.id]!.house]} · ${[
          ...b.cast,
        ]
          .slice(0, 2)
          .map((k) => names[k])
          .join(' & ')}</small></span>${stars(review(b))}</li>`,
    )
    .join('')}</ol>`
}

export function ending(s: State) {
  if (!s.won) return playbill(s)
  const total = acclaim(s)
  return `<p class="tonight"><span>${verdict(total, s.mode)}</span><b>★ ${total}</b><span>Purse</span><b>${money(s.cash)}</b></p>${playbill(s)}`
}

export function reveal(s: State, after: State, action: string) {
  if (action !== 'settle') return ''
  const bill = preview(s)
  const festival = s.week >= 10
  const c = clock()
  let out = ''
  if (bill) {
    out += opening(c, s, bill)
    c.wait(0.3)
  }
  out += night(c, s, after, !bill)
  if (!festival || after.nights?.length === s.week - 9) out += office(c, s, bill, after)
  if (after.won) {
    const total = acclaim(after)
    c.wait(0.4)
    out += `<section class="curtain cue" ${c.at(0.6)}><small>Curtain call · Deal ${after.rng.seed}</small><h2>${verdict(total, s.mode)}</h2><p>Nine sellouts, three guest stars and ★ ${total} from the critics.</p>${playbill(after)}</section>`
  }
  return `<div class="scene${after.won ? ' won' : ''}">${out}</div>`
}
