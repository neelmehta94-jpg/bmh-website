/* Soft background bansuri. Browsers block sound until the visitor interacts,
   so the track starts on the first tap/click/key and can be muted any time.
   Track: "Indian Bansuri Flute Tarana Raga" by Boopul, Pixabay Content License. */
(function () {
  var KEY = 'bmh-music', VOL = 0.15;
  var muted = false;
  try { muted = localStorage.getItem(KEY) === 'off'; } catch (e) {}
  var a = new Audio('bansuri.mp3?v=2026121901');
  a.loop = true; a.preload = 'none'; a.volume = 0;
  var started = false, fadeT;

  var b = document.createElement('button');
  b.type = 'button';
  var bottom = (document.currentScript && document.currentScript.getAttribute('data-bottom')) || '20px';
  b.style.cssText = 'position:fixed;left:18px;bottom:' + bottom + ';z-index:70;display:flex;align-items:center;gap:8px;' +
    'padding:9px 14px;border-radius:999px;border:1px solid rgba(189,154,99,.55);background:rgba(9,29,56,.88);' +
    'color:#f3efe6;font:500 12px/1 Jost,sans-serif;letter-spacing:.08em;cursor:pointer;backdrop-filter:blur(6px);' +
    '-webkit-backdrop-filter:blur(6px);box-shadow:0 6px 20px rgba(9,29,56,.25);';

  function label() {
    var on = started && !a.paused;
    var ic = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#bd9a63" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" fill="#bd9a63"/>' +
      (on ? '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>' : '<path d="m16 9 6 6"/><path d="m22 9-6 6"/>') + '</svg>';
    b.innerHTML = ic +
      '<span>' + (on ? 'Sound on' : 'Sound off') + '</span>';
    b.setAttribute('aria-label', on ? 'Mute background music' : 'Play background music');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function fadeTo(v, done) {
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      var d = v - a.volume;
      if (Math.abs(d) < 0.01) { a.volume = v; clearInterval(fadeT); if (done) done(); return; }
      a.volume = Math.max(0, Math.min(1, a.volume + d * 0.15 + (d > 0 ? 0.002 : -0.002)));
    }, 60);
  }
  function play() {
    started = true;
    var p = a.play();
    if (p && p.then) p.then(function () { fadeTo(VOL); label(); }, label); else { fadeTo(VOL); label(); }
  }
  function stop() { fadeTo(0, function () { a.pause(); label(); }); }

  b.addEventListener('click', function (e) {
    e.stopPropagation();
    if (started && !a.paused) { muted = true; stop(); } else { muted = false; play(); }
    try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch (x) {}
  });
  function first() {
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { window.removeEventListener(t, first, true); });
    if (!muted && !started) play();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (t) { window.addEventListener(t, first, true); });
  document.addEventListener('visibilitychange', function () {
    if (!started || muted) return;
    if (document.hidden) a.pause(); else a.play().catch(function () {});
  });
  label();
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener('DOMContentLoaded', r); }))
    .then(function () { document.body.appendChild(b); });
})();
