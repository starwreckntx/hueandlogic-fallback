/* The bottom right corner of every page: the way into Joe's island, and his own songs, quietly. One small button turns them on and off.
   Browsers hold sound back until a visitor clicks or types, so the first song starts then.
   The song files are already quiet, because iPhones ignore a page that asks for less volume.
   Off stays off for that visitor. Nothing is sent anywhere, and nothing loads until it is about to play. */
(function () {
  if (window.__hlMusic || window.top !== window) return;
  window.__hlMusic = true;
  var SONGS = [{"name": "Morning at the Workbench", "file": "/music/morning-at-the-workbench.mp3"}, {"name": "Quietly Coming Apart", "file": "/music/quietly-coming-apart.mp3"}, {"name": "Locked in the Garden", "file": "/music/locked-in-the-garden.mp3"}, {"name": "AM Dashboard", "file": "/music/am-dashboard.mp3"}, {"name": "Candy Paint Hours", "file": "/music/candy-paint-hours.mp3"}, {"name": "Lobbying the Levers", "file": "/music/lobbying-the-levers.mp3"}, {"name": "The Late Shift in H-Town", "file": "/music/the-late-shift-in-h-town.mp3"}, {"name": "The Red Hoodie", "file": "/music/the-red-hoodie.mp3"}, {"name": "Slab Pressure", "file": "/music/slab-pressure.mp3"}];
  var LOUD = 0.9, KEY = 'hl-music', SPOT = 'hl-music-spot';
  function read(store, key) { try { return window[store].getItem(key); } catch (e) { return null; } }
  function write(store, key, value) { try { window[store].setItem(key, value); } catch (e) {} }
  var off = read('localStorage', KEY) === 'off', spot = {};
  try { spot = JSON.parse(read('sessionStorage', SPOT) || '{}') || {}; } catch (e) {}
  var at = SONGS[spot.i] ? spot.i : 0, start = spot.i === at && spot.t > 0 ? spot.t : 0;
  var song = new Audio(), fading = 0, broken = 0;
  song.preload = 'none';

  var box = document.createElement('div');
  box.id = 'hl-music';
  box.innerHTML = '<button type="button"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="say"></span></button>';
  var css = document.createElement('style');
  css.textContent = '#hl-music{position:fixed;right:16px;bottom:16px;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:35;display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none}#hl-music>*{pointer-events:auto}' +
    '#hl-music .door{display:flex;align-items:center;min-height:44px;padding:0 18px;border-radius:22px;background:#6fd9e4;color:#101520;font:700 15px/1.2 system-ui,-apple-system,sans-serif;text-decoration:none;box-shadow:0 4px 18px rgba(0,0,0,.45)}#hl-music .door:hover{background:#9be8f0}#hl-music .door:focus-visible{outline:3px solid #f4efe4;outline-offset:3px}' +
    '#hl-music .back{display:flex;align-items:center;gap:7px;min-height:44px;padding:0 18px;border-radius:22px;background:#f1e9da;color:#101520;font:700 15px/1.2 system-ui,-apple-system,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 4px 18px rgba(0,0,0,.45)}#hl-music .back:hover{background:#fff}#hl-music .back:focus-visible{outline:3px solid #6fd9e4;outline-offset:3px}' +
    '#hl-music button{display:flex;align-items:center;gap:10px;min-height:44px;min-width:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(111,217,228,.45);background:rgba(16,21,32,.88);color:#f4efe4;font:500 14px/1.2 system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '#hl-music button:hover{border-color:#6fd9e4}#hl-music button:focus-visible{outline:3px solid #6fd9e4;outline-offset:3px}' +
    '#hl-music .bars{display:flex;align-items:flex-end;gap:3px;height:16px}#hl-music i{display:block;width:3px;height:5px;background:#6fd9e4;border-radius:1px}' +
    '#hl-music.on i{animation:hlm 1.1s ease-in-out infinite alternate}#hl-music.on i:nth-child(2){animation-delay:-.5s}#hl-music.on i:nth-child(3){animation-delay:-.8s}' +
    '@keyframes hlm{from{height:4px}to{height:16px}}@media(prefers-reduced-motion:reduce){#hl-music.on i{animation:none;height:12px}}' +
    (/^\/jodo(\/|$)/.test(location.pathname) ? '@media(max-width:600px){#hl-music{left:auto;bottom:auto;right:12px;top:max(12px,env(safe-area-inset-top))}}@media(min-width:601px){#hl-music{left:260px;right:auto;bottom:auto;top:12px;flex-direction:row}}' : /^\/enter(\/|$)/.test(location.pathname) ? '#hl-music{z-index:65}@media(min-width:601px){#hl-music{bottom:64px}}' : /^\/logic\/library(\/|$)/.test(location.pathname) ? '#hl-music{z-index:65;bottom:84px}@media(max-width:600px){#hl-music{bottom:auto;top:132px}body:has([role=dialog]) #hl-music{display:none}}' : '') +
    '@media(max-width:600px){#hl-music{flex-direction:row;align-items:center}#hl-music .door,#hl-music .back{padding:0 12px}#hl-music .door .far{display:none}#hl-music .near{display:inline-block}#hl-music .near::first-letter{text-transform:uppercase}#hl-music .say{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#hl-music button{padding:0 13px}}@media print{#hl-music{display:none}}@media(max-width:760px){html,body{overflow-x:clip}main pre,main table{display:block;max-width:100%;overflow-x:auto}main code,main p,main li,main a{overflow-wrap:anywhere}}[role=dialog][aria-label="ARC chat"] h2{font-size:17px;line-height:1.3;background:none;color:#fff;-webkit-text-fill-color:#fff}';
  // The island is one press away from every page but the doors, and says so when the visitor wears a headset.
  if (location.pathname !== '/' && !/^\/jodo(\/|$)/.test(location.pathname)) {
    var door = document.createElement('a');
    door.href = '/jodo/'; door.className = 'door'; door.innerHTML = '<span class="far">Walk my&nbsp;</span><span class="near">island</span>'; door.setAttribute('aria-label', 'Walk my island');
    box.insertBefore(door, box.firstChild);
    try { if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(function (yes) { if (yes) { door.textContent = 'Enter my island in VR'; door.setAttribute('aria-label', 'Enter my island in VR'); } }, function () {}); } catch (e) {}
  }
  // And the way back to the five doors, in the same place on every page but the doors.
  if (location.pathname !== '/') {
    var back = document.createElement('a');
    back.href = '/'; back.className = 'back'; back.innerHTML = '<span aria-hidden="true">\u2190</span> Doors'; back.setAttribute('aria-label', 'Back to the doors');
    box.insertBefore(back, box.firstChild);
  }
  var button = box.querySelector('button'), say = box.querySelector('.say');
  function show() {
    var on = !song.paused && !song.ended;
    box.className = on ? 'on' : '';
    say.textContent = on ? SONGS[at].name : 'Play my music';
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', on ? 'Turn the music off. Playing ' + SONGS[at].name + ' by Joe Byram' : 'Turn the music on');
  }
  function load() { song.src = SONGS[at].file; if (start) { var t = start; start = 0; song.addEventListener('loadedmetadata', function () { try { song.currentTime = t; } catch (e) {} }, { once: true }); } }
  function rise() { cancelAnimationFrame(fading); var from = performance.now(); (function step() { var t = Math.min(1, (performance.now() - from) / 2500); song.volume = LOUD * t; if (t < 1 && !song.paused) fading = requestAnimationFrame(step); })(); }
  function play() { if (!song.src) load(); song.volume = 0; var p = song.play(); if (p && p.then) return p.then(function () { broken = 0; rise(); show(); }); rise(); show(); }
  function stop() { cancelAnimationFrame(fading); song.pause(); show(); }
  function next() { at = (at + 1) % SONGS.length; load(); }
  var EVENTS = ['pointerup', 'keydown'];
  function forget() { EVENTS.forEach(function (name) { document.removeEventListener(name, first, true); }); }
  function first(event) {
    if (box.contains(event.target)) return;
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Escape' || event.metaKey || event.ctrlKey || event.altKey)) return;
    Promise.resolve(play()).then(forget, function () {});
  }
  button.addEventListener('click', function () {
    forget();
    if (song.paused) { write('localStorage', KEY, 'on'); Promise.resolve(play()).catch(show); } else { write('localStorage', KEY, 'off'); stop(); }
  });
  song.addEventListener('ended', function () { next(); Promise.resolve(play()).catch(show); });
  song.addEventListener('pause', show); song.addEventListener('play', show);
  song.addEventListener('error', function () { broken += 1; if (broken < SONGS.length) { next(); Promise.resolve(play()).catch(show); } else show(); });
  // A film or another sound on the page comes first.
  document.addEventListener('play', function (event) { var el = event.target; if (el !== song && el && el.nodeName && (el.nodeName === 'AUDIO' || (el.nodeName === 'VIDEO' && !el.muted))) stop(); }, true);
  window.addEventListener('pagehide', function () { if (song.src) write('sessionStorage', SPOT, JSON.stringify({ i: at, t: song.currentTime })); });
  // The rooms on the island use the same player, so there is only ever one song at a time.
  window.hlPlayer = {
    songs: SONGS,
    play: function (i) { forget(); if (SONGS[i] && i !== at) { at = i; start = 0; load(); } write('localStorage', KEY, 'on'); Promise.resolve(play()).catch(show); },
    stop: function () { forget(); stop(); },
    state: function () { return { i: at, name: SONGS[at].name, playing: !song.paused && !song.ended, time: song.currentTime || 0, duration: song.duration || 0 }; }
  };
  function mount() {
    document.head.appendChild(css); document.body.appendChild(box); show();
    // ARC can lead a visitor to the right place, on every page that has ARC.
    if (!window.hlGuide && !/^\/jodo(\/|$)/.test(location.pathname)) { var guide = document.createElement('script'); guide.src = '/arc/guide.js'; document.head.appendChild(guide); }
    // The site redraws its own page once it wakes up. If the button goes with it, put it back.
    new MutationObserver(function () { if (!box.isConnected) document.body.appendChild(box); }).observe(document.body, { childList: true });
    if (off) return;
    Promise.resolve(play()).catch(function () { show(); EVENTS.forEach(function (name) { document.addEventListener(name, first, true); }); });
  }
  if (document.readyState === 'complete') mount(); else window.addEventListener('load', mount);
})();
