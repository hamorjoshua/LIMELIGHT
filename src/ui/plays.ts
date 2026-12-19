/** Lines are spoken by cast slot, never by a fixed character in the company.
 * In stage directions and reviews, ~ is the lead and ^ the supporting player. */
export type Line = [0 | 1, string]
type Beat = {
  prompt: string
  lines: Line[]
  business: string
  chemistry: string
  review: string
  return: string
}
type Play = {
  setting: string
  lines: Line[]
  pause: string
  lead: Beat
  support: Beat
}

export const plays: Play[] = [
  {
    setting: 'Midnight. A thief comes in through the drawing-room window.',
    lines: [
      [1, 'I suppose you’ve come for the pearls.'],
      [0, 'Actually, madam, I’ve come to return them.'],
    ],
    pause: '^ reaches for the necklace. It’s gone. A ripple of laughter.',
    lead: {
      prompt: 'Bring the light down to a single pearl.',
      lines: [
        [1, 'And what else have you come to return?'],
        [0, 'The ten years my father served for stealing them.'],
      ],
      business: 'One pearl drops onto the parquet. The thief leaves the rest on the table.',
      chemistry: '^ sets down the glass and pulls out a chair for ~. Neither says another word.',
      review: 'For the length of a pause, ~ made a roomful of people afraid to breathe.',
      return:
        'Tonight someone in the front row caught the loose pearl. ~ closed their fingers over it.',
    },
    support: {
      prompt: 'Let the hostess play to the gallery.',
      lines: [
        [1, 'You’ll have to come back on Thursday.'],
        [0, 'Why Thursday?'],
        [1, 'That’s when I wear the real ones.'],
      ],
      business: '^ offers the thief a visiting card. It’s already in the thief’s pocket.',
      chemistry:
        '~ and ^ check the same pocket at the same instant. Out come two identical watches.',
      review: 'One raised eyebrow from ^ was worth the price of a box.',
      return:
        'Three people came dressed in imitation pearls. ^ inspected each string from the apron.',
    },
  },
  {
    setting: 'A hotel corridor. Two newlyweds, four red doors and one key.',
    lines: [
      [0, 'If that was our room, why was the mayor in the bath?'],
      [1, 'Did you ask?'],
      [0, 'I was waiting for the singing to stop.'],
    ],
    pause: 'A wet top hat sails out of number four.',
    lead: {
      prompt: 'Send the bridegroom back in with the hat.',
      lines: [
        [0, 'Your hat, Your Worship.'],
        [1, 'What did he say?'],
        [0, 'He wants the soap.'],
      ],
      business: '~ returns, perfectly dry, carrying a small wet dog.',
      chemistry: '^ has a towel open before the dog appears. ~ folds the dog neatly into it.',
      review: 'In the hands of ~, even a hotel towel has comic potential.',
      return:
        'The dog missed its entrance. ~ returned with a dripping lead and a perfectly straight face.',
    },
    support: {
      prompt: 'Give the honeymooner all four keys.',
      lines: [
        [1, 'I’ve found our room!'],
        [0, 'How can you tell?'],
        [1, 'My mother’s listening at the door.'],
      ],
      business: '^ opens all four doors. Four ears retreat.',
      chemistry: 'With a door between them, ~ and ^ turn their keys in perfect time.',
      review:
        'The management should take out insurance on those doors. ^ uses all four like a drum kit.',
      return: 'A key broke in the lock. ^ let the hotel guests out through the orchestra pit.',
    },
  },
  {
    setting: 'The last boat is pulling away. A suitcase stands alone on the pier.',
    lines: [
      [1, 'You’ll have to swim for it.'],
      [0, 'I’m staying.'],
      [1, 'Does the person on board know that?'],
    ],
    pause: 'The ferry whistle gives ~ the first note.',
    lead: {
      prompt: 'Let the song carry across the water.',
      lines: [
        [0, 'Take my coat across the sea,'],
        [0, 'Leave the lining here with me.'],
      ],
      business: '~ turns the coat inside out. A child’s name is stitched into the silk.',
      chemistry: '^ whistles the harmony from the far wing. ~ leaves the last bar to the whistle.',
      review: 'The ferry was scarcely a yard of painted wood. ~ put an ocean between us.',
      return: 'A little voice in the gods took the last line. ~ waited for it to finish.',
    },
    support: {
      prompt: 'Have the porter read the luggage label.',
      lines: [
        [1, 'A ticket to Calais, a trunk for Bombay…'],
        [0, 'And the owner?'],
        [1, 'Still looking for platform three.'],
      ],
      business: '^ hoists the case and promptly disappears behind the pier.',
      chemistry: '~ catches the hat. ^ comes back up wearing the case.',
      review: 'Give ^ a suitcase and the entire English Channel becomes a music hall.',
      return:
        'Tonight the porter opened the case. Out came a paper boat with a first-class ticket.',
    },
  },
  {
    setting: 'High over the sleeping city, two bell-ringers wait for dawn.',
    lines: [
      [1, 'The gates shut at the first stroke.'],
      [0, 'My brother’s horse is still on the road.'],
    ],
    pause: 'The rope tightens. A swallow darts through the tower.',
    lead: {
      prompt: 'Sing the hour instead of striking it.',
      lines: [
        [0, 'Slow, little sun, on the rim of the hill,'],
        [0, 'One foot on the road and a mile to go still.'],
      ],
      business: '~ holds the note until a rider passes beneath the arch.',
      chemistry: '^ lets the rope slip through both hands, inch by inch, in time with the song.',
      review: 'By the last verse, ~ had taught us all to dread the sunrise.',
      return:
        'A child in the stalls called out that the horse was safe. ~ sang the last verse to that child.',
    },
    support: {
      prompt: 'Let the keeper decide who pays for the delay.',
      lines: [
        [1, 'Go down. Open the gate.'],
        [0, 'They’ll hang the keeper.'],
        [1, 'Then tell them I rang it.'],
      ],
      business: '^ takes the keeper’s chain and fastens it around a bare neck.',
      chemistry:
        '~ slips a hand beneath the weight of the chain. For a moment they carry it together.',
      review: 'I shall remember the terrible care with which ^ did up that clasp.',
      return:
        'The keeper’s chain came undone. ^ held the ends together right through the final chorus.',
    },
  },
  {
    setting: 'Snow at the windows. The family solicitor breaks a seal.',
    lines: [
      [1, 'He left you the house.'],
      [0, 'He promised me nothing.'],
      [1, 'He left you that as well.'],
    ],
    pause: 'A second envelope slides out. No name. No address.',
    lead: {
      prompt: 'Let the heir read the letter by candlelight.',
      lines: [
        [0, 'My dear child…'],
        [1, 'Is that all?'],
        [0, 'It’s the first time he’s called me that.'],
      ],
      business: '~ folds the letter along its old creases and puts it close to the heart.',
      chemistry: '^ turns the lamp away, giving ~ a moment that feels almost private.',
      review: 'Three words on a slip of paper. ~ found a childhood in them.',
      return:
        'The letter was blank tonight. ~ looked at the page for a long time before reading it from memory.',
    },
    support: {
      prompt: 'Give the solicitor the unfinished codicil.',
      lines: [
        [1, 'I was to burn this if you came home.'],
        [0, 'And if I didn’t?'],
        [1, 'I was to live here and keep the fire going.'],
      ],
      business: '^ lays a blackened key on the desk. The snow has covered the road.',
      chemistry: '~ cups both hands around the flame as ^ feeds it the letter.',
      review: 'What a lonely winter ^ conjures with a turn of that little key.',
      return:
        'Tonight ^ handed the house key to the oldest person in the front row for safekeeping.',
    },
  },
  {
    setting: 'The last waltz. A masked stranger has asked the wrong person to dance.',
    lines: [
      [0, 'I know you by your hands.'],
      [1, 'These are borrowed gloves.'],
    ],
    pause: 'The orchestra stops. One couple keeps turning.',
    lead: {
      prompt: 'Unmask the stranger in full view.',
      lines: [
        [0, 'I waited seven years for this dance.'],
        [1, 'And now?'],
        [0, 'Now I wish the music would start again.'],
      ],
      business: '~ sets the mask down. The clock strikes twelve halfway through a step.',
      chemistry: '^ offers a hand on the silent downbeat. ~ takes it without looking.',
      review: 'There was more longing in one unfinished step from ~ than in most whole ballets.',
      return:
        'The orchestra tried to come in early. ~ held up one finger and the whole pit obeyed.',
    },
    support: {
      prompt: 'Let the partner make a scandal.',
      lines: [
        [1, 'Have we met before?'],
        [0, 'At my wedding.'],
        [1, 'Ah. Which side of the veil was I on?'],
      ],
      business: '^ produces a wedding ring from the thumb of the glove.',
      chemistry: '~ and ^ each try to put the ring on the other’s finger. Neither will give way.',
      review: 'In the last waltz ^ made a respectable wedding party look wonderfully disreputable.',
      return:
        'A real bride threw a bouquet at the stage. ^ tucked it under the mask and finished the waltz.',
    },
  },
]
