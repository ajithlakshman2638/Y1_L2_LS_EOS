/* ==========================================================
   missions.js – the 18 tasks. No item is shown as a question
   list: the learner moves tokens, loads objects, sorts, lights,
   unlocks and pins picture pieces. Responses are stored as
   original option indices. No task shows right/wrong feedback.
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, esc = App.esc, img = App.img, icon = App.icon;
  var M = App.Missions = [];

  function art(qi, oi) { return img('Objects/a' + (qi < 9 ? '0' : '') + (qi + 1) + '_' + (oi + 1) + '.png', ''); }
  function face(c) { return img('Characters/' + c + '.png', '', 'face'); }
  function card(qi, q, oi, cls, extra) {
    return '<button type="button" class="pick ' + (cls || '') + '" data-drag="' + oi + '" data-drop="c' + oi + '">' +
      '<span class="pick__art">' + art(qi, oi) + '</span><span class="pick__label">' + esc(q.options[oi]) + '</span>' + (extra || '') + '</button>';
  }

  /* ---------- LOAD: put 1 or 2 picture pieces into a themed holder ---------- */
  function load(qi, theme, cfg) {
    M[qi] = function (play, q, api) {
      var need = q.need || 1, order = App.order(q, q.options.length);
      function picked() { return (api.get() || []).slice(); }
      function render(note) {
        var a = picked(), slots = [];
        for (var i = 0; i < need; i++) {
          var oi = a[i];
          slots.push(oi == null
            ? '<div class="slot" data-drop="slot"><span>' + esc(cfg.empty || 'Drop here') + '</span></div>'
            : '<button type="button" class="slot is-full" data-drop="slot" data-out="' + oi + '" aria-label="Take back: ' + esc(q.options[oi]) + '">' + art(qi, oi) + '<span>' + esc(q.options[oi]) + '</span></button>');
        }
        play.innerHTML = '<div class="m m--load">' +
          '<div class="holder holder--' + theme + '" data-drop="holder">' + cfg.holder(slots) +
            '<p class="holder__count" role="status">' + (note || a.length + ' of ' + need + ' loaded' + (a.length ? ' · tap it to take it back' : '')) + '</p></div>' +
          '<div class="shelf shelf--' + order.length + '">' + order.map(function (oi) {
            var on = a.indexOf(oi) > -1;
            return card(qi, q, oi, on ? 'is-picked' : '', on ? '<span class="pick__flag">' + icon('check') + '</span>' : '');
          }).join('') + '</div></div>';
      }
      function put(oi) {
        var a = picked(), at = a.indexOf(oi);
        if (at > -1) return;
        if (a.length >= need) {
          if (need > 1) { render('Both places are full. Tap a loaded piece to take it back first.'); return; }
          a = [];
        }
        a.push(oi); App.Sound.play('place'); api.set(a); render();
      }
      function take(oi) { var a = picked(); a.splice(a.indexOf(oi), 1); App.Sound.play('tap'); api.set(a); render(); }
      App.DnD(play, {
        onTapItem: function (id) { if (picked().indexOf(+id) > -1) take(+id); else put(+id); return true; },
        onDrop: function (id, zone) { if (zone === 'slot' || zone === 'holder') put(+id); }
      });
      play.addEventListener('click', function (e) { var s = e.target.closest('[data-out]'); if (s) take(+s.getAttribute('data-out')); });
      render();
    };
  }

  /* ---------- CHOOSE: move a token onto one picture, or tap a picture ---------- */
  function choose(qi, theme, cfg) {
    M[qi] = function (play, q, api) {
      var order = App.order(q, q.options.length);
      function render() {
        var a = api.get(), sel = a && a.length ? a[0] : null;
        var token = cfg.token ? '<button type="button" class="token" data-drag="token" aria-label="' + esc(cfg.tokenName) + '">' + cfg.token + '</button>' : '';
        play.innerHTML = '<div class="m m--choose m--' + theme + (sel != null ? ' has-pick' : '') + '">' +
          (cfg.token ? '<div class="dock">' + (sel == null ? token : '<span class="dock__empty">' + icon('check') + '</span>') +
            '<p>' + (sel == null ? esc(cfg.dock) : 'Placed. Drag it again to move it.') + '</p></div>' : '') +
          '<div class="stations">' + order.map(function (oi) {
            var on = sel === oi;
            return '<div class="station' + (on ? ' is-on' : '') + '">' + (cfg.deco || '') +
              card(qi, q, oi, on ? 'is-picked' : '') + (on && cfg.token ? '<div class="station__token">' + token + '</div>' : '') + '</div>';
          }).join('') + '</div></div>';
      }
      function set(oi) { var a = api.get(); if (a && a[0] === oi) return; App.Sound.play('place'); api.set([oi]); render(); }
      App.DnD(play, {
        onTapItem: function (id) { if (id === 'token') return false; set(+id); return true; },
        onDrop: function (id, zone) { if (zone.charAt(0) === 'c') set(+zone.slice(1)); }
      });
      render();
    };
  }

  /* ---------- SORT: every item goes into a bin ---------- */
  function sort(qi) {
    M[qi] = function (play, q, api) {
      var order = App.order(q, q.options.length);
      function places() { var a = api.get(); return a && a.length === q.options.length ? a.slice() : [null, null]; }
      function item(oi) {
        return '<button type="button" class="pick pick--item" data-drag="' + oi + '"><span class="pick__art">' + art(qi, oi) + '</span><span class="pick__label">' + esc(q.options[oi]) + '</span></button>';
      }
      function bin(b) {
        var p = places();
        return '<div class="bin" data-drop="b' + b + '">' + img('Objects/a02_' + (3 + b) + '.png', '', 'bin__img') +
          '<div class="bin__in">' + order.filter(function (oi) { return p[oi] === b; }).map(item).join('') + '</div>' +
          '<p class="bin__name">' + esc(q.bins[b]) + '</p></div>';
      }
      function render() {
        var p = places(), left = order.filter(function (oi) { return p[oi] == null; });
        play.innerHTML = '<div class="m m--sort">' + bin(0) +
          '<div class="pile" data-drop="pile"><p>Kiran’s bag</p>' + left.map(item).join('') + '</div>' + bin(1) + '</div>';
      }
      function move(oi, b) { var p = places(); p[oi] = b; App.Sound.play('place'); api.set(p); render(); }
      App.DnD(play, {
        onTapItem: function (id, el) {
          if (el.closest('.bin') && !play.querySelector('.is-armed')) { move(+id, null); return true; }
          return false;
        },
        onDrop: function (id, zone) { move(+id, zone === 'pile' ? null : +zone.slice(1)); }
      });
      render();
    };
  }

  var SVG = {
    lens: '<svg viewBox="0 0 64 64"><circle cx="26" cy="26" r="19" fill="#cfeaff" stroke="#410099" stroke-width="6"/><path d="M40 40l18 18" stroke="#410099" stroke-width="9" stroke-linecap="round"/></svg>',
    key: '<svg viewBox="0 0 64 64"><circle cx="19" cy="32" r="13" fill="none" stroke="#d98f00" stroke-width="8"/><path d="M32 32h28M50 32v13M60 32v10" stroke="#d98f00" stroke-width="8" stroke-linecap="round"/></svg>',
    mic: '<svg viewBox="0 0 64 64"><rect x="21" y="4" width="22" height="34" rx="11" fill="#410099"/><path d="M13 28a19 19 0 0 0 38 0M32 47v12M22 60h20" fill="none" stroke="#410099" stroke-width="6" stroke-linecap="round"/></svg>',
    flag: '<svg viewBox="0 0 64 64"><path d="M16 61V5" stroke="#231f20" stroke-width="6" stroke-linecap="round"/><path d="M19 7h37l-9 13 9 13H19z" fill="#d64545"/></svg>'
  };

  /* ======================= MILESTONE 1 ======================= */
  load(0, 'wash', { empty: 'Do it now', holder: function (s) { return '<p class="holder__title">Kiran’s “Do it now” list</p><div class="holder__row">' + face('kiran') + '<div class="slots slots--col">' + s.join('') + '</div></div>'; } });
  sort(1);
  load(2, 'bridge', { empty: 'Gap', holder: function (s) { return '<p class="holder__title">Friendship bridge</p><div class="bridge">' + face('piya') + s.join('') + face('maria') + '</div>'; } });
  load(3, 'note', { empty: 'Stamp', holder: function (s) { return '<div class="note"><p class="holder__title">Dear Maria …</p><i></i><i></i><div class="slots">' + s.join('') + '</div><p class="note__from">From Piya</p></div>'; } });
  choose(4, 'lunch', { token: face('seema'), tokenName: 'Seema token', dock: 'Drag Seema to a move' });
  choose(5, 'comic', { token: SVG.lens, tokenName: 'Magnifying glass', dock: 'Drag the glass to a panel' });

  /* ======================= MILESTONE 2 ======================= */
  load(6, 'journal', { empty: 'Medal', holder: function (s) { return '<div class="book"><p class="holder__title">Neel’s action journal</p><p class="book__line">I felt nervous, and I still acted.</p>' + s.join('') + '</div>'; } });
  load(7, 'meter', { empty: 'Charge', holder: function (s) { return '<p class="holder__title">Speak-up power</p><div class="holder__row">' + face('neel') + '<div class="battery">' + s.join('') + '</div></div>'; } });
  choose(8, 'lantern', {});
  choose(9, 'locker', { token: SVG.key, tokenName: 'Locker key', dock: 'Drag the key to a locker' });
  load(10, 'diary', { empty: 'Pin here', holder: function (s) { return '<div class="book"><p class="holder__title">Ananya’s learning diary</p><p class="flip"><s>I’m just bad at maths.</s><b>I’m still learning.</b></p>' + s.join('') + '</div>'; } });
  choose(11, 'trail', { token: face('ananya'), tokenName: 'Ananya token', dock: 'Move Ananya to a trail' });

  /* ======================= MILESTONE 3 ======================= */
  load(12, 'tv', { empty: 'Insert film strip', holder: function (s) { return '<p class="holder__title">Discussion screen</p><div class="tv">' + s.join('') + '</div>'; } });
  choose(13, 'spot', {});
  load(14, 'desk', { empty: 'Tool', holder: function (s) { return '<p class="holder__title">Vikram’s decision desk</p><div class="desk__notes"><span>Science stall</span><span>Dance performance</span></div><div class="desk">' + face('vikram') + s.join('') + '</div>'; } });
  choose(15, 'meet', { token: SVG.mic, tokenName: 'Microphone', dock: 'Drag the mic to a way' });
  load(16, 'cork', { empty: 'Pin', holder: function (s) { return '<p class="holder__title">Rhea’s leadership board</p><div class="holder__row">' + face('rhea') + '<div class="slots slots--col">' + s.join('') + '</div></div>'; } });
  choose(17, 'risk', { token: SVG.flag, tokenName: 'Red risk flag', dock: 'Drag the flag to what is at risk' });
})();
