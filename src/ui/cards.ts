import {
  actors,
  auditionStars,
  crewOf,
  drawsMore,
  fees,
  fits,
  departures,
  locked,
  market,
  names,
  roles,
  type State,
} from '../engine/index.ts'
import { portrait } from './art.ts'
import { btn } from './session.ts'

const workplace: Record<string, string> = {
  H: 'Lantern',
  P: 'Lyric',
  T: 'Crown',
  '*': 'Any house',
}
const positions = ['Lead', 'Support', 'Crew']

function card(
  s: State,
  id: string,
  action: string,
  label = '',
  selected = false,
  disabled = false,
) {
  const actor = actors[id]
  const star = s.stars.includes(id)
  const cast = s.phase === 'cast' && s.script >= 0
  const skill = actor
    ? roles.map((role, i) => `${role} ${actor[i] || 'unavailable'}`).join(', ') +
      ', ' +
      actor[3] +
      ' school'
    : 'Crew, ' + workplace[crewOf[id]!]
  const title = [
    names[id],
    star ? 'Star' : '',
    skill,
    label,
    cast && drawsMore(s, id) && !disabled ? 'Locks the role and deals more cards' : '',
  ]
    .filter(Boolean)
    .join(' · ')
  const foot = actor
    ? `<span class="ranks">${roles.map((role, i) => `<span><i>${role[0]}</i>${actor[i] || '–'}</span>`).join('')}</span>`
    : `<span class="workplace">${workplace[crewOf[id]!]}</span>`
  return btn(
    action,
    `<span class="paper">
       <span class="photo" ${portrait(id)}></span>
       ${star ? '<span class="seal">★</span>' : ''}
       ${label ? `<span class="ticket">${label}</span>` : ''}
       <strong class="${names[id]!.length > 7 ? 'long-name' : ''}">${id === 'W' ? 'Manager' : names[id]}</strong>
       <span class="school">${actor ? actor[3] + ' school' : 'Crew'}</span>
       ${foot}
     </span>`,
    ['card', star ? 'starred' : '', actor ? '' : 'crew', selected ? 'chosen' : ''].join(' '),
    disabled,
    `data-card="${id}" aria-label="${title}" title="${title}"`,
  )
}

function inHand(s: State, id: string) {
  if (s.phase === 'prepare') {
    const held = s.reserve.includes(id)
    return card(s, id, 'hold:' + id, held ? 'Held' : '', held)
  }
  const held = s.held.includes(id) ? 'Held' : ''
  if (s.script < 0) return card(s, id, '?card' + id, s.guest === id ? 'Guest' : held)
  const slot = s.cast.indexOf(id)
  const selected = slot >= 0
  const disabled =
    !fits(s, id, s.slot) || s.guest === id || (selected && slot !== s.slot) || locked(s, s.slot)
  const label = selected
    ? positions[slot]
    : s.guest === id
      ? 'Guest'
      : !disabled && drawsMore(s, id)
        ? 'Deal more'
        : held
  return card(s, id, selected ? 'clear' : 'pick:' + id, label, selected, disabled)
}

export function hand(s: State) {
  if (s.result || (s.phase !== 'cast' && s.phase !== 'prepare')) return ''
  const count = auditionStars(s).length
  const prep = s.phase === 'prepare'
  const status = prep ? `${s.reserve.length} / 2 held` : `${count} / 2 stars`
  const deck = prep
    ? ''
    : `<span class="stock-count">Deck <b>${s.pile.length}</b> · Discard <b>${s.discard.length}</b></span>`
  return `<section class="table" aria-label="${prep ? 'Rehearsal' : 'Audition'}">
    <div class="shoe">
      <i class="back" aria-hidden="true">✦</i>
      <strong>${prep ? 'Rehearsal' : 'Audition'}</strong>
      <span class="capacity">${status}</span>${deck}
    </div>
    <div class="hand">${[...s.available].map((id) => inHand(s, id)).join('') || '<span>No cards left</span>'}</div>
    <div class="key"><span><b>C</b> Comedy</span><span><b>D</b> Drama</span><span><b>S</b> Song</span></div>
  </section>`
}

export function agency(s: State) {
  const leaving = departures(s)
  return `<div class="agency">${
    [...market(s)]
      .map((id) => {
        const signing = s.hire === id
        const tag = signing ? 'Signed' : leaving.includes(id) ? 'Leaving' : ''
        return card(
          s,
          id,
          'hire:' + id,
          (tag ? tag + ' · ' : '') + '£' + fees[id],
          signing,
          fees[id]! > s.cash,
        )
      })
      .join('') || '<p>The whole company is signed.</p>'
  }</div>`
}

// Animate only actual deals. Slot changes, undo and loading a save keep the hand still.
export function showHand(s: State, before: State, action: string) {
  if (s.result) return
  const hire = action === '!dismiss' && s.phase === 'prepare'
  // On narrow screens keep the hand and the casting controls together.
  if (hire || (s.phase === 'cast' && s.script >= 0)) {
    const table = document.querySelector('.table')!
    const controls = document.querySelector('#bottom .actions')!
    if (
      controls.getBoundingClientRect().top >= table.getBoundingClientRect().bottom &&
      controls.getBoundingClientRect().bottom > innerHeight
    )
      table.scrollIntoView({ block: 'start' })
  }
  if (!hire && (s.phase !== 'cast' || before.lock === s.lock)) return
  if (!hire) document.querySelector('.hand')?.scrollIntoView({ block: 'nearest' })
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const stack = document.querySelector('.shoe .back')?.getBoundingClientRect()
  if (!stack) return
  const cards = [...document.querySelectorAll<HTMLElement>(hire ? '.agency .card' : '.hand .card')]
  const drawn = cards.filter((c) => hire || !(before.available + s.held).includes(c.dataset.card!))
  const bounds = drawn.map((c) => c.getBoundingClientRect())
  drawn.forEach((card, i) => {
    const r = bounds[i]!
    const x = stack.x + (stack.width - r.width) / 2 - r.x
    const y = stack.y + (stack.height - r.height) / 2 - r.y
    card.style.setProperty(
      '--origin',
      hire
        ? 'translateY(-28px) rotate(-5deg)'
        : `translate(${x}px, ${y}px) scale(.32) rotate(-12deg)`,
    )
    card.style.setProperty('--delay', `${i * Math.min(135, 900 / drawn.length)}ms`)
    card.classList.add('dealing')
  })
}
