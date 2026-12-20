/* kids.js — ශබ්ද, ප්‍රශංසා ("හොඳයි / ඉතා හොඳයි") සහ ළමා-හිතකාමී ක්‍රියා.
   පොතේ සියලු පිටුවල සහ index.html හි භාවිත වේ. */
(function () {
  'use strict';
  var W = window;
  if (W.__kidsLoaded) return;
  W.__kidsLoaded = true;

  /* ---------- mute state (shared via localStorage) ---------- */
  function isMuted() {
    try { return localStorage.getItem('kidsMute') === '1'; } catch (e) { return !!W.__kidsMuteMem; }
  }
  function setMuted(m) {
    W.__kidsMuteMem = m;
    try { localStorage.setItem('kidsMute', m ? '1' : '0'); } catch (e) {}
  }

  /* ---------- tiny WebAudio synth ---------- */
  var ctx = null, master = null, noiseBuf = null;
  function ac() {
    if (!ctx) {
      var AC = W.AudioContext || W.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.35;
        master.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }
  function tone(freq, t0, dur, type, vol, slideTo) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    var t = c.currentTime + (t0 || 0);
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t0, dur, f0, f1, vol) {
    var c = ac(); if (!c) return;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = c.createBufferSource(); s.buffer = noiseBuf;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    var g = c.createGain();
    var t = c.currentTime + (t0 || 0);
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.4, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33];
  var pi = 0;
  var S = {
    pop: function (k) {
      var f = (typeof k === 'number') ? PENTA[k % PENTA.length] : PENTA[(pi++) % PENTA.length];
      tone(f, 0, 0.16, 'sine', 0.5);
      tone(f * 2, 0, 0.08, 'triangle', 0.15);
    },
    key: function (n) {           // keypad digits
      var f = 380 + (n % 12) * 38;
      tone(f, 0, 0.09, 'square', 0.12);
    },
    swish: function () { noise(0, 0.28, 500, 2600, 0.5); },
    good: function () {           // හොඳයි
      tone(659.25, 0, 0.14, 'triangle', 0.5);
      tone(783.99, 0.12, 0.14, 'triangle', 0.5);
      tone(1046.5, 0.24, 0.3, 'triangle', 0.55);
    },
    great: function () {          // ඉතා හොඳයි
      var n = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < n.length; i++) tone(n[i], i * 0.09, 0.22, 'triangle', 0.5);
      tone(1568, 0.5, 0.45, 'sine', 0.35);
      tone(2093, 0.58, 0.4, 'sine', 0.2);
    },
    oops: function () {           // මෘදු "නැවත උත්සහ කරමු"
      tone(392, 0, 0.18, 'sine', 0.35);
      tone(330, 0.16, 0.28, 'sine', 0.3);
    },
    fanfare: function () {
      var seq = [[523.25, 0], [523.25, 0.12], [523.25, 0.24], [698.46, 0.36], [880, 0.62], [1046.5, 0.8]];
      for (var i = 0; i < seq.length; i++) tone(seq[i][0], seq[i][1], i < 3 ? 0.1 : 0.34, 'sawtooth', 0.22);
      tone(1318.5, 0.85, 0.6, 'triangle', 0.3);
    }
  };
  function play(name, a) {
    if (isMuted()) return;
    try { S[name](a); } catch (e) {}
  }
  W.KidsSound = { play: play, isMuted: isMuted, setMuted: setMuted, unlock: ac };

  /* ---------- speech (only if a Sinhala voice really exists) ---------- */
  function speak(text) {
    if (isMuted()) return;
    try {
      var ss = W.speechSynthesis; if (!ss) return;
      var vs = ss.getVoices() || [];
      var v = null;
      for (var i = 0; i < vs.length; i++) {
        if (/^si([-_]|$)/i.test(vs[i].lang)) { v = vs[i]; break; }
      }
      if (!v) return;
      var u = new SpeechSynthesisUtterance(text);
      u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1.15;
      ss.cancel(); ss.speak(u);
    } catch (e) {}
  }
  W.KidsSpeak = speak;

  /* ---------- tap sound for every button / choice ---------- */
  var TAP = 'button,input[type=button],input[type=submit],li,[onclick],.btn,summary';
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest(TAP) : null;
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-nosound')) return;
    if (t.tagName === 'INPUT' && t.type === 'button' && /^[0-9.C-]+$/.test(t.value)) {
      var n = parseInt(t.value, 10);
      S.key && play('key', isNaN(n) ? 11 : n);
    } else play('pop');
  }, true);
  document.addEventListener('change', function (e) {
    if (e.target && e.target.tagName === 'SELECT') play('pop');
  }, true);
  ['touchstart', 'mousedown', 'keydown'].forEach(function (ev) {
    document.addEventListener(ev, function () { ac(); }, { once: true, capture: true, passive: true });
  });

  /* ---------- praise bubble (hondai / itha hondai) ---------- */
  var COLORS = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff924c'];
  var EMO = ['⭐', '✨', '🎉', '🌟', '🎈'];
  var bubble = null, hideT = null;
  function ensureStyle() {
    if (document.getElementById('kidsPraiseCss')) return;
    var st = document.createElement('style'); st.id = 'kidsPraiseCss';
    st.textContent =
      '#kidsPraise{position:fixed;left:50%;top:30%;z-index:99999;transform:translate(-50%,-50%) scale(0);' +
      'pointer-events:none;text-align:center;font-family:"Iskoola Pota","Noto Sans Sinhala","Nirmala UI",sans-serif;' +
      'font-weight:bold;color:#fff;padding:12px 26px 14px;border-radius:40px;white-space:nowrap;' +
      'border:5px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,.28);opacity:0}' +
      '#kidsPraise.show{animation:kpPop 1.5s ease forwards}' +
      '#kidsPraise .e{display:block;font-size:34px;line-height:1.1}' +
      '#kidsPraise .t{display:block;font-size:34px;text-shadow:2px 2px 0 rgba(0,0,0,.2)}' +
      '#kidsPraise.g{background:linear-gradient(135deg,#43c6ac,#2b9348)}' +
      '#kidsPraise.v{background:linear-gradient(135deg,#ff9a3c,#ff3d77)}' +
      '#kidsPraise.s{background:linear-gradient(135deg,#8e9eab,#5c7ea6)}' +
      '#kidsPraise.s .t{font-size:24px}#kidsPraise.s .e{font-size:26px}' +
      '@keyframes kpPop{0%{transform:translate(-50%,-50%) scale(0);opacity:0}' +
      '18%{transform:translate(-50%,-50%) scale(1.18);opacity:1}28%{transform:translate(-50%,-50%) scale(.96)}' +
      '36%{transform:translate(-50%,-50%) scale(1.02)}80%{transform:translate(-50%,-50%) scale(1);opacity:1}' +
      '100%{transform:translate(-50%,-62%) scale(.9);opacity:0}}' +
      '.kidsConf{position:fixed;z-index:99998;top:0;font-size:24px;pointer-events:none;animation:kcFall 1.6s ease-in forwards}' +
      '@keyframes kcFall{0%{transform:translate(0,-20px) rotate(0);opacity:1}100%{transform:translate(var(--dx),110vh) rotate(var(--rot));opacity:.9}}' +
      '#kidsAlert{position:fixed;inset:0;z-index:99999;background:rgba(40,30,90,.45);display:flex;align-items:center;justify-content:center;padding:18px}' +
      '#kidsAlert .box{background:#fff;border-radius:22px;border:5px solid #ffb703;padding:16px 16px 14px;max-width:420px;' +
      'font-size:19px;line-height:1.5;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
      '#kidsAlert button{display:block;margin:12px auto 0}';
    (document.head || document.documentElement).appendChild(st);
  }
  function confetti(n) {
    var vw = W.innerWidth || 400;
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span'); s.className = 'kidsConf';
      s.textContent = EMO[(Math.random() * EMO.length) | 0];
      s.style.left = (10 + Math.random() * (vw - 40)) + 'px';
      s.style.setProperty('--dx', ((Math.random() - 0.5) * 120) + 'px');
      s.style.setProperty('--rot', ((Math.random() - 0.5) * 540) + 'deg');
      s.style.animationDelay = (Math.random() * 0.4) + 's';
      s.style.fontSize = (16 + Math.random() * 16) + 'px';
      document.body.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2300); })(s);
    }
  }
  function showBubble(kind, emoji, text) {
    if (!document.body) return;
    ensureStyle();
    if (!bubble) {
      bubble = document.createElement('div'); bubble.id = 'kidsPraise';
      document.body.appendChild(bubble);
    }
    bubble.className = '';
    void bubble.offsetWidth;                      // restart animation
    bubble.innerHTML = '<span class="e">' + emoji + '</span><span class="t">' + text + '</span>';
    bubble.className = kind + ' show';
    clearTimeout(hideT);
    hideT = setTimeout(function () { bubble.className = ''; }, 1600);
  }
  var streak = 0;
  function praise(level) {
    if (level === 'great') {
      showBubble('v', '🌟🌟🌟', 'ඉතා හොඳයි!');
      play('great'); confetti(18); speak('ඉතා හොඳයි');
    } else if (level === 'good') {
      showBubble('g', '⭐', 'හොඳයි!');
      play('good'); confetti(8); speak('හොඳයි');
    } else {
      showBubble('s', '💪', 'නැවත උත්සහ කරමු!');
      play('oops');
    }
    try { if (level !== 'try' && navigator.vibrate) navigator.vibrate(25); } catch (e) {}
  }
  W.KidsPraise = praise;

  /* ---------- detect right / wrong marks drawn by the exercises ----------
     Every exercise draws ✓ or ✗ with katex.render(...). We watch those calls. */
  var OKRE = /^\s*(\\(large|Large|LARGE))?\s*(\\color\{[^}]*\})?\s*\\checkmark\s*$/;
  var BADRE = /^\s*(\\(large|Large|LARGE))?\s*(\\color\{[^}]*\})?\s*\\times\s*$/;
  var batch = { ok: 0, bad: 0, t: null }, finalAt = 0;
  function flush() {
    var ok = batch.ok, bad = batch.bad;
    batch.ok = 0; batch.bad = 0; batch.t = null;
    if (Date.now() - finalAt < 900) return;       // final score message takes over
    if (ok > 0 && bad === 0) {
      praise((ok >= 2 || streak >= 1) ? 'great' : 'good');
      streak++;
    } else if (ok > 0 && ok >= bad) {
      praise('good'); streak = 0;
    } else {
      streak = 0; praise('try');
    }
  }
  function mark(isOk) {
    if (isOk) batch.ok++; else batch.bad++;
    clearTimeout(batch.t);
    batch.t = setTimeout(flush, 140);
  }
  function hookKatex() {
    var k = W.katex;
    if (!k || !k.render || k.__kids) return !!(k && k.__kids);
    var orig = k.render;
    k.render = function (tex) {
      try {
        if (typeof tex === 'string' && tex.length < 80) {
          if (OKRE.test(tex)) mark(true);
          else if (BADRE.test(tex)) mark(false);
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    k.__kids = true;
    return true;
  }
  hookKatex();

  /* ---------- final score messages (page's own "msg" element) ---------- */
  var lastMsg = '';
  function checkMsg() {
    var m = document.getElementById('msg');
    if (!m) return;
    var t = (m.textContent || '').trim();
    if (t === lastMsg) return;
    lastMsg = t;
    if (!t) return;
    finalAt = Date.now();
    clearTimeout(batch.t); batch.ok = 0; batch.bad = 0;
    if (t.indexOf('ඉතා හොඳයි') >= 0) { showBubble('v', '🏆', 'ඉතා හොඳයි!'); play('fanfare'); confetti(26); speak('ඉතා හොඳයි'); }
    else if (t.indexOf('හොඳයි') >= 0) { showBubble('g', '👏', 'හොඳයි!'); play('good'); confetti(12); speak('හොඳයි'); }
    else { showBubble('s', '💪', 'නැවත උත්සහ කරමු!'); play('oops'); }
  }
  function startObserver() {
    if (!W.MutationObserver || !document.body) return;
    new MutationObserver(checkMsg).observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  /* ---------- friendly alert() ---------- */
  W.alert = function (msg) {
    ensureStyle();
    var o = document.createElement('div'); o.id = 'kidsAlert';
    o.innerHTML = '<div class="box"><div>💡 ' + String(msg).replace(/</g, '&lt;') + '</div><button>හරි</button></div>';
    o.querySelector('button').onclick = function () { o.parentNode.removeChild(o); };
    document.body.appendChild(o);
  };

  /* ---------- logarithm table windows -> in-book overlay ---------- */
  function toolName(url) {
    var m = String(url || '').match(/([^\/\\]+\.html)/i);
    return m ? m[1] : null;
  }
  function openTool(url) {
    var n = toolName(url);
    try {
      if (W.parent && W.parent !== W && typeof W.parent.openTool === 'function') { W.parent.openTool(n); return; }
    } catch (e) {}
    if (n) W.location.href = n;   // standalone fallback
  }
  if (W.parent !== W) {
    W.showModalDialog = function (url) { openTool(url); return Promise.resolve(); };
    var _open = W.open;
    W.open = function (url) {
      var n = toolName(url);
      if (n && /^log/i.test(n)) { openTool(n); return null; }
      return _open ? _open.apply(W, arguments) : null;
    };
  }

  function boot() {
    ensureStyle();
    hookKatex();
    startObserver();
    try { if (W.speechSynthesis) W.speechSynthesis.getVoices(); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  W.addEventListener('load', hookKatex);
})();
