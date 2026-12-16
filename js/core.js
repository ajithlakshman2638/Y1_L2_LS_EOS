/* ==========================================================
   core.js – helpers, state, scoring, LMS adapter, sound,
   voice-over, drag & drop, stage scaling.
   Adapted from the sample festival project.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App = window.App || {};
  App.IMG = 'Assets/Images/';

  /* ---------- tiny DOM helpers ---------- */
  App.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  App.esc = function (s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };
  var ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path class="fill" d="M12 2.8l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.8l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4"/><path d="M4 3.5v4.8h4.8"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12m0-1V4a1.5 1.5 0 0 1 3 0v7m0-.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-1.6-6-4l-2-3.5a1.5 1.5 0 0 1 2.6-1.5L8 13"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>'
  };
  App.icon = function (name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  };
  /* image with a graceful fallback block if an asset is missing */
  App.img = function (src, alt, cls) {
    return '<img class="' + (cls || '') + '" src="' + App.IMG + src + '" alt="' + App.esc(alt || '') + '" draggable="false" onerror="this.classList.add(\'is-missing\')">';
  };

  /* ---------- seeded shuffle (same approach as the original) ---------- */
  function hashSeed(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; };
  }
  function mulberry32(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
  }
  App.order = function (q, n) {
    var idx = []; for (var i = 0; i < n; i++) idx.push(i);
    if (q.lockOptionOrder) return idx;
    var s = App.State.get();
    var rng = mulberry32(hashSeed(s.learnerId + ':' + s.attemptId + ':' + window.CONTENT.eosId + ':' + q.id)());
    for (var j = idx.length - 1; j > 0; j--) { var k = Math.floor(rng() * (j + 1)); var t = idx[j]; idx[j] = idx[k]; idx[k] = t; }
    return idx;
  };

  /* ---------- state (saved so a refresh resumes where the learner was) ---------- */
  var KEY = 'ulipsu.L2LS_EOS.v2';
  var listeners = [];
  function fresh(muted, practice) {
    return { learnerId: 'LEARNER_L2_DEMO', attemptId: uuid(), startedAt: new Date().toISOString(), submittedAt: null,
      step: 0, answers: {}, locked: {}, badges: [], submitted: false, practice: !!practice, muted: !!muted };
  }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && v.attemptId && v.answers ? v : null; } catch (e) { return null; } }
  var state = load() || fresh(false, false);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked: play without resume */ } }
  App.State = {
    get: function () { return state; },
    save: save,
    answer: function (id) { return state.answers[id]; },
    setAnswer: function (id, val) { if (state.locked[id]) return; state.answers[id] = val; save(); listeners.forEach(function (f) { f(); }); },
    lock: function (id) { state.locked[id] = true; save(); },
    onChange: function (f) { listeners.push(f); },
    /* once a first attempt has been submitted, every later play is practice and is never sent to the LMS */
    resetAll: function () { state = fresh(state.muted, state.practice || state.submitted); save(); }
  };

  /* response is complete enough to lock in */
  App.isValid = function (q, a) {
    if (!Array.isArray(a)) return false;
    if (q.type === 'single') return a.length === 1;
    if (q.type === 'multi') return a.length === q.need;
    return a.length === q.options.length && a.every(function (v) { return typeof v === 'number'; });
  };

  /* ---------- scoring: 1 point per item, exact keyed response ---------- */
  App.isCorrect = function (q, a) {
    if (!App.isValid(q, a)) return false;
    var x = a.slice(), k = q.correct.slice();
    if (q.type !== 'sort') { x.sort(); k.sort(); }
    return x.length === k.length && x.every(function (v, i) { return v === k[i]; });
  };
  App.responseText = function (q, a) {
    if (!Array.isArray(a) || !a.length) return 'No response';
    if (q.type === 'sort') return a.map(function (b, i) { return q.options[i] + ' \u2192 ' + (q.bins[b] || '?'); }).join('; ');
    return a.map(function (i) { return q.options[i]; }).join(' + ');
  };
  App.evaluate = function () {
    var C = window.CONTENT, groups = { milestone: {}, thinking: {}, ilm: {} }, total = 0, items = [];
    function add(g, key, ok) { var b = groups[g][key] || (groups[g][key] = { key: key, correct: 0, total: 0 }); b.total++; if (ok) b.correct++; }
    C.questions.forEach(function (q) {
      var a = state.answers[q.id], ok = App.isCorrect(q, a);
      if (ok) total++;
      add('milestone', q.milestone, ok); add('thinking', q.rua, ok); add('ilm', q.ilm, ok);
      items.push({ activityId: q.id, ilmCode: q.ilm, sourceQuestion: q.n, sheetRow: q.row, ruah: q.rua, type: q.source,
        response: App.responseText(q, a), responseIds: Array.isArray(a) ? a.slice() : [], correct: ok, points: ok ? 1 : 0 });
    });
    var submittedAt = state.submittedAt || new Date().toISOString();
    var durationSec = Math.max(1, Math.round((new Date(submittedAt) - new Date(state.startedAt)) / 1000));
    var percent = Math.round(total / C.questions.length * 1000) / 10;
    var list = function (g) { return Object.keys(groups[g]).map(function (k) { return groups[g][k]; }); };
    var payload = { schema: 'ulipsu.eos-result.v1', eosId: C.eosId, level: C.level, version: C.version,
      attemptId: state.attemptId, practice: state.practice, startedAt: state.startedAt, submittedAt: submittedAt, durationSec: durationSec,
      score: { correct: total, total: C.questions.length, percent: percent }, completion: 'completed',
      items: items, byMilestone: list('milestone'), byThinking: list('thinking'), byIlm: list('ilm') };
    return { total: total, count: C.questions.length, percent: percent, durationSec: durationSec, byMilestone: list('milestone'), byThinking: list('thinking'), payload: payload };
  };

  /* ---------- LMS adapter (SCORM 1.2 / 2004 when present, else standalone) ---------- */
  App.LMS = (function () {
    var api = null, ver = 'standalone';
    function find(w) {
      for (var i = 0; w && i < 8; i++) {
        try {
          if (w.API_1484_11) { ver = 'scorm-2004'; return w.API_1484_11; }
          if (w.API) { ver = 'scorm-1.2'; return w.API; }
        } catch (e) { return null; }
        if (w.parent === w) break; w = w.parent;
      }
      return null;
    }
    return {
      init: function () {
        api = find(window) || (window.opener ? find(window.opener) : null);
        try { if (api) ver === 'scorm-2004' ? api.Initialize('') : api.LMSInitialize(''); } catch (e) { api = null; ver = 'standalone'; }
        return ver;
      },
      mode: function () { return ver; },
      submit: function (r) {
        if (state.practice) return;
        try {
          if (api && ver === 'scorm-2004') {
            api.SetValue('cmi.score.raw', String(r.total)); api.SetValue('cmi.score.min', '0'); api.SetValue('cmi.score.max', String(r.count));
            api.SetValue('cmi.score.scaled', String(Math.min(1, r.percent / 100))); api.SetValue('cmi.completion_status', 'completed');
            api.SetValue('cmi.suspend_data', JSON.stringify(r.payload).slice(0, 64000)); api.Commit('');
          } else if (api) {
            api.LMSSetValue('cmi.core.score.raw', String(Math.round(r.percent))); api.LMSSetValue('cmi.core.score.min', '0'); api.LMSSetValue('cmi.core.score.max', '100');
            api.LMSSetValue('cmi.core.lesson_status', 'completed'); api.LMSSetValue('cmi.suspend_data', JSON.stringify(r.payload.score)); api.LMSCommit('');
          }
        } catch (e) { /* keep the learner moving even if the LMS call fails */ }
        if (window.console) console.info('[EOS result]', r.payload);
      }
    };
  })();

  /* ---------- sound effects (WebAudio, no files) ---------- */
  App.Sound = (function () {
    var ctx = null;
    function tone(f, d, type, vol, when) {
      if (state.muted) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        var t = ctx.currentTime + (when || 0), o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + 0.02);
      } catch (e) { /* audio not available */ }
    }
    return {
      play: function (k) {
        if (k === 'tap') tone(660, 0.08, 'triangle', 0.08);
        else if (k === 'place') { tone(523, 0.09, 'triangle', 0.1); tone(784, 0.12, 'triangle', 0.08, 0.06); }
        else if (k === 'shutter') { tone(1900, 0.03, 'square', 0.05); tone(950, 0.05, 'square', 0.05, 0.08); tone(784, 0.14, 'triangle', 0.07, 0.16); }
        else if (k === 'lock') { tone(392, 0.1, 'square', 0.05); tone(587, 0.16, 'triangle', 0.09, 0.07); }
        else if (k === 'badge') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.28, 'triangle', 0.1, i * 0.11); });
        else if (k === 'whoosh') tone(300, 0.18, 'sawtooth', 0.03);
      }
    };
  })();

  /* ---------- background music (looped BGM.mp3) ---------- */
  App.BGM = (function () {
    var audio = null, unlocked = false, listening = false;
    function getAudio() {
      if (audio) return audio;
      audio = new Audio('BGM.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.9;
      return audio;
    }
    function bindUnlock() {
      if (unlocked || listening) return;
      listening = true;
      function onGesture() {
        listening = false;
        document.removeEventListener('pointerdown', onGesture, true);
        document.removeEventListener('keydown', onGesture, true);
        ensure();
      }
      document.addEventListener('pointerdown', onGesture, true);
      document.addEventListener('keydown', onGesture, true);
    }
    function ensure() {
      var a = getAudio();
      a.muted = state.muted;
      if (state.muted) return;
      if (!a.paused) { unlocked = true; return; }
      try {
        var p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(function () { unlocked = true; }).catch(function () { bindUnlock(); });
        } else {
          unlocked = true;
        }
      } catch (e) { bindUnlock(); }
    }
    return {
      start: ensure,
      sync: function () {
        var a = getAudio();
        a.muted = state.muted;
        if (state.muted) { if (!a.paused) a.pause(); }
        else ensure();
      }
    };
  })();

  /* ---------- voice-over (pre-recorded audio clips; text is also always on screen) ---------- */
  App.Voice = (function () {
    var audio = new Audio(), pending = null, listening = false, watch = null;
    audio.preload = 'auto';
    function unwatch() { if (watch) { clearInterval(watch); watch = null; } }
    /* follow the clip: onProgress(0..1) while it plays, onDone() once at its end.
       If the clip cannot load or stays stuck for 8 s, onDone() still runs so the learner is never trapped. */
    function follow(onProgress, onDone) {
      var last = -1, movedAt = Date.now();
      watch = setInterval(function () {
        var t = audio.currentTime, d = audio.duration;
        if (t !== last || pending) { last = t; movedAt = Date.now(); }
        if (audio.ended || audio.error || Date.now() - movedAt > 8000) { unwatch(); onProgress(1); onDone(); return; }
        onProgress(d > 0 && isFinite(d) ? Math.min(1, t / d) : 0);
      }, 100);
    }
    function bindUnlock() {
      if (listening) return;
      listening = true;
      function onGesture() {
        listening = false;
        document.removeEventListener('pointerdown', onGesture, true);
        document.removeEventListener('keydown', onGesture, true);
        if (pending) playClip(pending);
      }
      document.addEventListener('pointerdown', onGesture, true);
      document.addEventListener('keydown', onGesture, true);
    }
    function playClip(clipId) {
      if (!clipId) return;
      audio.muted = state.muted; // a muted clip still runs, so the listening bar keeps its timing
      var src = 'Assets/Audio/VO/' + clipId + '.mp3?v=4'; // raise the number when clips are re-recorded
      pending = null;
      try {
        audio.pause();
        if (audio.getAttribute('data-clip') !== clipId || audio.error) {
          audio.src = src;
          audio.setAttribute('data-clip', clipId);
        }
        audio.currentTime = 0;
        var p = audio.play();
        if (p && typeof p.catch === 'function') {
          /* queue only when the browser blocked sound; a skipped clip (AbortError) must not replay later */
          p.catch(function (e) { if (e && e.name === 'NotAllowedError') { pending = clipId; bindUnlock(); } });
        }
      } catch (e) { pending = clipId; bindUnlock(); }
    }
    return {
      say: function (clipId, onProgress, onDone) { unwatch(); playClip(clipId); if (onDone) follow(onProgress, onDone); },
      busy: function () { return !!watch; }, // true while a question is being read and the screen waits for it
      sync: function () { audio.muted = state.muted; },
      stop: function () {
        unwatch(); pending = null;
        try { audio.pause(); audio.currentTime = 0; } catch (e) { /* ignore */ }
      }
    };
  })();

  /* ---------- drag & drop + tap-to-place (mouse, touch, keyboard) ----------
     items: elements with data-drag="<id>"; zones: elements with data-drop="<id>".
     opts.onDrop(itemId, zoneId) is called for both a drag and a tap→tap. */
  App.DnD = function (root, opts) {
    var armed = null, drag = null;
    function clearArm() { if (armed) armed.classList.remove('is-armed'); armed = null; root.classList.remove('is-targeting'); }
    function zoneAt(x, y) {
      var e = document.elementFromPoint(x, y);
      return e && e.closest ? e.closest('[data-drop]') : null;
    }
    root.addEventListener('pointerdown', function (e) {
      var it = e.target.closest('[data-drag]');
      if (!it || !root.contains(it) || it.disabled) return;
      drag = { el: it, x: e.clientX, y: e.clientY, moved: false, ghost: null, over: null, id: e.pointerId };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      if (!drag.moved) {
        drag.moved = true; clearArm();
        var r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
        g.classList.add('drag-ghost'); g.removeAttribute('data-drag');
        g.style.width = drag.el.offsetWidth + 'px'; g.style.height = drag.el.offsetHeight + 'px';
        g.style.transform = 'scale(' + App.scale + ')';
        drag.ox = drag.x - r.left; drag.oy = drag.y - r.top;
        document.body.appendChild(g); drag.ghost = g;
        drag.el.classList.add('is-dragging'); root.classList.add('is-targeting');
      }
      drag.ghost.style.left = (e.clientX - drag.ox) + 'px';
      drag.ghost.style.top = (e.clientY - drag.oy) + 'px';
      drag.ghost.style.display = 'none';
      var z = zoneAt(e.clientX, e.clientY);
      drag.ghost.style.display = '';
      if (z !== drag.over) { if (drag.over) drag.over.classList.remove('is-over'); drag.over = z && root.contains(z) ? z : null; if (drag.over) drag.over.classList.add('is-over'); }
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      if (!d.moved) return; // a tap: handled by click
      d.el.classList.remove('is-dragging'); root.classList.remove('is-targeting');
      if (d.ghost) d.ghost.remove();
      if (d.over) { d.over.classList.remove('is-over'); opts.onDrop(d.el.getAttribute('data-drag'), d.over.getAttribute('data-drop')); }
      d.el._skipClick = true; setTimeout(function () { d.el._skipClick = false; }, 50);
    }
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    root.addEventListener('click', function (e) {
      var it = e.target.closest('[data-drag]');
      if (it && root.contains(it)) {
        if (it._skipClick) return;
        if (opts.onTapItem && opts.onTapItem(it.getAttribute('data-drag'), it)) { clearArm(); return; }
        if (armed === it) { clearArm(); return; }
        clearArm(); armed = it; it.classList.add('is-armed'); root.classList.add('is-targeting'); App.Sound.play('tap');
        if (opts.onArm) opts.onArm(it.getAttribute('data-drag'));
        return;
      }
      var z = e.target.closest('[data-drop]');
      if (z && root.contains(z)) {
        if (armed) { var id = armed.getAttribute('data-drag'); clearArm(); opts.onDrop(id, z.getAttribute('data-drop')); }
        else if (opts.onTapZone) opts.onTapZone(z.getAttribute('data-drop'));
      }
    });
    return { armedId: function () { return armed ? armed.getAttribute('data-drag') : null; } };
  };

  /* ---------- scale the 1280x720 stage to the window ---------- */
  App.scale = 1;
  App.fit = function () {
    var W = 1280, H = 720, vw = window.innerWidth, vh = window.innerHeight, sc = Math.min(vw / W, vh / H);
    App.scale = sc;
    document.getElementById('app').style.transform = 'translate(' + (-W * sc / 2) + 'px,' + (-H * sc / 2) + 'px) scale(' + sc + ')';
    document.getElementById('rotateMsg').classList.toggle('is-show', vh > vw && vw < 700);
  };

  App.reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  App.pop = function (el) { if (!el || App.reduced()) return; el.classList.remove('pop-in'); void el.offsetWidth; el.classList.add('pop-in'); };
  App.confetti = function (host, n) {
    if (App.reduced()) return;
    var cols = ['#f6a800', '#410099', '#1f9d8b', '#e0603a', '#8a3fc4', '#ffd23f'];
    for (var i = 0; i < (n || 60); i++) {
      var c = App.el('i', 'confetti');
      c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length];
      c.style.animationDelay = (Math.random() * 0.8) + 's'; c.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
      c.style.width = (6 + Math.random() * 8) + 'px'; c.style.height = (10 + Math.random() * 8) + 'px';
      host.appendChild(c);
    }
    setTimeout(function () { host.querySelectorAll('.confetti').forEach(function (c) { c.remove(); }); }, 4000);
  };
})();
