/* ==========================================================
   app.js – screens, navigation, header tools and the floating
   action. Stamps unlock on completion, never on correctness.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, esc = App.esc, img = App.img, icon = App.icon;
  var $ = function (id) { return document.getElementById(id); };
  var host, titleEl, kickerEl, taskEl, btnNext, btnNextLabel, workspace, appEl;
  var view = null; // current screen controller: { cta(), progress() }
  var line = 0;    // dialogue line index

  var BADGE_COL = { 1: ['#1f9d8b', '#127566'], 2: ['#e0603a', '#b04322'], 3: ['#8a3fc4', '#6a2a9c'] };
  var BADGE_GLYPH = {
    1: '<path d="M50 30l6 12 13 2-9.5 9 2.3 13L50 60l-11.8 6 2.3-13-9.5-9 13-2z" fill="#fff"/>',
    2: '<circle cx="47" cy="46" r="13" fill="none" stroke="#fff" stroke-width="6"/><path d="M56 56l12 12" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
    3: '<path d="M33 62l8-24 9 14 9-14 8 24z" fill="#fff"/><rect x="33" y="64" width="34" height="6" rx="2" fill="#fff"/>'
  };
  App.badgeSvg = function (n, earned, size) {
    var c = earned ? BADGE_COL[n] : ['#cfc8dc', '#b3aac4'];
    return '<svg class="badge-svg" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' +
      '<path d="M30 70 L22 98 L36 90 L44 99 L50 74Z" fill="' + c[1] + '"/><path d="M70 70 L78 98 L64 90 L56 99 L50 74Z" fill="' + c[1] + '"/>' +
      '<circle cx="50" cy="48" r="38" fill="' + c[0] + '" stroke="#fff" stroke-width="5"/><circle cx="50" cy="48" r="30" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-dasharray="4 4"/>' +
      BADGE_GLYPH[n] + '</svg>';
  };

  function setTask(t) {
    if (taskEl.textContent === t) return;
    taskEl.textContent = t || ''; taskEl.classList.remove('is-new'); void taskEl.offsetWidth; taskEl.classList.add('is-new');
  }
  function setTitle(t, kicker) { titleEl.firstChild.nodeValue = t; kickerEl.textContent = kicker || ''; }

  /* ---------------- mission progress ---------------- */
  function renderProgress(step) {
    var steps = $('progressSteps'), fill = $('progressFill'), s = App.State.get();
    var zone = step.zone, items, cur = -1, done = 0;
    if (zone) {
      var qs = []; App.MISSIONS.forEach(function (m, qi) { if (App.FLOW.some(function (f) { return f.type === 'mission' && f.q === qi && f.zone === zone; })) qs.push(qi); });
      items = qs.map(function (qi) { return { label: App.MISSIONS[qi].title, n: qi + 1, done: !!s.locked[window.CONTENT.questions[qi].id], cur: step.type === 'mission' && step.q === qi }; });
    } else {
      items = App.ZONES.map(function (z) { return { label: z.name, n: z.n, done: s.badges.indexOf(z.n) > -1, cur: false }; });
    }
    steps.style.gridTemplateColumns = 'repeat(' + items.length + ',1fr)';
    steps.innerHTML = items.map(function (it, i) {
      if (it.done) done++; if (it.cur) cur = i;
      return '<li class="pstep is-' + (it.done ? 'done' : it.cur ? 'active' : 'open') + (it.cur ? ' is-current' : '') + '"><span class="pstep__dot"><span class="pstep__num">' + it.n + '</span>' + icon('check', 'pstep__ok') + '</span><span class="pstep__label">' + esc(it.label) + '</span></li>';
    }).join('');
    var segs = Math.max(1, items.length - 1);
    var pos = cur > -1 ? cur / segs : (done ? Math.min(1, (done - 1) / segs) : 0);
    if (!zone && done === items.length) pos = 1;
    if (zone && step.type !== 'mission') pos = done ? Math.min(1, (done - 1) / segs) : 0;
    fill.style.width = (pos * 100) + '%';
    var tr = $('progressTrack'); tr.style.left = tr.style.right = (50 / items.length) + '%';
  }

  function renderBadges() {
    var s = App.State.get();
    $('badgePill').innerHTML = App.ZONES.map(function (z) {
      return '<span class="bp' + (s.badges.indexOf(z.n) > -1 ? ' is-on' : '') + '" title="' + esc(z.badge) + '">' + App.badgeSvg(z.n, s.badges.indexOf(z.n) > -1, 30) + '</span>';
    }).join('');
    $('badgePill').setAttribute('aria-label', s.badges.length + ' of 3 stamps collected');
  }

  /* ---------------- screens ---------------- */
  var Screens = {};

  Screens.title = function (stage) {
    workspace.classList.add('is-full');
    setTitle('Our School Fair, Our Team', 'Level 2 · Life Skills');
    stage.innerHTML = '<div class="title-scr" style="background-image:url(' + App.IMG + 'Scenes/entrance.jpg)">' +
      '<div class="title-card pop-in"><p class="title-card__kicker">Level 2 · Life Skills</p><h2 class="title-card__h">Our School Fair, Our Team</h2>' +
      '<p class="title-card__p">Join the <b>fair committee</b>. Complete 3 milestones of 6 tasks, help your classmates and collect 3 stamps in the fair folder.</p>' +
      '<ul class="title-card__zones">' + App.ZONES.map(function (z) { return '<li>' + App.badgeSvg(z.n, true, 42) + '<span><b>' + esc(z.name) + '</b>' + esc(z.place) + '</span></li>'; }).join('') + '</ul>' +
      '<p class="title-card__note">There is no time limit. Listen to each question, make your move, then lock it in.</p>' +
      '<button type="button" class="btn btn--ghost btn--sm title-card__listen" id="btnTitleVo">Listen</button></div>' +
      img('Characters/teacher.png', 'The teacher', 'title-scr__char') + '</div>';
    $('btnTitleVo').addEventListener('click', function () { App.Voice.say('title'); });
    App.Voice.say('title'); // if the browser blocks sound before the first touch, the Listen button plays it
    return { cta: function () { return { label: 'Start', go: true }; } };
  };

  Screens.dialog = function (stage, step) {
    var d = App.DIALOGUE[step.id], who = App.CHARS[d.who];
    workspace.classList.add('is-full');
    setTitle(step.id === 'finale' ? 'The Fair Is Open' : step.zone ? App.ZONES[step.zone - 1].name : 'Our School Fair', step.zone ? 'Milestone ' + step.zone : '');
    stage.innerHTML = '<div class="dlg" style="background-image:url(' + App.IMG + (d.scene || who.scene) + ')">' +
      img(who.img, who.name, 'dlg__char') +
      '<div class="dlg__bubble"><p class="dlg__name">' + esc(who.name) + '</p><p class="dlg__text" id="dlgText"></p><p class="dlg__count" id="dlgCount"></p></div></div>';
    if (step.id === 'finale') App.confetti(stage.firstChild, 80);
    function show() {
      var t = $('dlgText'); t.textContent = d.lines[line];
      t.classList.remove('is-new'); void t.offsetWidth; t.classList.add('is-new');
      $('dlgCount').textContent = d.lines.length > 1 ? (line + 1) + ' / ' + d.lines.length : '';
      App.Voice.say(step.id + '_' + (line + 1));
    }
    show();
    return {
      cta: function () { return { label: line < d.lines.length - 1 ? 'Next' : 'Continue', go: line >= d.lines.length - 1, act: function () { line++; show(); Nav.refresh(); } }; }
    };
  };

  Screens.map = function (stage, step) {
    var s = App.State.get(), zone = App.ZONES[step.zone - 1];
    workspace.classList.add('is-full');
    setTitle('Fair Folder Trail', '');
    stage.innerHTML = '<div class="map" style="background-image:url(' + App.IMG + 'Scenes/map.jpg)">' +
      '<svg class="map__route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M19 58 C 30 30, 40 35, 50 40 S 70 70, 81 58"/></svg>' +
      App.ZONES.map(function (z) {
        var st = s.badges.indexOf(z.n) > -1 ? 'done' : z.n === step.zone ? 'next' : 'locked';
        return '<button type="button" class="zpin zpin--' + st + '" style="left:' + z.x + '%;top:' + z.y + '%" ' + (st === 'next' ? 'data-enter' : 'disabled') + ' aria-label="Milestone ' + z.n + ': ' + esc(z.name) + ' – ' + st + '">' +
          '<span class="zpin__badge">' + App.badgeSvg(z.n, st === 'done', 64) + (st === 'locked' ? '<span class="zpin__lock">' + icon('lock') + '</span>' : '') + '</span>' +
          '<span class="zpin__card"><small>Milestone ' + z.n + ' · ' + esc(z.place) + '</small><b>' + esc(z.name) + '</b>' +
          '<span class="zpin__chars">' + z.chars.map(function (c) { var ch = App.CHARS[c]; return img(st === 'done' && ch.happy || ch.img, ch.name); }).join('') + '</span>' +
          '<em>' + (st === 'done' ? '✔ ' + esc(z.badge) + ' collected' : st === 'next' ? 'Tap to enter' : 'Locked') + '</em></span></button>';
      }).join('') + '</div>';
    stage.querySelector('[data-enter]').addEventListener('click', function () { Nav.go(+1); });
    App.Voice.say('map_' + step.zone);
    return { cta: function () { return { label: 'Start ' + zone.name, go: true }; } };
  };

  Screens.scenario = function (stage, step) {
    var sc = App.SCENARIOS[step.s], clip = App.scenarioClip(step.s);
    workspace.classList.add('is-full');
    setTitle(sc.title, 'Milestone ' + step.zone);
    stage.innerHTML = '<div class="scn" style="background-image:url(' + App.IMG + App.CHARS[sc.who[0]].scene + ')">' +
      '<figure class="scn__pic pop-in">' + img('Scenes/story_' + (step.s + 1) + '.jpg', sc.text) + '</figure>' +
      '<div class="scn__card pop-in"><p class="scn__kicker">Story ' + (step.s + 1) + ' of ' + App.SCENARIOS.length + '</p><h2 class="scn__title">' + esc(sc.title) + '</h2>' +
        '<p class="scn__text">' + esc(sc.text) + '</p><p class="scn__note">The next ' + (sc.to - sc.from + 1) + ' tasks are about this story.</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" id="btnStory">Hear the story again</button></div></div>';
    $('btnStory').addEventListener('click', function () { App.Voice.say(clip); });
    App.Voice.say(clip);
    return { cta: function () { return { label: 'Start the Tasks', go: true }; } };
  };

  Screens.mission = function (stage, step) {
    var q = window.CONTENT.questions[step.q], m = App.MISSIONS[step.q], ch = App.CHARS[m.char];
    workspace.classList.remove('is-full');
    setTitle('Task ' + (step.q + 1) + ' · ' + m.title, 'Milestone ' + step.zone);
    setTask(m.guide);
    stage.innerHTML = '<div class="mission-scr" style="background-image:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.7)),url(' + App.IMG + ch.scene + ')">' +
      '<div class="talk">' + img(ch.img, ch.name, 'talk__face') +
        '<div class="talk__bubble"><p class="talk__say"><span class="talk__story">Story</span>' + esc(q.scenario) + '</p><p class="talk__ask">' + esc(q.stem) + '</p>' +
          '<button type="button" class="talk__play" id="btnReplay" aria-label="Hear it again" data-tip="Hear it again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg></button>' +
        '</div></div>' +
      '<div class="play"><div class="play__in" id="play"></div></div></div>';
    var clip = App.clipId(step.q), playBox = $('play'), wrap = playBox.parentNode, replay = $('btnReplay');
    var locked = !!App.State.get().locked[q.id], waiting = !locked;
    App.Missions[step.q](playBox, q, {
      get: function () { return App.State.answer(q.id); },
      set: function (v) { App.State.setAnswer(q.id, v); Nav.refresh(); }
    });
    replay.addEventListener('click', function () { if (!waiting && !App.State.get().muted) App.Voice.say(clip); });
    function showSaved() {
      locked = true; playBox.inert = true; wrap.classList.add('is-locked');
      wrap.appendChild(App.el('div', 'saved pop-in', 'Choice saved ✓'));
    }
    if (locked) showSaved();
    else {
      /* pictures are on screen, but cannot be used until the voice-over has finished */
      var bar = $('listenFill');
      playBox.inert = true; wrap.classList.add('is-waiting'); replay.disabled = true;
      bar.style.width = '0%';
      wrap.addEventListener('pointerdown', function () { if (waiting) App.pop($('listenBar')); });
      App.Voice.say(clip, function (p) { bar.style.width = (p * 100) + '%'; }, function () {
        waiting = false; playBox.inert = false; wrap.classList.remove('is-waiting'); replay.disabled = false;
        Nav.refresh();
      });
    }
    return {
      cta: function () {
        if (locked) return { label: 'Continue', go: true };
        return { label: m.cta, enabled: !waiting && App.isValid(q, App.State.answer(q.id)), waiting: waiting,
          act: function () { App.State.lock(q.id); App.Sound.play('lock'); showSaved(); renderProgress(step); Nav.refresh(); } };
      }
    };
  };

  Screens.badge = function (stage, step) {
    var z = App.ZONES[step.zone - 1], s = App.State.get();
    if (s.badges.indexOf(z.n) < 0) { s.badges.push(z.n); App.State.save(); }
    workspace.classList.add('is-full');
    setTitle(z.badge + ' earned!', 'Milestone ' + z.n);
    stage.innerHTML = '<div class="badge-scr"><div class="rays"></div>' +
      '<div class="badge-scr__b">' + App.badgeSvg(z.n, true, 220) + '</div>' +
      '<p class="badge-scr__k">Milestone ' + z.n + ' complete · ' + esc(z.sub) + '</p><h2 class="badge-scr__h">' + esc(z.badge) + '</h2>' +
      '<p class="badge-scr__p">All six tasks are in your fair folder. ' + (z.n < 3 ? 'The next milestone is now open.' : 'All three milestones are complete.') + '</p></div>';
    renderBadges(); App.Sound.play('badge'); App.confetti(stage.firstChild, 70);
    App.Voice.say('badge_' + z.n);
    return { cta: function () { return { label: z.n < 3 ? 'Back to the Trail' : 'Open the Fair', go: true }; } };
  };

  Screens.trophy = function (stage) {
    workspace.classList.add('is-full');
    setTitle('Fair-Ready Teammate', '');
    stage.innerHTML = '<div class="badge-scr badge-scr--trophy" style="background-image:url(' + App.IMG + 'Scenes/celebration.jpg)"><div class="rays"></div>' +
      '<div class="merge">' + [1, 2, 3].map(function (n) { return '<span class="merge__b merge__b--' + n + '">' + App.badgeSvg(n, true, 110) + '</span>'; }).join('') +
      '<svg class="trophy" viewBox="0 0 120 140" aria-hidden="true"><path d="M30 12h60v30a30 30 0 0 1-60 0z" fill="#f6c343" stroke="#b07a00" stroke-width="4"/><path d="M30 20H14a14 14 0 0 0 16 26M90 20h16a14 14 0 0 1-16 26" fill="none" stroke="#b07a00" stroke-width="5"/><rect x="52" y="72" width="16" height="22" fill="#e0a92a"/><rect x="34" y="94" width="52" height="16" rx="4" fill="#410099"/><rect x="26" y="110" width="68" height="14" rx="4" fill="#33007a"/><path d="M60 22l5 10 11 1.6-8 7.8 1.9 11L60 47l-9.9 5.4 1.9-11-8-7.8L55 32z" fill="#fff"/></svg></div>' +
      '<div class="trophy-card"><p class="badge-scr__k">All 18 tasks complete</p><h2 class="badge-scr__h">Fair-Ready Teammate</h2><p class="badge-scr__p">Press <b>Submit &amp; See Results</b> to close your fair folder.</p></div></div>';
    App.Sound.play('badge'); App.confetti(stage.firstChild, 90); App.Voice.say('trophy');
    return { cta: function () { return { label: 'Submit & See Results', go: true, submit: true }; } };
  };

  Screens.report = function (stage) {
    var s = App.State.get(), r = App.evaluate(), C = window.CONTENT;
    var levels = { 'Recall/Understand': 'Recall & Understand', 'Application': 'Application', 'HOTS': 'Higher-Order Thinking' };
    function bars(rows, label) {
      return rows.map(function (t) { return '<div class="rep-tl"><span>' + esc(label(t.key)) + '</span><span class="bar"><i style="width:' + (t.correct / t.total * 100) + '%"></i></span><b>' + t.correct + '/' + t.total + '</b></div>'; }).join('');
    }
    workspace.classList.add('is-full');
    setTitle('My Fair Folder', s.practice ? 'Practice run' : '');
    stage.innerHTML = '<div class="report-scr">' +
      '<div class="rep-hero"><div class="rep-crest"><b>18</b><span>of 18</span><small>Submitted</small></div>' +
        '<p class="rep-band">Mastery</p><h2 class="rep-title">' + r.total + ' of ' + r.count + '</h2><p class="rep-sub">' + r.percent + '% · 1 point per task</p>' +
        '<div class="rep-badges">' + [1, 2, 3].map(function (n) { return App.badgeSvg(n, true, 54); }).join('') + '</div>' +
        '<p class="rep-cert"><b>Fair-Ready Teammate</b>Certificate for completing all 18 tasks</p></div>' +
      '<div class="rep-panel"><h3>Milestones</h3>' + bars(r.byMilestone, function (k) { return App.ZONES[k - 1].name; }) +
        '<h3>Thinking levels</h3>' + bars(r.byThinking, function (k) { return levels[k] || k; }) +
        '<p class="rep-mode">' + (s.practice ? 'Practice: not sent' : 'Result recorded · mode: ' + App.LMS.mode()) + '</p><button type="button" class="btn btn--ghost btn--sm" id="btnPayload">View result data</button></div>' +
      '<div class="rep-panel rep-list" tabindex="0"><h3>What each task showed</h3>' + C.questions.map(function (q, i) {
        var ok = App.isCorrect(q, s.answers[q.id]);
        return '<div class="rv"><span class="rv__tag' + (ok ? '' : ' is-revisit') + '">' + (ok ? 'Got it' : 'Revisit') + '</span><b>' + (i + 1) + '. ' + esc(App.MISSIONS[i].title) + '</b>' +
          '<em>' + esc(q.stem) + '</em>Your choice: ' + esc(App.responseText(q, s.answers[q.id])) + '<em>' + esc(q.feedback) + '</em></div>';
      }).join('') + '</div></div>';
    $('btnPayload').addEventListener('click', function () { $('payloadView').textContent = JSON.stringify(r.payload, null, 2); openModal('modalPayload'); });
    App.Voice.say('report');
    return { cta: function () { return { label: 'Practise Again', restart: true }; } };
  };

  /* ---------------- navigation ---------------- */
  var Nav = {
    go: function (d) {
      var s = App.State.get();
      s.step = Math.max(0, Math.min(App.FLOW.length - 1, s.step + d)); App.State.save();
      line = 0; this.mount();
    },
    mount: function () {
      var s = App.State.get(), step = App.FLOW[s.step];
      App.Voice.stop();
      appEl.setAttribute('data-zone', step.zone || '');
      host.innerHTML = '';
      setTask('');
      var stage = App.el('section', 'stage stage--' + step.type + (App.reduced() ? '' : ' stage-enter'));
      host.appendChild(stage);
      view = Screens[step.type](stage, step) || {};
      renderProgress(step);
      this.refresh();
    },
    refresh: function () {
      var c = view && view.cta ? view.cta() : null;
      btnNext.hidden = !c || !!c.waiting; // the listening bar takes the button's place while the question is read
      $('listenBar').hidden = !(c && c.waiting);
      if (c) {
        btnNextLabel.textContent = c.label;
        btnNext.disabled = c.enabled === false;
        btnNext.classList.toggle('is-ready', c.enabled !== false);
      }
      renderBadges();
    },
    next: function () {
      var c = view && view.cta ? view.cta() : null;
      if (!c || c.enabled === false) return;
      if (c.restart) { restartAll(); return; }
      if (c.act && !c.go) { App.Sound.play('tap'); c.act(); return; }
      App.Sound.play('whoosh');
      if (c.submit) {
        var s = App.State.get(); s.submittedAt = new Date().toISOString(); s.submitted = true;
        App.LMS.submit(App.evaluate()); App.State.save();
      }
      this.go(+1);
    }
  };
  App.Nav = Nav;

  function restartAll() {
    App.Voice.stop();
    App.State.resetAll();
    Nav.mount(); renderBadges(); paintSound();
  }

  /* ---------------- header tools ---------------- */
  function paintSound() {
    var m = App.State.get().muted, b = $('btnSound');
    b.classList.toggle('is-muted', m); b.setAttribute('aria-pressed', m ? 'true' : 'false');
    b.setAttribute('aria-label', m ? 'Turn sound on' : 'Mute sound'); b.setAttribute('data-tip', m ? 'Sound off' : 'Sound on');
  }
  function openModal(id) { var m = $(id); m.hidden = false; App.pop(m.firstElementChild); m.querySelector('button').focus(); }
  var helpSpeaking = false;
  function closeModals() {
    if (helpSpeaking) { helpSpeaking = false; if (!App.Voice.busy()) App.Voice.stop(); }
    document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; });
  }

  var restartArmed = false, restartTimer = null;
  function initTools() {
    $('btnSound').addEventListener('click', function () { var s = App.State.get(); s.muted = !s.muted; App.State.save(); App.Voice.sync(); App.BGM.sync(); paintSound(); App.Sound.play('tap'); });
    $('btnHelp').addEventListener('click', function () {
      openModal('modalHelp');
      /* never talk over a question that is being read: that would unlock its pictures early */
      if (!App.Voice.busy()) { helpSpeaking = true; App.Voice.say('help'); }
    });
    $('btnRestart').addEventListener('click', function () {
      var b = $('btnRestart');
      if (!restartArmed) {
        restartArmed = true; b.classList.add('is-armed'); b.setAttribute('data-tip', 'Click again to start over'); showTip(b);
        restartTimer = setTimeout(function () { restartArmed = false; b.classList.remove('is-armed'); b.setAttribute('data-tip', 'Start over'); hideTip(); }, 3000);
        return;
      }
      clearTimeout(restartTimer); restartArmed = false; b.classList.remove('is-armed'); b.setAttribute('data-tip', 'Start over'); hideTip();
      restartAll();
    });
    document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeModals); });
    $('btnCopy').addEventListener('click', function () { try { navigator.clipboard.writeText($('payloadView').textContent); $('btnCopy').textContent = 'Copied!'; } catch (e) { /* ignore */ } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModals(); });
    paintSound();
  }

  /* tooltips for icon buttons (same behaviour as the sample) */
  var tipEl;
  function showTip(t) {
    tipEl.textContent = t.getAttribute('data-tip'); tipEl.classList.add('is-show');
    var r = t.getBoundingClientRect(), tw = tipEl.offsetWidth;
    tipEl.style.left = Math.max(6, Math.min(innerWidth - tw - 6, r.left + r.width / 2 - tw / 2)) + 'px';
    tipEl.style.top = (r.bottom + 8) + 'px';
  }
  function hideTip() { tipEl.classList.remove('is-show'); }
  function initTips() {
    tipEl = $('tooltip');
    document.addEventListener('pointerover', function (e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (t && e.pointerType === 'mouse') showTip(t); });
    document.addEventListener('pointerout', function (e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (t) hideTip(); });
  }

  /* ---------------- boot ---------------- */
  function logoIntro(done) {
    var target = document.querySelector('.topbar__logo');
    if (App.reduced()) { done(); return; }
    var splash = App.el('div', 'splash'), logo = App.el('img', 'splash__logo');
    logo.src = target.getAttribute('src'); logo.alt = '';
    splash.appendChild(logo); document.body.appendChild(splash);
    appEl.classList.add('is-booting'); target.style.visibility = 'hidden';
    var finished = false;
    function finish() { if (finished) return; finished = true; splash.remove(); appEl.classList.remove('is-booting'); target.style.visibility = ''; done(); }
    function start() {
      var tr = target.getBoundingClientRect(), lr = logo.getBoundingClientRect();
      var dx = (tr.left + tr.width / 2) - (lr.left + lr.width / 2), dy = (tr.top + tr.height / 2) - (lr.top + lr.height / 2), sc = tr.height / lr.height;
      logo.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')', opacity: 1 }],
        { duration: 2000, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = finish;
      splash.animate([{ backgroundColor: 'rgba(255,255,255,1)' }, { backgroundColor: 'rgba(255,255,255,1)', offset: .55 }, { backgroundColor: 'rgba(255,255,255,0)' }], { duration: 2000, fill: 'forwards' });
      setTimeout(finish, 2600);
    }
    if (logo.complete) start(); else { logo.onload = start; logo.onerror = finish; }
  }

  function boot() {
    host = $('stageHost'); titleEl = $('stageTitle'); kickerEl = $('stageKicker'); taskEl = $('taskText');
    btnNext = $('btnNext'); btnNextLabel = $('btnNextLabel'); workspace = $('workspace'); appEl = $('app');
    App.fit(); window.addEventListener('resize', App.fit);
    document.addEventListener('dragstart', function (e) { e.preventDefault(); });
    App.LMS.init(); renderBadges();
    btnNext.addEventListener('click', function () { if (btnNext._busy) return; btnNext._busy = true; setTimeout(function () { btnNext._busy = false; }, 350); Nav.next(); });
    initTools(); initTips();
    App.BGM.start();
    logoIntro(function () { Nav.mount(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
