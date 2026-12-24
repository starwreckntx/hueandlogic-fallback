/* The front page: five doors, and ARC at the threshold. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DOORS = [
    { key: 'hue', label: 'HUE', tagline: 'Creative work', href: '/hue', color: 0xff8a3d, back: 0xd6336c, kind: 0, wide: [-6.35, 0, -.5, .5], tall: [-2.7, 0, -1, .16] },
    { key: 'logic', label: 'LOGIC', tagline: 'Engineering & AI', href: '/logic', color: 0x39d5c0, back: 0x1b4f4a, kind: 1, wide: [-3.2, 0, -1.8, .24], tall: [2.7, 0, -1, -.16] },
    { key: 'website', label: 'WEBSITE', tagline: 'Services & contact', href: '/home/', color: 0xf0c465, back: 0x4a3010, kind: 2, wide: [0, 0, -2.4, 0], tall: [0, 5.05, -1.4, 0] },
    { key: 'intel', label: 'INTEL', tagline: 'Read, watch, listen', href: '/jodo/?go=intel', color: 0xa78bfa, back: 0x2f2466, kind: 1, wide: [3.2, 0, -1.8, -.24], tall: [-2.7, 5.05, -1, .16] },
    { key: 'llms', label: 'LLMs', tagline: 'For AI models', href: '/agent', color: 0x7ee787, back: 0x0c3a1c, kind: 3, wide: [6.35, 0, -.5, -.5], tall: [2.7, 5.05, -1, -.16] }
  ];

  var by = {}; DOORS.forEach(function (d) { by[d.key] = d; });
  var engine = null, leaving = false, lit = null, state = window.__front = { mode: 'flat', door: null };
  function hex(n) { return '#' + n.toString(16).padStart(6, '0'); }
  function show(key) { lit = key; state.door = key; if (engine) engine.arc('idle', key); }
  function through(key, href) {
    if (leaving) return; leaving = true; href = href || by[key].href;
    var wash = $('wash'); wash.style.background = 'color-mix(in srgb,' + hex(by[key].color) + ' 40%,#0b100f)';
    if (!engine || calm) { location.href = href; return; }
    setTimeout(function () { wash.classList.add('on'); }, 420);
    Promise.race([engine.enterDoor(key), new Promise(function (r) { setTimeout(r, 1200); })]).then(function () { location.href = href; });
  }
  addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });
  document.querySelectorAll('#doors a').forEach(function (a) {
    var key = a.dataset.door;
    a.addEventListener('focus', function () { show(key); }); a.addEventListener('blur', function () { show(null); });
    a.addEventListener('click', function (e) { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); through(key); });
  });

  // ---- the scene: the studio's own, run without the rest of its page
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function start() {
    try { var t = document.createElement('canvas'); if (!(t.getContext('webgl2') || t.getContext('webgl'))) return; } catch (e) { return; }
    var parts = self.webpackChunk_N_E = self.webpackChunk_N_E || [], V = document.currentScript;
    Promise.all([load('/_next/static/chunks/ec711b75.113112040d112562.js'), load('/front/scene.js')]).then(function () {
      var defs = {}, made = {}; parts.forEach(function (p) { Object.assign(defs, p[1]); });
      made[775] = { exports: { iB: DOORS, V1: [{ kind: 'art', src: '/gallery/art/two-dogs.jpg', title: '', medium: '', aspect: 1 }], WG: [], Gy: { src: '/gallery/mark/hl-mark.webp', aspect: 1040 / 740 }, MF: { ink: 725007, ink2: 1054485, teal: 3790272, ember: 0xff8a3d, bone: 0xece7dd } } };
      function need(id) { if (made[id]) return made[id].exports; var m = made[id] = { exports: {} }; defs[id](m, m.exports, need); return m.exports; }
      need.r = function () {}; need.d = function (e, d) { for (var k in d) Object.defineProperty(e, k, { enumerable: true, get: d[k] }); };
      engine = need(3106).createEngine($('scene'), {
        onStage: function () {}, onExhibit: function () {}, onDoor: function (key) { through(key); }, onHover: function (key) { if (key !== lit && !leaving && !state.held) show(key || null); },
        onLost: function () { engine = null; state.mode = 'flat'; body.classList.remove('scene'); }
      }, { calm: calm, start: 'doors', paused: calm, fonts: { serif: 'Doorserif, Georgia, serif', mono: 'Doormono, monospace' } });
      body.classList.add('scene'); state.mode = 'scene'; paint();
      document.addEventListener('visibilitychange', function () { if (engine) engine.setActive(!document.hidden); });
    }).catch(function (e) { state.error = String(e); });
  }
  var paused = calm, pause = $('pause');
  function paint() { pause.textContent = paused ? 'Play motion' : 'Pause motion'; pause.setAttribute('aria-pressed', String(paused)); if (engine) engine.setPaused(paused); }
  pause.addEventListener('click', function () { paused = !paused; paint(); });
  addEventListener('keydown', function (e) { if (!engine || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') engine.look(e.key === 'ArrowRight' ? 1 : -1); });
  // The label pictures need the fonts first.
  Promise.race([Promise.all([document.fonts.load('300 40px Doorserif'), document.fonts.load('400 20px Doormono')]), new Promise(function (r) { setTimeout(r, 1500); })]).then(start, start);

  // ---- ARC, who keeps the doors
  var form = $('arc'), input = $('ask'), says = $('says'), acts = $('acts'), told = [], busy = false, timer = 0;
  function button(label, main, f) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'main'; b.addEventListener('click', f); acts.appendChild(b); return b; }
  function clear() { clearTimeout(timer); acts.textContent = ''; state.held = false; show(null); }
  function lead(asked, reply) {
    var place = window.hlGuide && hlGuide.pick(reply, asked); if (!place || !place.door) return;
    var door = by[place.door]; state.held = true; show(place.door); state.place = place.path;
    function go() { hlGuide.remember(asked, place); through(place.door, place.path); }
    var words = place.path === door.href || place.path + '/' === door.href ? 'Go through the ' + door.label.replace(/^[A-Z]+$/, function (w) { return w[0] + w.slice(1).toLowerCase(); }) + ' door' : 'Take me to ' + place.name;
    if (hlGuide.wants(asked)) { button('Taking you there', true, go); button('Stay here', false, clear); timer = setTimeout(go, 3200); }
    else button(words, true, go);
  }
  // ARC speaks first, once a visit: a word about Jodo. It is written here, so nothing is sent and nobody waits.
  var PITCH = ['Real quick, I gotta tell you about Jodo.', 'Imagine all your infrastructure and services, physical and virtual, managed locally, with the true state of every system in front of you.', 'You walk in, and you start your business on your own, with this as your anchor.'];
  function pitched() { try { if (sessionStorage.getItem('arc-pitch')) return true; sessionStorage.setItem('arc-pitch', '1'); } catch (e) {} return false; }
  var beats = [];
  function hush() { beats.forEach(clearTimeout); beats = []; }
  function pitch() {
    if (busy || leaving || told.length || input.value || pitched()) return;
    clear(); says.textContent = ''; body.classList.add('talking'); state.held = true; show('intel'); state.pitch = true;
    PITCH.forEach(function (line, i) { beats.push(setTimeout(function () { var s = document.createElement('span'); s.className = 'beat'; s.textContent = (i ? ' ' : '') + line; says.appendChild(s); }, calm ? 0 : i * 1500)); });
    beats.push(setTimeout(function () {
      button('Show me', true, function () { through('intel', '/jodo/'); });
      button('Not now', false, function () { clear(); says.textContent = ''; body.classList.remove('talking'); input.focus({ preventScroll: true }); });
    }, calm ? 0 : 1500));
    // If they ask about it next, ARC knows what it just said.
    told = [{ role: 'user', content: 'I just walked in.' }, { role: 'assistant', content: PITCH.join(' ') + ' It is in testing. The demo is at https://www.hueandlogic.com/jodo/' }];
  }
  setTimeout(pitch, 2800);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var text = input.value.trim(); if (!text || busy) return;
    hush(); busy = true; clear(); says.textContent = 'ARC is thinking.'; body.classList.add('talking'); if (engine) engine.arc('thinking', null);
    var stop = new AbortController(), late = setTimeout(function () { stop.abort(); }, 25000);
    var list = told.concat([{ role: 'user', content: text.slice(0, 2000) }]);
    fetch('https://api.hueandlogic.com/api/arc/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: list }), signal: stop.signal, cache: 'no-store', credentials: 'omit', redirect: 'error' })
      .then(function (r) { return r.json().then(function (b) { return { ok: r.ok && b.ok, reply: String(b.reply || '').trim() }; }); })
      .then(function (b) {
        if (engine) engine.arc('idle', null); if (!b.reply) throw 0;
        says.textContent = b.reply.replace(/\s*https:\/\/(?:www\.)?hueandlogic\.com[^\s]*/g, function (u) { var p = window.hlGuide && hlGuide.pick(u.trim()); return p ? ' ' + p.name + (/[.,;:!]$/.test(u) ? u.slice(-1) : '') : u; }); says.scrollTop = 0;
        if (b.ok) { told = list.concat([{ role: 'assistant', content: b.reply }]).slice(-8); input.value = ''; lead(text, b.reply); }
      })
      .catch(function () { if (engine) engine.arc('offline', null); says.textContent = 'ARC is not answering right now. The doors still open.'; })
      .then(function () { busy = false; clearTimeout(late); });
  });
})();
