import { mount, stat, head, btn, go, row, sign, money } from './session.ts'
import { board, details, poster, portrait } from './art.ts'
import { page, ending, face, scrapbook } from './reveal.ts'
import { hand, agency, showHand } from './cards.ts'
import './art.css'
import './reveal.css'
import './theatre.css'
import './cards.css'
import {
  initial,
  step,
  actors,
  names,
  scripts,
  fees,
  houses,
  roles,
  guestRole,
  runAt,
  eligible,
  preview,
  bestCast,
  clipping,
  specialNotices,
  balance,
  rent,
  fits,
  crewOf,
  market,
  signed,
  departures,
  acclaim,
  isRep,
  hires,
  locked,
  drawsMore,
  type State,
} from '../engine/index.ts'
const rules = (
  s: State,
) => `<h3>Fill all three houses</h3><p>Sell out every house in each of weeks 10, 11 and 12. Finish with at least £0. You need six actors on stage, three crew and a different guest each festival week. Hire at least two more actors and a director or touring manager.</p>
<h3>Call the audition</h3><p>First choose any closures. Each closed script retires, its cast enters the discard. Call the audition to lock closures and draw through the second new star. Rehearsal cards join the hand without counting towards this limit.</p>
${isRep(s) ? '<h3>Cast a star to deal again</h3><p>Cast a newly drawn star and keep dealing until two uncast stars are in the hand or the deck and discard run out. Only a star who reveals more cards locks their role and the show. Auto-casting follows the same rule. Held stars and guest choices never trigger a deal. You can still skip the opening for this week.</p>' : ''}
<h3>Pay £2 to open one show</h3><p>Choose a script, then assign a lead, support and crew. A dash prevents casting in that role. Add matching ratings, one point for the same school and one per existing star. Meet the target to sell out. A successful lead becomes a permanent star for future productions. The touring manager fills any crew slot.</p>
<h3>Balance the books</h3><p>Earn £2 per running production, another £2 for a sellout and £1 per star at opening. Pay £5 overhead plus each show's age fee. The first six weeks cost £0, £1, £3, £6, £10 and £15. The increase grows by £1 each week. A negative balance loses.</p>
<h3>Prepare</h3><p>Sign up to one hire for the next draw. Hold up to two cards. In the one-star variant only one held card may be a star. Everyone else goes to discard.</p>
<h3>Raise the curtain</h3><p>Raising the curtain locks your cast. The actor with the higher rating in their role takes the final exchange. Ties go to the lead. Players from the same school share an extra moment. Lower the curtain to see the audience and the review. The scrapbook keeps every issue of the Gazette.</p>
<h3>Critics’ notices</h3><p>Meeting the target earns three stars. Each point above or below adjusts the review by one, from one to five. ${isRep(s) ? 'Every running show scores weekly. In weeks 10–12 reviews count double. Each star above three also brings £1 extra every week. A lost season scores zero.' : 'Only the three festival nights count towards your score. Reviews do not change cash, appeal or future casts.'}</p>
<h3>Festival guests</h3><p>Week 10 needs Drama 2, week 11 Song 2, week 12 Comedy 2. Guests leave the deck. You can replace shows during the festival if the new production also sells out.</p>
${
  isRep(s)
    ? `<h3>Rotating agency</h3><p>The director stays on offer until signed. The ${s.rotation === 2 ? 'two oldest offers go' : 'oldest offer goes'} to the back of the queue unless signed. The flyman crews the Lantern and the accompanist crews the Lyric. ${hires(s).includes('l') ? 'Gloria and Lin arrive as stars.' : 'Gloria arrives as a star.'}</p>`
    : ''
}`
const person = (s: State, id: string) => {
  const a = actors[id]
  const bonus = roles.filter((_, i) => clipping(s, id, i))
  return `<span class="seat"><i ${portrait(id)} aria-hidden="true"></i><span class="who">${s.stars.includes(id) ? '<span class="fame">★</span> ' : ''}${names[id]}<small>${
    a
      ? a
          .slice(0, 3)
          .map((x) => x || '–')
          .join(' · ') +
        '  ' +
        a[3]
      : 'Crew · ' + crewRole[crewOf[id]!]
  }${s.held.includes(id) ? ' · Held' : ''}</small>${bonus.length ? `<small class="good">+1 ${bonus.join(', ')} lead</small>` : ''}</span></span>`
}
const crewRole: Record<string, string> = {
  H: 'Stagehand',
  P: 'Pianist',
  T: 'Directs the Crown',
  '*': 'Any slot',
}
function productionLabel(s: State, play: (typeof scripts)[number], sold?: boolean) {
  if (s.cash < 2) return 'Need £2'
  if (sold !== undefined) return sold ? 'Sellout possible' : 'Below target'
  const crew = (k: string) => crewOf[k] === play.crew || crewOf[k] === '*'
  const lacksCrew = ![...s.available].some(crew)
  if (lacksCrew && !s.pile.some(crew) && !s.discard.some(crew)) return 'Need crew'
  const star = [...s.available].some(
    (id) =>
      id !== s.guest && drawsMore(s, id) && (actors[id]![play.lead] || actors[id]![play.support]),
  )
  if (star) return '★ Can deal more'
  if (lacksCrew) return 'Need crew'
  return s.week >= 10 ? 'Check cast & guest' : 'Need actors'
}

