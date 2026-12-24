/* ARC can take a visitor to the right place again, and light up the part they asked about.
   ARC only ever writes words. This page decides where those words may lead, from the fixed list below, so nothing ARC says can send anyone elsewhere.
   The question is kept in this browser tab only until the visitor arrives. Nothing extra is sent anywhere. */
(function () {
  if (window.hlGuide || window.top !== window) return;
  var PLACES = {
    '/': ['the doors', null], '/home/': ['the website', 'website'], '/services': ['Services', 'website'], '/contact': ['Contact', 'website'], '/about': ['About', 'website'], '/projects': ['Projects', 'website'],
    '/hue': ['Hue', 'hue'], '/code': ['Code Viz', 'website'], '/synthesis': ['Synthesis', 'website'], '/sentinel': ['Sentinel', 'website'], '/apps': ['AI Apps', 'website'],
    '/logic': ['Logic', 'logic'], '/logic/assessment': ['the AI assessment', 'logic'], '/logic/library': ['the library', 'logic'], '/articles': ['Articles', 'website'], '/articles/swarm-response-sop': ['the article', 'logic'], '/research': ['Research', 'logic'], '/irp-core': ['the IRP page', 'logic'],
    '/jodo/?go=intel': ['Intel', 'intel'], '/jodo/?go=library': ['the Intel library', 'intel'], '/jodo/?go=video': ['the video room', 'intel'], '/jodo/?go=music': ['the music room', 'intel'], '/jodo/?go=art': ['the art gallery', 'intel'], '/jodo/?go=live': ['the live display', 'intel'], '/jodo/': ['Jodo', 'intel'], '/jodo/beta/': ['the Jodo beta', 'intel'], '/agent': ['the LLMs door', 'llms'], '/llms.txt': ['llms.txt', 'llms'], '/privacy': ['Privacy', 'website'], '/terms': ['Terms', 'website']
  };
  var NAMES = [[/\bcontact (page|form)\b/i, '/contact'], [/\bHUE\b/, '/hue'], [/\b(logic|article) library\b/i, '/logic/library'], [/\bLOGIC\b/, '/logic'], [/\bSENTINEL\b/, '/sentinel'], [/\bvideo room\b/i, '/jodo/?go=video'], [/\bmusic room\b/i, '/jodo/?go=music'], [/\bart gallery\b/i, '/jodo/?go=art'], [/\bINTEL\b/, '/jodo/?go=intel'], [/\bSYNTHESIS\b/, '/synthesis'], [/\bJodo\b/, '/jodo/'], [/\bservices page\b/i, '/services'], [/\bresearch page\b/i, '/research'], [/\babout page\b/i, '/about'], [/\bprojects page\b/i, '/projects'], [/\bLLMs door\b/i, '/agent'], [/\bwebsite door\b/i, '/home/']];
  var KEY = 'arc-trip', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function known(path) { if (PLACES[path]) return path; var bare = path.replace(/\/+$/, ''); return PLACES[bare] ? bare : PLACES[bare + '/'] ? bare + '/' : null; }
  /** The first place in ARC's words that is on the list. */
  function pick(reply, asked) {
    var m, re = /https:\/\/(?:www\.)?hueandlogic\.com([^\s"'<>)\]]*)/g;
    while ((m = re.exec(reply))) { var p = known(m[1].replace(/[.,;:!]+$/, '').replace(/\?$/, '') || '/'); if (p) return { path: p, name: PLACES[p][0], door: PLACES[p][1] }; }
    // No address: go by the name. Asked to be taken, the first place named is the one meant. Otherwise only when just one is named.
    var said = NAMES.map(function (d) { var at = reply.search(d[0]); return { at: at, path: d[1] }; }).filter(function (d) { return d.at >= 0; }).sort(function (x, y) { return x.at - y.at; });
    if (!said.length || (said.length > 1 && !wants(asked || ''))) return null;
    return { path: said[0].path, name: PLACES[said[0].path][0], door: PLACES[said[0].path][1] };
  }
  /** Did the visitor ask to be moved, or only ask a question? */
  function wants(asked) { return /\b(take|bring|lead|send|walk|show|guide)\s+(me|us)\b|\b(go|get|jump|navigate)\s+(me\s+)?to\b|\bopen\b|\bwhere\s+(is|are|do|can|would)\b|\bpull up\b/i.test(asked); }
  function remember(asked, place) { try { sessionStorage.setItem(KEY, JSON.stringify({ asked: String(asked).slice(0, 400), path: place.path, at: Date.now() })); } catch (e) {} }
  var api = window.hlGuide = { pick: pick, wants: wants, remember: remember, places: PLACES };
  if (location.pathname === '/' || /^\/jodo(\/|$)/.test(location.pathname)) return; // Those two have their own ARC.

  var css = document.createElement('style');
  css.textContent = '#arc-guide{position:fixed;z-index:120;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);width:min(520px,calc(100vw - 24px));display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;padding:12px 14px;border-radius:16px;background:#0b100f;border:1px solid #39d5c0;color:#ece7dd;font:500 15px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}#arc-guide p{flex:1 1 190px;margin:0}@media(max-width:600px){#arc-guide p{flex-basis:100%}}#arc-guide button{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid rgba(236,231,221,.4);background:transparent;color:#ece7dd;font:600 14px/1 system-ui,-apple-system,sans-serif;cursor:pointer}#arc-guide button.main{background:#39d5c0;border-color:#39d5c0;color:#0b100f}#arc-guide button:focus-visible{outline:3px solid #ece7dd;outline-offset:2px}' +
    '#arc-light{position:absolute;z-index:110;pointer-events:none;border-radius:18px;box-shadow:0 0 0 3px #39d5c0,0 0 44px 8px rgba(57,213,192,.55),0 0 0 200vmax rgba(4,7,7,.66);opacity:0;transition:opacity ' + (calm ? '0s' : '.5s') + '}#arc-light.on{opacity:1}@media print{#arc-guide,#arc-light{display:none}}';
  var card, timer = 0, light;
  function shut() { clearTimeout(timer); if (card) card.remove(); card = null; }
  function tell(text, buttons) {
    shut(); if (!css.isConnected) document.head.appendChild(css);
    card = document.createElement('div'); card.id = 'arc-guide'; card.setAttribute('role', 'status');
    var p = document.createElement('p'); p.textContent = text; card.appendChild(p);
    buttons.forEach(function (b) { var k = document.createElement('button'); k.type = 'button'; k.textContent = b[0]; if (b[2]) k.className = 'main'; k.addEventListener('click', b[1]); card.appendChild(k); });
    document.body.appendChild(card);
  }
  var DULL = ' about above after again also and any are area arc ask back because been but can could did does doing each find for from get give going guide have help here how info into its just know lead like long look looking main make many maybe more most much need next not now off one only open other our out over page part people please pull right see send should show site some something such take tell than thank that the their them then there they thing this through under us use very walk want was website were what when where which while who why will with work would you your ';
  function terms(t) { var out = {}; (String(t).toLowerCase().match(/[a-z]{3,}/g) || []).forEach(function (w) { if (DULL.indexOf(' ' + w + ' ') < 0) out[w.replace(/(ings?|ed|ies|es|s)$/, '')] = 1; }); return Object.keys(out).filter(function (w) { return w.length > 2; }); }
  /** The part of this page that speaks most about what was asked. */
  function best(asked) {
    var want = terms(asked), top = null; if (!want.length) return null;
    (document.querySelector('main') || document.body).querySelectorAll('h1,h2,h3').forEach(function (h) {
      if (h.closest('nav,footer,#arc-guide,[role=dialog]') || !h.offsetParent) return;
      var box = h.closest('article,li,section') || h.parentElement, head = h.textContent.toLowerCase(), body = box.textContent.toLowerCase().slice(0, 1600), score = 0;
      want.forEach(function (w) { if (head.indexOf(w) >= 0) score += 3; else if (body.indexOf(w) >= 0) score += 1; });
      if (score > 0 && (!top || score > top.score)) top = { score: score, box: box, head: h };
    });
    return top && top.score >= Math.min(2, want.length) ? top : null;
  }
  function dark() { if (light) { var l = light; light = null; l.classList.remove('on'); setTimeout(function () { l.remove(); }, 600); } }
  function spotlight(found) {
    dark(); if (!css.isConnected) document.head.appendChild(css);
    var el = found.box.getBoundingClientRect().height > innerHeight * .85 ? found.head : found.box;
    el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    setTimeout(function () {
      var r = el.getBoundingClientRect(); light = document.createElement('div'); light.id = 'arc-light'; light.setAttribute('aria-hidden', 'true');
      light.style.cssText = 'left:' + (r.left + scrollX - 12) + 'px;top:' + (r.top + scrollY - 12) + 'px;width:' + (r.width + 24) + 'px;height:' + (r.height + 24) + 'px';
      document.body.appendChild(light); requestAnimationFrame(function () { if (light) light.classList.add('on'); });
      setTimeout(function () { ['pointerdown', 'wheel', 'keydown', 'touchmove'].forEach(function (n) { addEventListener(n, dark, { once: true, passive: true }); }); }, 300);
      setTimeout(dark, 6000);
    }, calm ? 60 : 750);
    return found.head.innerText.trim().replace(/\s+/g, ' ').slice(0, 70);
  }
  function here(path) { return location.pathname.replace(/\/+$/, '') === path.split('?')[0].replace(/\/+$/, ''); }
  function go(asked, place) { remember(asked, place); location.href = place.path; }
  api.answer = function (asked, reply) {
    var place = pick(reply, asked), asks = wants(asked);
    if (!place || here(place.path)) { if (place || asks) { var f = best(asked); if (f) tell('ARC lit up "' + spotlight(f) + '".', [['Close', shut]]); } return; }
    if (asks) { tell('ARC is taking you to ' + place.name + '.', [['Stay here', shut]]); timer = setTimeout(function () { go(asked, place); }, 2600); }
    else tell('ARC can take you to ' + place.name + '.', [['Take me there', function () { go(asked, place); }, true], ['No thanks', shut]]);
  };
  // Listen to ARC's own answers on this page.
  var real = window.fetch;
  window.fetch = function (input, init) {
    var out = real.apply(this, arguments);
    try {
      if (/\/api\/arc\/chat$/.test(typeof input === 'string' ? input : input.url) && init && init.body) {
        var list = JSON.parse(init.body).messages, asked = list[list.length - 1].content;
        out.then(function (r) { return r.ok ? r.clone().json() : null; }).then(function (b) { if (b && b.ok && b.reply) api.answer(asked, b.reply); }).catch(function () {});
      }
    } catch (e) {}
    return out;
  };
  // Arriving with ARC: light up the part that was asked for.
  function arrive() {
    var trip = null; try { trip = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (e) {}
    if (!trip || Date.now() - trip.at > 60000 || !here(trip.path)) return;
    setTimeout(function () { var f = best(trip.asked), lit = f && spotlight(f); tell(lit ? 'ARC brought you here and lit up "' + lit + '".' : 'ARC brought you here.', [['Back to the doors', function () { location.href = '/'; }], ['Close', shut]]); }, 1200);
  }
  // Someone who came in by another page than the doors hears about Jodo there, once a visit. Not where they came to write or to read terms.
  function pitch() {
    if (card || document.querySelector('[role=dialog]') || /^\/(contact|privacy|terms|agent|handshake)(\/|$)/.test(location.pathname)) return;
    try { if (sessionStorage.getItem('arc-pitch')) return; sessionStorage.setItem('arc-pitch', '1'); } catch (e) { return; }
    tell('Real quick, I gotta tell you about Jodo. Imagine all your infrastructure and services, physical and virtual, managed locally, with the true state of every system in front of you. You walk in, and start your business on your own, with this as your anchor.', [['Show me', function () { location.href = '/jodo/'; }, true], ['Not now', shut]]);
  }
  setTimeout(pitch, 7000);
  if (document.readyState === 'complete') arrive(); else addEventListener('load', arrive);
})();
