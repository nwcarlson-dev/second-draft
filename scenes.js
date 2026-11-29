/*
 * Second Draft: game content.
 *
 * Everything the player reads lives here, separate from the engine, so new
 * scenes and rewording only touch this file. Each scene:
 *   - intro:   narrator lines before the attack (plain strings)
 *   - harsh:   the unfair line, split into parts; parts with `d` are distortions
 *              the player must catch (d = a key of DISTORTIONS)
 *   - effect:  stage direction shown when the harsh line changes the world
 *   - clue:    an optional true detail hidden in the world; finding it adds a
 *              margin note, which unlocks the evidence-backed rewrite
 *   - rewrites: options. type "fair" opens the path; "fake" (hollow positivity)
 *              and "harsh" fail. `needs` = margin note id required. `echo` = how
 *              that same rewrite sounds when turned toward the player (final scene).
 *   - react:   narrator's reply per outcome
 *   - strength: the flaw-as-strength reveal after a fair rewrite
 *   - reward:  margin note earned for finishing the scene
 */
window.SECOND_DRAFT = (function () {
  'use strict';

  const DISTORTIONS = {
    allnothing: {
      label: 'All-or-nothing',
      icon: '◐',
      explain: 'Turns one moment into "always" or "never."',
    },
    mind: {
      label: 'Mind-reading',
      icon: '◎',
      explain: 'Pretends to know what other people think.',
    },
    fortune: {
      label: 'Fortune-telling',
      icon: '✶',
      explain: 'Predicts disaster as if it were already fact.',
    },
    label: {
      label: 'Labeling',
      icon: '▣',
      explain: 'Swaps a whole person for one rude word.',
    },
  };

  const SCENES = [
    {
      id: 'pip',
      hero: 'pip',
      heroName: 'Pip',
      world: 'bridge',
      chapter: 'Chapter One: The Bridge',
      mood: 'smug',
      voice: 'boom',
      intro: [
        'Ahem. BEHOLD! Our tale begins at the Wobbling Gorge, where a small and frankly unimpressive hero named Pip approaches a rickety bridge.',
      ],
      harsh: [
        { text: 'Pip is ' },
        { text: 'a total coward', d: 'label' },
        { text: '. ' },
        { text: 'Everyone can see their hands shaking', d: 'mind' },
        { text: '. And ' },
        { text: 'this bridge is going to collapse the second they step on it', d: 'fortune' },
        { text: '.' },
      ],
      effect: 'The planks tumble into the gorge. In this story, the Narrator’s words are real.',
      clue: {
        label: 'something on the cliff edge',
        note: { id: 'pip-rope', text: 'Pip packed a rope, just in case.' },
      },
      rewrites: [
        {
          id: 'pip-fair',
          type: 'fair',
          text: 'Pip is nervous about the bridge, so they’re checking it carefully before they cross.',
          echo: 'I’m nervous, and I’m being careful. That’s allowed.',
        },
        {
          id: 'pip-evidence',
          type: 'fair',
          needs: 'pip-rope',
          text: 'Pip is nervous, and Pip is also the only one who thought to bring a rope.',
          echo: 'I’m nervous, and I showed up prepared anyway.',
        },
        {
          id: 'pip-fake',
          type: 'fake',
          text: 'Pip isn’t scared at all. They’re totally fine.',
        },
        {
          id: 'pip-harsh',
          type: 'harsh',
          text: 'Let’s be realistic: Pip just isn’t the brave type.',
        },
      ],
      react: {
        fair: 'Hmph. …Fine. The planks hold. I suppose that is technically accurate.',
        fairEvidence: 'A ROPE? Who brings a rope? …Oh. Someone who thinks ahead. Ugh. Fine.',
        fake: 'Not scared? Their knees are knocking loud enough to hear from here. Watch.',
        fakeLesson: 'Pretending a feeling isn’t there doesn’t hold. Pip is nervous, and that’s allowed.',
        harsh: 'Realistic! I adore realistic.',
        harshLesson: '“Being realistic” can be the Narrator in disguise. It’s still a label.',
      },
      strength: {
        from: 'Too anxious',
        to: 'Notices what others miss',
        text: 'Pip tests each plank and steps around a cracked one nobody else would have spotted.',
      },
      reward: { id: 'pip-crossed', text: 'Pip spotted the cracked plank.' },
    },

    {
      id: 'bram',
      hero: 'bram',
      heroName: 'Bram',
      world: 'door',
      chapter: 'Chapter Two: The Door',
      mood: 'annoyed',
      voice: 'huff',
      intro: [
        'Moving ON. Our heroes reach a great stone door. Bram, the large one, has been pushing it. And pushing it. And pushing it.',
      ],
      harsh: [
        { text: 'Bram ' },
        { text: 'never gets anything right', d: 'allnothing' },
        { text: '. He’s ' },
        { text: 'a stubborn lump', d: 'label' },
        { text: ', and ' },
        { text: 'everyone’s laughing at him behind his back', d: 'mind' },
        { text: '.' },
      ],
      effect: 'Chains rattle across the door and lock tight.',
      clue: {
        label: 'scratches on the wall',
        note: { id: 'bram-ways', text: 'Bram has tried three different ways in.' },
      },
      rewrites: [
        {
          id: 'bram-fair',
          type: 'fair',
          text: 'Bram hasn’t opened the door yet, and he’s still trying.',
          echo: 'I haven’t figured it out yet, and I’m still trying.',
        },
        {
          id: 'bram-evidence',
          type: 'fair',
          needs: 'bram-ways',
          text: 'Bram has tried three different ways in. That isn’t foolish. That’s refusing to give up.',
          echo: 'I keep finding new ways to try. That isn’t foolish. That’s refusing to give up.',
        },
        {
          id: 'bram-fake',
          type: 'fake',
          text: 'Bram’s going to get it on the very next try, for sure.',
        },
        {
          id: 'bram-harsh',
          type: 'harsh',
          text: 'Bram should have figured this out by now.',
        },
      ],
      react: {
        fair: 'Well. Er. I suppose “persistent” is also a word. Fine.',
        fairEvidence: 'Three ways? He’s been… experimenting? That’s annoyingly clever.',
        fake: 'For SURE? You can’t know that any more than I can. Watch.',
        fakeLesson: 'Promising a happy ending is still fortune-telling. Stick to what’s true right now.',
        harsh: '“Should!” My favorite word.',
        harshLesson: '“Should have” is a quieter way of calling him a failure.',
      },
      strength: {
        from: 'Too stubborn',
        to: 'Doesn’t give up',
        text: 'Bram tries idea number four, the hinges. The door groans open.',
      },
      reward: { id: 'bram-opened', text: 'Bram kept trying until it worked.' },
    },

    {
      id: 'juno',
      hero: 'juno',
      heroName: 'Juno',
      world: 'village',
      chapter: 'Chapter Three: The Stranger',
      mood: 'flustered',
      voice: 'unsure',
      intro: [
        'Next, a, um, quiet village. A stranger sits alone on a bench. Juno, the… loud one, waves hello.',
      ],
      harsh: [
        { text: 'Juno is ' },
        { text: 'too much', d: 'label' },
        { text: '. ' },
        { text: 'The stranger is already counting the seconds until she leaves', d: 'mind' },
        { text: ', and ' },
        { text: 'nobody ever wants her around', d: 'allnothing' },
        { text: '.' },
      ],
      effect: 'The stranger turns away. A small rain cloud gathers overhead.',
      clue: {
        label: 'the stranger’s face',
        note: { id: 'juno-smile', text: 'The stranger almost smiled when Juno said hi.' },
      },
      rewrites: [
        {
          id: 'juno-fair',
          type: 'fair',
          text: 'Juno is friendly and chatty. She doesn’t know yet what the stranger thinks.',
          echo: 'I don’t actually know what people think of me yet.',
        },
        {
          id: 'juno-evidence',
          type: 'fair',
          needs: 'juno-smile',
          text: 'Juno said hi, and the stranger almost smiled. That’s worth a second hello.',
          echo: 'Some people do light up when I show up. That counts.',
        },
        {
          id: 'juno-fake',
          type: 'fake',
          text: 'The stranger obviously loves talking to Juno.',
        },
        {
          id: 'juno-harsh',
          type: 'harsh',
          text: 'Juno should tone it down so people can stand her.',
        },
      ],
      react: {
        fair: 'I… hm. I may have been, er, assuming things. Carry on.',
        fairEvidence: 'He smiled? I didn’t write that. When did he do that?',
        fake: 'Obviously? He hasn’t said a word. Oh, so you read minds too?',
        fakeLesson: 'Guessing nice thoughts is still guessing. You don’t know yet, and that’s okay.',
        harsh: 'Yes. Smaller. Quieter. Splendid.',
        harshLesson: 'It sounds like advice. It’s still the Narrator.',
      },
      strength: {
        from: 'Too much',
        to: 'Reaches people',
        text: 'Juno keeps chatting, and the stranger laughs for the first time in weeks. He hands her a key: “For the last door.”',
      },
      reward: { id: 'juno-reached', text: 'Juno made a lonely stranger laugh.' },
    },

    {
      id: 'you',
      hero: 'you',
      heroName: 'You',
      world: 'ending',
      chapter: 'The Last Chapter: You',
      mood: 'menacing',
      voice: 'menace',
      echoFriends: true,
      intro: [
        'And now, the last page. The door marked THE END. Pip, Bram and Juno step aside, and there at the back is… you.',
        'Oh, I’ve been saving the best for last.',
      ],
      harsh: [
        { text: 'You ' },
        { text: 'always mess things up', d: 'allnothing' },
        { text: '. ' },
        { text: 'Your friends are only being polite', d: 'mind' },
        { text: '. You’re ' },
        { text: 'hopeless', d: 'label' },
        { text: ', and ' },
        { text: 'you’ll ruin the ending', d: 'fortune' },
        { text: '.' },
      ],
      effect: 'A heavy lock snaps onto the door. You feel smaller.',
      beforeRewrite: 'This one sounds familiar, doesn’t it? You’ve already done this three times, for your friends.',
      clue: {
        label: 'behind you',
        note: { id: 'friends-here', text: 'Pip, Bram and Juno are standing right behind you.' },
      },
      rewrites: [
        {
          id: 'you-evidence',
          type: 'fair',
          needs: 'friends-here',
          text: 'I’m not sure I belong here. But three friends who’d argue with that are standing right behind me.',
        },
        {
          id: 'you-fake',
          type: 'fake',
          text: 'I’ve got this. Nothing can possibly go wrong.',
        },
        {
          id: 'you-harsh',
          type: 'harsh',
          text: 'I’ll try not to ruin it, but I probably will.',
        },
      ],
      react: {
        fair: '…Oh. You used their words. On yourself. I don’t have a comeback for that.',
        fairEvidence: '…They’re still here. They didn’t leave. I don’t have a comeback for that.',
        fake: 'Nothing? You’re standing in front of a locked door.',
        fakeLesson: 'You wouldn’t promise your friends that nothing could go wrong. Say what you’d actually tell them.',
        harsh: 'Ah, humility. Or as I like to call it, agreeing with me.',
        harshLesson: 'You never let the Narrator say that about your friends. Don’t let them say it about you.',
      },
      strength: {
        from: 'Hopeless',
        to: 'Not done yet',
        text: 'Juno’s key turns in the lock. The door marked THE END swings open.',
      },
      reward: { id: 'you-rewrote', text: 'You rewrote your own story.' },
    },
  ];

  // The Narrator's second draft. {final} is replaced with the player's own
  // fair rewrite from the last chapter.
  const ENDING = {
    chapter: 'The End (Second Draft)',
    mood: 'honest',
    voice: 'honest',
    lines: [
      { text: '…Alright. Let me try that again. Properly, this time.' },
      { text: 'Once upon a time, a careful hero named Pip crossed a bridge by noticing what everyone else missed.' },
      { text: 'A steady hero named Bram opened a door that wouldn’t budge, because he didn’t quit.' },
      { text: 'A warm, loud hero named Juno made a lonely stranger laugh.' },
      { text: 'And you walked up to the door marked THE END, heard the old story one more time, and wrote a fairer one:' },
      { final: true },
      { text: 'It wasn’t perfect. It was true. Turns out that’s what holds.' },
    ],
    afterword:
      'The Narrator will probably be back. They usually are. But now you know the move: catch the unfair part, then make it fair and true.',
  };

  return { DISTORTIONS, SCENES, ENDING };
})();