function panel(s: State) {
  if (s.phase === 'close') {
    const mine = signed(s)
    const actorsNeeded = Math.max(0, 2 - [...mine].filter((k) => actors[k]).length)
    const crewNeeded = Number(!mine.includes('T') && !mine.includes('W'))
    const live = s.runs.filter((b) => !s.close.includes(String(b.id)))
    const value = live.reduce((sum, b) => sum + b.income - rent(s.week - b.start + 1), -5)
    return (
      head(
        s.week >= 10 ? 'Festival · ' + roles[guestRole(s)] + ' guest' : 'Week ' + s.week + ' of 12',
        s.runs.length ? 'Set the bill' : 'Call the company',
        s.runs.length
          ? 'Tap a running show to close it. Calling the audition locks your choices.'
          : 'Weeks 10–12 need three sellouts and a new guest each week. You can open one show per week.',
      ) +
      (s.runs.length
        ? s.runs
            .map((b) =>
              row(
                scripts[b.id]!.name,
                s.close.includes(String(b.id))
                  ? 'Retire'
                  : `${sign(b.income - rent(s.week - b.start + 1))} this week`,
              ),
            )
            .join('')
        : s.week === 1
          ? isRep(s)
            ? `<div class="opening">
              ${poster(2)}<div><small>Suggested opening</small><h3>The Night Ferry</h3>
              <p>Cast Bea in the lead to deal more cards. Watch for the pianist, then cast Rose opposite Bea.</p>
              <div class="faces">${face('B')}${face('R')}${face('P')}<span>Bea · Rose<br>Pianist</span></div></div></div>`
            : `<div class="opening">
              ${poster(0)}<div><small>Suggested opening</small><h3>The Honest Thief</h3>
              <p>Cast Ada opposite Rose at the Lantern. Take your seat for opening night.</p>
              <div class="faces">${face('A')}${face('R')}${face('H')}<span>Ada · Rose<br>Stagehand</span></div></div></div>`
          : '<p class="note">All three houses are dark. Opening tonight costs £2.</p>') +
      row('Balance if you pass', money(s.cash + value)) +
      row(
        'Still to hire',
        [
          actorsNeeded ? actorsNeeded + ' actor' + (actorsNeeded > 1 ? 's' : '') : '',
          crewNeeded ? 'Crown crew' : '',
        ]
          .filter(Boolean)
          .join(' · ') || 'Company complete',
      ) +
      row('In rehearsal', [...s.held].map((c) => names[c]).join(' · ') || 'Empty') +
      `<div class="actions">${btn('?company', 'Company')}${go('call', 'Call audition')}</div>`
    )
  }
  if (s.phase === 'prepare') {
    const leaving = departures(s)
    return (
      head('After the show', 'Prepare next week', s.last) +
      `<p class="hold-hint">Choose up to two cards in rehearsal to keep for the next audition. ${s.mode === 'one' ? 'One star maximum.' : ''}</p>
  <h3>Agency</h3><p>Sign one hire for the top of your deck or save the money.${leaving.length ? ` <b>${leaving.map((id) => names[id]).join(' and ')}</b> ${leaving.length === 1 ? 'leaves' : 'leave'} after this week unless signed.` : ''}</p>
  ${agency(s)}
  <div class="actions">${go('advance', `Week ${s.week + 1} · £${s.cash - (fees[s.hire] || 0)}`)}</div>`
    )
  }
  const p = scripts[s.script],
    b = preview(s)
  const available = scripts
    .map((script, i) => ({ script, i }))
    .filter(({ script, i }) => !runAt(s, script.house) && !s.used.includes(i))
  const ready = s.script < 0 || !!b
  const fail =
    s.week >= 10 &&
    (s.runs.length + Number(!!b) < 3 || s.runs.some((x) => !x.sold) || (b && !b.sold) || !s.guest)
  const cash = s.cash + balance(s, b).net
  const guests = [...s.available].filter((c) => eligible(s, c) && !s.cast.includes(c))
  const needsGuest = s.week >= 10 && !s.guest && guests.length > 0
  const warning =
    cash < 0 && !fail
      ? 'This bill leaves the company insolvent.'
      : fail
        ? !s.guest
          ? 'Choose a qualified guest before you settle.'
          : 'The festival requires three sellouts this week.'
        : ''
  const canDraw = [...s.available].some(
    (id) =>
      drawsMore(s, id) &&
      id !== s.guest &&
      (!p || [0, 1].some((slot) => !locked(s, slot) && fits(s, id, slot))),
  )
  let out = head(
    'Week ' + s.week + (p ? ' · Casting' : ' · The playbill'),
    p ? p.name : available.length ? 'Choose a production' : 'Keep the bill',
    p
      ? houses[p.house] + ' · Sellout at ' + p.target + ' · £2 to open'
      : available.length
        ? canDraw
          ? 'Open for £2. Cast a new ★ to deal more cards.'
          : 'Open one show for £2 or pass.'
        : 'No unused script has a dark house.',
  )
  if (!p) {
    out += `<div class="group two offers">${available
      .map(({ script: x, i }) => {
        const cast = bestCast(s, i)
        const label = productionLabel(s, x, cast?.sold)
        return btn(
          'script:' + i,
          `${poster(i)}<span>${x.name}<small>${roles[x.lead]} · ${roles[x.support]}<br>${names[x.crew]} · Target ${x.target}</small><em class="${cast?.sold ? 'good' : ''}">${label}</em></span>`,
          '',
          s.cash < 2,
        )
      })
      .join('')}</div>`
  } else {
    const suggestion = bestCast(s, s.script)
    const draw = suggestion && [...suggestion.cast].some((id) => drawsMore(s, id))
    const slots = [roles[p.lead], roles[p.support], names[p.crew]]
    const position = ['Lead', 'Support', 'Crew']
    out += `<div class="line">
      ${s.committed ? '<small>Show locked</small>' : btn('script:-1', '‹ Change show', 'link')}
      ${suggestion && suggestion.cast !== s.cast.join('') ? btn('suggest', draw ? 'Auto-cast &amp; deal' : 'Suggest cast', 'link') : ''}
    </div>
    <div class="group three casting">${slots
      .map((role, i) => {
        const id = s.cast[i]!
        return btn(
          'slot:' + i,
          `<small>${position[i]}${i < 2 ? ' · ' + role : ''}</small>${id ? face(id) : '<i>+</i>'}<b>${id ? names[id] : i === 2 ? role : 'Choose'}</b>${locked(s, i) ? '<small>Locked</small>' : ''}`,
          i === s.slot ? 'selected' : '',
          locked(s, i),
        )
      })
      .join('')}</div>`
    if (!b) {
      const options = [...s.available].filter(
        (id) => fits(s, id, s.slot) && !s.cast.includes(id) && s.guest !== id,
      )
      const canDeal = options.some((id) => drawsMore(s, id))
      const instruction = s.cast[s.slot]
        ? 'Choose an empty role or tap the cast card to clear it.'
        : options.length
          ? 'Choose a card for ' + slots[s.slot] + '.'
          : canDraw
            ? 'No match yet. Try casting a star in another role to deal more.'
            : 'No matching card in hand.'
      out += `<p class="pick-hint">${instruction} ${canDeal ? '<b>Casting a new ★ locks the role and show, then deals again.</b>' : ''}</p>`
    } else {
      const a = actors[b.cast[0]!]!,
        partner = actors[b.cast[1]!]!
      const fame = [...b.cast].filter((k) => s.stars.includes(k)).length
      out += `<div class="note">
        <b>${b.sold ? 'Sellout' : 'Below target'} · Appeal ${b.appeal} / ${p.target}</b><br>
        ${a[p.lead]} + ${partner[p.support]} in roles${a[3] === partner[3] ? ' · +1 chemistry' : ''}${fame ? ' · +' + fame + ' billing' : ''}
        ${b.redeemed !== undefined ? '<br>+1 from ' + specialNotices[p.lead] + ' · ' + scripts[b.redeemed]!.name : ''}
        <br>£${b.income} weekly${b.sold && !s.stars.includes(b.cast[0]!) ? ' · ' + names[b.cast[0]!] + ' will become a star.' : ''}</div>`
    }
  }
  if (s.week >= 10)
    out += `<h3>Guest · ${roles[guestRole(s)]} 2+</h3><div class="group two">${
      guests
        .map((c) => btn('guest:' + c, person(s, c), s.guest === c ? 'selected' : ''))
        .join('') || '<p>No eligible actor</p>'
    }</div>`
  const skip = s.committed
    ? btn(
        'pass',
        s.week >= 10 || s.cash + balance(s, null).net < 0
          ? 'Skip opening and accept defeat'
          : s.runs.length
            ? 'Play without this opening'
            : 'Pass this week · −£5',
        'link skip',
      )
    : ''
  const label = !ready
    ? 'Fill all three roles'
    : needsGuest
      ? 'Choose a guest'
      : fail || (!b && cash < 0)
        ? 'Accept defeat'
        : p
          ? 'Raise the curtain →'
          : s.runs.length
            ? 'Play tonight →'
            : 'Pass this week · −£5'
  return (
    out +
    (warning && ready ? `<p class="note bad">${warning}</p>` : '') +
    `<div class="line">${btn('?company', 'Company', 'link')}<b>Projected ${money(cash)}</b></div>
 <div class="actions">${go(p && !fail ? 'raise' : 'settle', label, !ready || needsGuest)}</div>${skip}`
  )
}
mount({
  name: 'Limelight',
  version: 1,
  modes: { rep: 'Repertory', standard: 'Standard', one: 'One star in rehearsal' },
  rules,
  page,
  ending,
  initial,
  step,
  board: (s) => board(s) + hand(s),
  afterAction: showHand,
  panel,
  top: (s) =>
    stat('Week', s.week + ' / 12') +
    stat('Cash', money(s.cash)) +
    stat('Sellouts', s.runs.filter((b) => b.sold).length + ' / 3') +
    (isRep(s) ? stat('Notices', '★ ' + acclaim(s)) : stat('Held', s.held.length + ' / 2')),
  help(s, topic) {
    if (topic.startsWith('press')) return scrapbook(s, topic)
    if (topic.startsWith('house')) return details(s, Number(topic.slice(-1)))
    if (topic.startsWith('card')) {
      const id = topic.slice(4)
      const a = actors[id]
      return [
        names[id]!,
        person(s, id) +
          (a ? roles.map((role, i) => row(role, String(a[i] || '–'))).join('') : '') +
          (drawsMore(s, id)
            ? '<p>Cast this star in a matching role to lock the show and deal again.</p>'
            : ''),
      ]
    }
    return [
      'Company',
      `<p>Hire at least two actors and one crew member by the end. Ratings show Comedy, Drama and Song.</p>${Object.keys(
        names,
      )
        .filter((id) => !(id in fees) || hires(s).includes(id))
        .map((id) =>
          row(
            person(s, id),
            market(s).includes(id)
              ? 'On offer · £' + fees[id]
              : s.agency.includes(id)
                ? 'At the agency'
                : s.guests.includes(id)
                  ? 'Guest'
                  : s.runs.some((b) => b.cast.includes(id))
                    ? 'On stage'
                    : s.held.includes(id)
                      ? 'Held'
                      : s.available.includes(id)
                        ? 'Available'
                        : 'Company',
          ),
        )
        .join('')}`,
    ]
  },
})
