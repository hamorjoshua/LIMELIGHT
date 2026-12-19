import { mount, stat, head, btn, go, row, sign, money } from './session.ts'
import { board, details, poster, portrait } from './art.ts'
import { page, ending, stars, face, scrapbook } from './reveal.ts'
import './art.css'
import './reveal.css'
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
  review,
  bestCast,
  clipping,
  specialNotices,
  direction,
  balance,
  rent,
  fits,
  crewOf,
  market,
  signed,
  leaves,
  acclaim,
  isRep,
  REP,
  type State,
} from '../engine/index.ts'
const rules = (
  s: State,
) => `<h3>Fill all three houses</h3><p>Sell out every house in each of weeks 10, 11 and 12. Finish with at least £0. You need six actors on stage, three crew and a different guest each festival week. Hire at least two more actors and a director or touring manager.</p>
<h3>Call the audition</h3><p>First choose any closures. Each closed script retires, its cast enters the discard. Call the audition to lock closures and draw through the second new star. Two rehearsal cards join the pool without counting against this limit.</p>
<h3>Pay £2 to open one show</h3><p>Choose a script, then assign a lead, support and crew. A dash prevents casting in that role. Add matching ratings, one point for the same school and one per existing star. Meet the target to sell out. A successful lead becomes a permanent star for future productions. The touring manager fills any crew slot.</p>
<h3>Balance the books</h3><p>Earn £2 per running production, another £2 for a sellout and £1 per star at opening. Pay £5 overhead plus each show's age fee. The first six weeks cost £0, £1, £3, £6, £10 and £15. The increase grows by £1 each week. A negative balance loses.</p>
<h3>Prepare</h3><p>Sign up to one hire for the next draw. Hold up to two cards. In the one-star variant only one held card may be a star. Everyone else goes to discard.</p>
<h3>Raise the curtain</h3><p>Lock your cast, read the scene and choose who takes the spotlight. Your choice changes the ending. Two players from the same school get an extra moment together. Read every issue of the Gazette in the scrapbook.</p>
<h3>Critics’ notices</h3><p>Meeting the target earns three stars. Each point above or below adjusts the review by one, from one to five. ${isRep(s) ? 'Every running show scores weekly. In weeks 10–12 reviews count double. Each star above three also brings £1 extra every week. A lost season scores zero.' : 'Only the three festival nights count towards your score. Direction and reviews do not change cash, appeal or future casts.'}</p>
<h3>Festival guests</h3><p>Week 10 needs Drama 2, week 11 Song 2, week 12 Comedy 2. Guests leave the deck. You can replace shows during the festival if the new production also sells out.</p>
${
  isRep(s)
    ? `<h3>Directing in Repertory</h3><p>Spotlight a newly promoted lead to earn +1 appeal on their next lead in the same discipline, if a matching script and another week remain. Otherwise, spotlighting the lead earns 2 season points for a sellout or 1 for a smaller audience. These points are never doubled. Spotlight support for £1 now, or £2 for a sellout with a rating of 3 in the supporting role. These choices leave the current run’s billing intact.</p>
