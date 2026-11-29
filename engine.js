/*
 * Second Draft: game engine.
 * Runs each scene through: intro -> catch (tap the unfair parts) -> rewrite
 * (pick a fair, true line) -> outcome. Content comes from scenes.js.
 */
(function () {
  'use strict';

  const { DISTORTIONS, SCENES, ENDING } = window.SECOND_DRAFT;

  const FAKE_WOBBLE_MS = 1600; // matches the longest .is-wobble animation in style.css
  const ADVANCE_AFTER_CATCH_MS = 700;
  const TOAST_MS = 2600;
  const MISS_FLASH_MS = 600;

  const FRIENDS = [
    { hero: 'pip', name: 'Pip' },
    { hero: 'bram', name: 'Bram' },
    { hero: 'juno', name: 'Juno' },
  ];

  const state = {
    sceneIndex: 0,
    phase: 'intro', // intro | catch | rewrite | done
    notes: [], // margin notes: { id, text }
    chosen: {}, // hero -> the fair rewrite the player picked
    caught: new Set(),
    tried: new Set(),
    options: [],
    harshLine: null,
  };

  // ---------- DOM helpers ----------
  const $ = (selector) => document.querySelector(selector);

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(className, text, onClick) {
    const node = make('button', className, text);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }

  const dom = {
    screens: {
      title: $('#screen-title'),
      about: $('#screen-about'),
      game: $('#screen-game'),
    },
    chapter: $('#chapter'),
    progress: $('#progress'),
    world: $('#world'),
    notes: $('#notes'),
    mood: $('#mood'),
    story: $('#story'),
    controls: $('#controls'),
    toast: $('#toast'),
  };

  function showScreen(name) {
    Object.entries(dom.screens).forEach(([key, node]) => {
      node.classList.toggle('active', key === name);
    });
    window.scrollTo(0, 0);
  }

  let toastTimer = null;
  function toast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('show'), TOAST_MS);
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // ---------- World visuals ----------
  function character(id, name) {
    return `<div class="char char-${id}"><div class="body"></div><div class="name">${name}</div></div>`;
  }

  const WORLDS = {
    bridge: () => `
      <div class="sky"></div>
      <div class="gorge"></div>
      <div class="cliff cliff-l"></div>
      <div class="cliff cliff-r"></div>
      <div class="bridge">${'<div class="plank"></div>'.repeat(7)}</div>
      <div class="rope"></div>
      ${character('pip', 'Pip')}`,
    door: () => `
      <div class="sky"></div>
      <div class="wall"><div class="tally">|||</div></div>
      <div class="doorway"><div class="door"><div class="chains"></div></div></div>
      <div class="ground"></div>
      ${character('bram', 'Bram')}`,
    village: () => `
      <div class="sky"><div class="sun"></div></div>
      <div class="ground"></div>
      <div class="bench"></div>
      ${character('stranger', 'Stranger')}
      <div class="cloud"><div class="rain"></div></div>
      <div class="key" aria-hidden="true">🗝️</div>
      ${character('juno', 'Juno')}`,
    ending: () => `
      <div class="sky"></div>
      <div class="ground"></div>
      <div class="end-door"><span>THE END</span><div class="lock"></div></div>
      <div class="squad">${character('pip', 'Pip')}${character('bram', 'Bram')}${character('juno', 'Juno')}</div>
      ${character('you', 'You')}`,
  };

  function renderWorld(scene) {
    dom.world.className = `world world-${scene.world}`;
    dom.world.innerHTML = WORLDS[scene.world]();
    if (scene.clue) {
      const clue = button('clue', '✦', () => findClue(scene, clue));
      clue.setAttribute('aria-label', `Look closer at ${scene.clue.label}`);
      clue.title = 'Look closer';
      dom.world.append(clue);
    }
  }

  function setWorld(status) {
    dom.world.classList.remove('is-blocked', 'is-open', 'is-wobble');
    if (status) dom.world.classList.add(`is-${status}`);
  }

  function wobbleWorld() {
    setWorld(null);
    void dom.world.offsetWidth; // restart the animation if it already ran
    setWorld('wobble');
    setTimeout(() => {
      if (state.phase === 'rewrite') setWorld('blocked');
    }, FAKE_WOBBLE_MS);
  }

  // ---------- Margin notes (evidence) ----------
  function hasNote(id) {
    return state.notes.some((note) => note.id === id);
  }

  function addNote(note) {
    if (hasNote(note.id)) return false;
    state.notes.push(note);
    renderNotes();
    return true;
  }

  function renderNotes() {
    dom.notes.innerHTML = '';
    dom.notes.append(make('span', 'notes-label', 'Margin notes'));
    if (state.notes.length === 0) {
      dom.notes.append(make('span', 'notes-empty', 'None yet. Look closer at the scene (✦) for true details.'));
      return;
    }
    state.notes.forEach((note) => dom.notes.append(make('span', 'note', note.text)));
  }

  function findClue(scene, clueButton) {
    if (clueButton.classList.contains('found')) return;
    clueButton.classList.add('found');
    clueButton.setAttribute('aria-label', 'Already noted');
    addNote(scene.clue.note);
    toast(`Margin note: ${scene.clue.note.text}`);
    if (state.phase === 'rewrite') renderOptions(scene);
  }

  // ---------- Story page ----------
  function setVoice(voice, mood) {
    dom.story.className = `story voice-${voice}`;
    dom.mood.textContent = mood;
  }

  function addLine(text, className) {
    const p = make('p', className, text);
    dom.story.append(p);
    p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return p;
  }

  const narrate = (text) => addLine(text, 'narr');
  const stage = (text) => addLine(text, 'stage');

  // ---------- Scene flow ----------
  function startGame() {
    state.sceneIndex = 0;
    state.notes = [];
    state.chosen = {};
    renderNotes();
    showScreen('game');
    loadScene(0);
  }

  function loadScene(index) {
    const scene = SCENES[index];
    state.sceneIndex = index;
    state.phase = 'intro';
    state.caught = new Set();
    state.tried = new Set();
    state.options = [];
    state.harshLine = null;

    dom.chapter.textContent = scene.chapter;
    dom.progress.textContent = `${index + 1} of ${SCENES.length}`;
    dom.story.innerHTML = '';
    setVoice(scene.voice, scene.mood);
    renderWorld(scene);
    setWorld(null);

    scene.intro.forEach(narrate);
    dom.controls.innerHTML = '';
    dom.controls.append(button('btn', 'Continue', () => startCatch(scene)));
  }

  function startCatch(scene) {
    state.phase = 'catch';
    state.harshLine = renderHarsh(scene);
    setWorld('blocked');
    stage(scene.effect);
    renderCatchControls(scene);
  }

  function distortionCount(scene) {
    return scene.harsh.filter((part) => part.d).length;
  }

  // Tokens are inline spans acting as buttons (not <button>) so long phrases
  // wrap like normal text and can be struck through afterwards.
  function token(className, text, onActivate) {
    const span = make('span', className, text);
    span.setAttribute('role', 'button');
    span.tabIndex = 0;
    span.addEventListener('click', () => onActivate(span));
    span.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onActivate(span);
      }
    });
    return span;
  }

  function renderHarsh(scene) {
    const p = make('p', 'narr harsh catching');
    scene.harsh.forEach((part, index) => {
      if (part.d) {
        p.append(token('tok tok-d', part.text, (span) => onCatch(scene, span, part, index)));
        return;
      }
      part.text.split(/(\s+)/).forEach((chunk) => {
        if (!chunk) return;
        if (/^\s+$/.test(chunk)) {
          p.append(document.createTextNode(chunk));
        } else {
          p.append(token('tok', chunk, onMiss));
        }
      });
    });
    dom.story.append(p);
    return p;
  }

  function renderCatchControls(scene) {
    dom.controls.innerHTML = '';
    const total = distortionCount(scene);
    dom.controls.append(
      make('p', 'prompt', `Tap the parts of the Narrator’s line that aren’t fair. (${state.caught.size} of ${total} caught)`),
    );
    const legend = make('div', 'legend');
    const caughtTypes = new Set(
      scene.harsh.filter((part, index) => part.d && state.caught.has(index)).map((part) => part.d),
    );
    Object.entries(DISTORTIONS).forEach(([key, info]) => {
      const chip = make('span', `chip d-${key}${caughtTypes.has(key) ? ' got' : ''}`, `${info.icon} ${info.label}`);
      chip.title = info.explain;
      legend.append(chip);
    });
    dom.controls.append(legend);
  }

  function onCatch(scene, token, part, index) {
    if (state.phase !== 'catch' || state.caught.has(index)) return;
    state.caught.add(index);
    const info = DISTORTIONS[part.d];
    token.classList.add('caught', `d-${part.d}`);
    token.append(make('sup', 'tag', info.icon));
    toast(`Caught: ${info.label}. ${info.explain}`);
    renderCatchControls(scene);
    if (state.caught.size === distortionCount(scene)) {
      state.phase = 'rewrite-pending';
      setTimeout(() => startRewrite(scene), ADVANCE_AFTER_CATCH_MS);
    }
  }

  function onMiss(token) {
    if (state.phase !== 'catch') return;
    token.classList.add('miss');
    setTimeout(() => token.classList.remove('miss'), MISS_FLASH_MS);
    toast('That part’s just what’s happening. Look for what’s unfair.');
  }

  // Once catching is over, the line becomes plain text again.
  function settleHarsh(p) {
    p.classList.remove('catching');
    p.querySelectorAll('.tok').forEach((span) => {
      span.removeAttribute('role');
      span.removeAttribute('tabindex');
    });
  }

  function buildOptions(scene) {
    const options = scene.rewrites.slice();
    if (scene.echoFriends) {
      FRIENDS.forEach((friend) => {
        const picked = state.chosen[friend.hero];
        if (picked && picked.echo) {
          options.push({
            id: `echo-${friend.hero}`,
            type: 'fair',
            text: picked.echo,
            from: `What you told ${friend.name}, turned around`,
          });
        }
      });
    }
    return shuffle(options);
  }

  function startRewrite(scene) {
    state.phase = 'rewrite';
    settleHarsh(state.harshLine);
    if (scene.beforeRewrite) stage(scene.beforeRewrite);
    state.options = buildOptions(scene);
    renderOptions(scene);
  }

  function renderOptions(scene) {
    dom.controls.innerHTML = '';
    dom.controls.append(make('p', 'prompt', 'Now rewrite it. Pick the line that’s fair and true.'));
    const list = make('ul', 'options');
    state.options.forEach((option) => {
      const item = make('li');
      const locked = option.needs && !hasNote(option.needs);
      const tried = state.tried.has(option.id);
      const optionButton = button('opt', null, () => chooseOption(scene, option));
      if (locked) {
        optionButton.classList.add('locked');
        optionButton.disabled = true;
        optionButton.textContent = '🔒 This rewrite needs a margin note. Look closer at the scene (✦).';
      } else {
        if (option.from) optionButton.append(make('span', 'from', option.from));
        optionButton.append(document.createTextNode(option.text));
        if (option.needs) optionButton.append(make('span', 'backed', 'Backed by a margin note'));
      }
      if (tried) {
        optionButton.classList.add('tried');
        optionButton.disabled = true;
      }
      item.append(optionButton);
      list.append(item);
    });
    dom.controls.append(list);
  }

  function chooseOption(scene, option) {
    if (state.phase !== 'rewrite') return;
    if (option.type === 'fair') {
      resolveFair(scene, option);
      return;
    }
    state.tried.add(option.id);
    addLine(option.text, 'hand attempt');
    narrate(scene.react[option.type]);
    stage(scene.react[`${option.type}Lesson`]);
    if (option.type === 'fake') wobbleWorld();
    renderOptions(scene);
  }

  function resolveFair(scene, option) {
    state.phase = 'done';
    state.chosen[scene.hero] = option;
    state.harshLine.classList.add('struck');
    addLine(option.text, 'hand rewrite');
    setWorld('open');
    narrate(option.needs ? scene.react.fairEvidence : scene.react.fair);

    const card = make('div', 'strength');
    card.append(make('p', 'strength-title', `${scene.strength.from} → ${scene.strength.to}`));
    card.append(make('p', 'strength-text', scene.strength.text));
    dom.story.append(card);
    card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    if (addNote(scene.reward)) toast(`Margin note: ${scene.reward.text}`);

    dom.controls.innerHTML = '';
    const isLast = state.sceneIndex === SCENES.length - 1;
    dom.controls.append(
      button('btn', isLast ? 'Turn the last page' : 'Next chapter →', () =>
        isLast ? showEnding() : loadScene(state.sceneIndex + 1),
      ),
    );
  }

  function showEnding() {
    dom.chapter.textContent = ENDING.chapter;
    dom.progress.textContent = '';
    dom.story.innerHTML = '';
    const leftoverClue = dom.world.querySelector('.clue');
    if (leftoverClue) leftoverClue.remove(); // nothing left to find once the story is over
    setVoice(ENDING.voice, ENDING.mood);
    const finalLine = state.chosen.you ? state.chosen.you.text : '';
    ENDING.lines.forEach((line) => {
      if (line.final) addLine(finalLine, 'hand rewrite');
      else narrate(line.text);
    });
    addLine('THE END', 'end-mark');
    stage(ENDING.afterword);

    dom.controls.innerHTML = '';
    const row = make('div', 'actions');
    row.append(button('btn', 'Play again', startGame));
    row.append(button('btn ghost', 'About this game', () => showScreen('about')));
    dom.controls.append(row);
  }

  // ---------- Wiring ----------
  $('#btn-begin').addEventListener('click', startGame);
  $('#btn-about').addEventListener('click', () => showScreen('about'));
  $('#btn-about-back').addEventListener('click', () => showScreen('title'));
})();
