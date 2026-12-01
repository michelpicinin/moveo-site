/* MOVEO Weihnachtszeit 2026 — leiser Schneefall + kleiner Gruß.
   Komplett eigenständig (bringt sein CSS selbst mit).
   ENTFERNEN: diese Datei löschen und auf jeder Seite die Zeile
     <script src="../assets/winter.js?..." defer></script>
   (markiert mit <!-- Weihnachtszeit ... -->) herausnehmen.
   Schaltet sich nach dem 6. Januar 2027 ohnehin von selbst ab. */
(function () {
  if (new Date() > new Date(2027, 0, 7)) return;

  var lang = (document.documentElement.lang || 'de').slice(0, 2);
  var T = {
    de: { text: 'Frohe Weihnachtszeit wünscht das MOVEO‑Team', close: 'Gruß schließen' },
    fr: { text: 'Joyeuses fêtes de toute l’équipe MOVEO', close: 'Fermer le message' },
    en: { text: 'Season’s greetings from the MOVEO team', close: 'Close message' }
  };
  var t = T[lang] || T.de;
  var KEY = 'moveo_xmas_2026_closed';

  var css =
    '.xmas-note{display:flex;align-items:center;justify-content:center;gap:10px;' +
    'background:var(--sage-deep,#5f6c56);color:#fff;font-size:13px;font-weight:400;' +
    'letter-spacing:.03em;line-height:1.4;padding:7px 44px;position:relative;text-align:center}' +
    '.xmas-note svg{flex:none;opacity:.85}' +
    '.xmas-note button{position:absolute;right:10px;top:50%;transform:translateY(-50%);' +
    'background:none;border:0;color:inherit;font:inherit;font-size:18px;line-height:1;' +
    'width:30px;height:30px;cursor:pointer;opacity:.75;border-radius:2px}' +
    '.xmas-note button:hover,.xmas-note button:focus-visible{opacity:1;background:rgba(255,255,255,.12)}' +
    '.xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:900}' +
    '@media (max-width:560px){.xmas-note{font-size:12px;letter-spacing:.01em;padding:6px 36px}.xmas-note svg{display:none}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---- Gruß ---- */
  function closed() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function addNote() {
    if (closed()) return;
    var note = document.createElement('div');
    note.className = 'xmas-note';
    note.setAttribute('role', 'note');
    note.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
      '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/></svg>' +
      '<span></span><button type="button">&times;</button>';
    note.querySelector('span').textContent = t.text;
    var b = note.querySelector('button');
    b.setAttribute('aria-label', t.close);
    b.addEventListener('click', function () {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      note.remove();
    });
    document.body.insertBefore(note, document.body.firstChild);
  }

  /* ---- Schnee ---- */
  function addSnow() {
    var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq && mq.matches) return;
    var c = document.createElement('canvas');
    c.className = 'xmas-snow';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d');
    if (!ctx) return;
    var W, H, dpr, flakes = [], raf = null, last = 0;

    function count() { return W < 600 ? 28 : 55; }
    function flake(top) {
      return {
        x: Math.random() * W,
        y: top ? -10 : Math.random() * H,
        r: 1.6 + Math.random() * 2.6,
        s: 18 + Math.random() * 30,          /* Fallgeschwindigkeit px/s */
        d: Math.random() * Math.PI * 2,       /* Phase fürs Schaukeln */
        a: 0.6 + Math.random() * 0.35
      };
    }
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = count();
      while (flakes.length < n) flakes.push(flake(false));
      flakes.length = n;
    }
    function frame(ts) {
      var dt = last ? Math.min((ts - last) / 1000, 0.05) : 0;
      last = ts;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s * dt;
        f.d += dt * 0.8;
        var x = f.x + Math.sin(f.d) * 12;
        if (f.y > H + 10) { flakes[i] = flake(true); continue; }
        /* hellgrau-salbeifarben mit weißem Kern: sichtbar auf hellem Papier und auf Fotos */
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(138,154,130,' + (f.a * 0.9) + ')';
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

    size();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    if (mq && mq.addEventListener) mq.addEventListener('change', function (e) {
      if (e.matches) { stop(); c.remove(); }
    });
    start();
  }

  function init() { addNote(); addSnow(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