<h3>Rotating agency</h3><p>The director stays on offer until signed. The longest-waiting of four other hires goes to the back of the queue unless signed. The flyman crews the Lantern, the accompanist crews the Lyric and Gloria arrives a star.</p>`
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
          ? `<div class="opening">
          ${poster(0)}<div><small>Suggested opening</small><h3>The Honest Thief</h3>
          <p>Cast Ada opposite Rose at the Lantern. You’ll direct their final scene.</p>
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
    return (
      head('After the show', 'Prepare next week', s.last) +
      `<h3>Rehearsal · ${s.reserve.length} / 2</h3><p>Keep cards for the next audition. ${s.mode === 'one' ? 'One star maximum.' : ''}</p><div class="group two">${[...s.available].map((c) => btn('hold:' + c, person(s, c), s.reserve.includes(c) ? 'selected' : '')).join('') || '<p>No cards left.</p>'}</div>
  <h3>Agency</h3><p>Sign one hire or save the money.${leaves(s) ? `${market(s).includes('T') ? ' The director is always available.' : ''} <b>${names[leaves(s)]}</b> leaves after this week unless signed.` : ''}</p>
  <div class="group two">${[...market(s)].map((c) => btn('hire:' + c, person(s, c) + '<small>£' + fees[c] + (c === leaves(s) ? ' · Leaving' : '') + '</small>', s.hire === c ? 'selected' : '', fees[c]! > s.cash)).join('')}</div>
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
  const rescue = b && direction(s, b, 'support')
  const doomed = cash + (rescue?.reward === 'encore' ? rescue.amount : 0) < 0
  const warning =
    cash < 0 && !fail
      ? doomed
        ? 'This bill leaves the company insolvent.'
        : 'Only the supporting player’s bonus can cover the shortfall.'
      : fail
        ? !s.guest
          ? 'Choose a qualified guest before you settle.'
          : 'The festival requires three sellouts this week.'
        : ''
  const drawn = s.available.slice(0, s.available.length - s.held.length)
  const called = [...drawn].filter((k) => s.stars.includes(k))
  const story =
    called.length === 2
      ? `★ ${names[drawn.at(-1)!]} ended the call`
      : called.length
        ? 'Only one star came · the pile ran dry'
        : 'No star came · the pile ran dry'
  let out = head(
    'Week ' + s.week + ' · ' + story,
    p ? p.name : available.length ? 'Choose a production' : 'Keep the bill',
    p
      ? houses[p.house] + ' · Sellout at ' + p.target + ' · £2 to open'
      : available.length
        ? 'Open one show for £2 or pass.'
        : 'No unused script has a dark house.',
  )
  if (!p) {
    out += `<div class="pool" aria-label="This week's audition">${[...s.available].map((c, i) => `<span class="deal${called.length === 2 && i === drawn.length - 1 ? ' ender' : ''}">${face(c)}<small>${s.stars.includes(c) ? '★ ' : ''}${names[c]}${s.held.includes(c) ? ' · held' : ''}</small></span>`).join('')}</div>`
    out += `<div class="group two offers">${available
      .map(({ script: x, i }) => {
        const cast = bestCast(s, i)
        const lacksCrew = ![...s.available].some((k) => crewOf[k] === x.crew || crewOf[k] === '*')
        const label =
          s.cash < 2
            ? 'Need £2'
            : cast
              ? cast.sold
                ? 'Sellout possible'
                : 'Below target'
              : lacksCrew
                ? 'Need crew'
                : s.week >= 10
                  ? 'Check cast & guest'
                  : 'Need actors'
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
    out += `<div class="line">${btn('script:-1', '‹ Change show', 'link')}${suggestion ? btn('suggest', 'Suggest cast', 'link') : '<small>Check roles &amp; crew</small>'}</div>`
    out += `<div class="group three">${[roles[p.lead], roles[p.support], names[p.crew]].map((role, i) => btn('slot:' + i, `${s.cast[i] ? names[s.cast[i]!] : role}<small>${['Lead', 'Support', 'Crew'][i]}</small>`, i === s.slot ? 'selected' : '')).join('')}</div>
  <div class="line"><small>Comedy · Drama · Song</small></div>
  <div class="group two">${[...s.available].map((c) => btn(s.cast[s.slot] === c ? 'clear' : 'pick:' + c, person(s, c), s.cast.includes(c) ? 'selected' : '', !fits(s, c, s.slot) || s.guest === c || (s.cast.includes(c) && s.cast[s.slot] !== c))).join('')}</div>`
    if (b) {
      const a = actors[b.cast[0]!]!,
        partner = actors[b.cast[1]!]!
      const fame = [...b.cast].filter((k) => s.stars.includes(k)).length
      out += `<div class="note">
        <b>${b.sold ? 'Sellout' : 'Below target'} · Appeal ${b.appeal} / ${p.target}</b> · ${stars(review(b))}<br>
        ${a[p.lead]} + ${partner[p.support]} in roles${a[3] === partner[3] ? ' · +1 chemistry' : ''}${fame ? ' · +' + fame + ' billing' : ''}
        ${b.redeemed !== undefined ? '<br>+1 from ' + specialNotices[p.lead] + ' · ' + scripts[b.redeemed]!.name : ''}
        <br>£${b.income} weekly${b.sold && !s.stars.includes(b.cast[0]!) ? ' · ' + names[b.cast[0]!] + ' will become a star.' : ''}</div>`
    }
  }
  if (s.week >= 10)
    out += `<h3>Guest · ${roles[guestRole(s)]} 2+</h3><div class="group two">${
      [...s.available]
        .filter((c) => eligible(s, c) && !s.cast.includes(c))
        .map((c) => btn('guest:' + c, person(s, c), s.guest === c ? 'selected' : ''))
        .join('') || '<p>No eligible actor</p>'
    }</div>`
  return (
    out +
    (warning && ready ? `<p class="note bad">${warning}</p>` : '') +
    `<div class="line">${btn('?company', 'Company', 'link')}<b>Projected ${money(cash)}</b></div>
 <div class="actions">${go(p && !fail ? 'raise' : 'settle', !ready ? 'Fill all three roles' : fail || (!b && doomed) ? 'Accept defeat' : p ? 'Raise the curtain →' : s.runs.length ? 'Play tonight →' : 'Pass this week · −£5', !ready)}</div>`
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
  board,
  panel,
  top: (s) =>
    stat('Week', s.week + ' / 12') +
    stat('Cash', money(s.cash)) +
    stat('Sellouts', s.runs.filter((b) => b.sold).length + ' / 3') +
    (isRep(s) ? stat('Notices', '★ ' + acclaim(s)) : stat('Held', s.held.length + ' / 2')),
  help(s, topic) {
    if (topic.startsWith('press')) return scrapbook(s, topic)
    if (topic.startsWith('house')) return details(s, Number(topic.slice(-1)))
    return [
      'Company',
      `<p>Hire at least two actors and one crew member by the end. Ratings show Comedy, Drama and Song.</p>${Object.keys(
        names,
      )
        .filter((id) => isRep(s) || !REP.pool.includes(id) || 'IJVW'.includes(id))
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
