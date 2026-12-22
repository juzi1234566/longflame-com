/* LongFlame Global Platform Interactive Script
 * Episodes Showcase / 9:16 Video-to-Quiz Loop / 10 Pavilions & 34-Province Schematic Atlas
 * Episode Quizzes / Cultural Challenges / Leaderboards / Creators / Store Inquiry
 */
(function () {
  'use strict';
  var STORE_KEY = 'longflame.culture.v1';
  var MONTH_KEY = '2026-12';
  var YEAR_KEY = '2026';

  function data() { return window.PLATFORM_INTERACT || null; }
  function meta() {
    var d = data();
    return (d && d.meta) || { initial_points: 100, supply_points: 30, supply_threshold: 10, stake_options: [10, 20, 50], streak_bonus_2: 1.5, streak_bonus_4: 2 };
  }
  function ranks() {
    var d = data();
    return (d && d.ranks) || [{ min: 0, name_en: 'Visitor' }, { min: 100, name_en: 'Seeker' }, { min: 300, name_en: 'Scholar' }, { min: 600, name_en: 'Curator' }, { min: 1000, name_en: 'Grand Taishou' }];
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }
  function defaultState() {
    var m = meta();
    return { nickname: 'Heritage Guest', points: m.initial_points || 100, monthKey: MONTH_KEY, monthPoints: 0, yearKey: YEAR_KEY, yearPoints: 0, correctCount: 0, attemptCount: 0, streak: 0, bestStreak: 0, seals: {}, clearedQuizzes: {}, watched: {}, submissions: [], wishlist: [], lastSupplyDay: '' };
  }
  function loadState() {
    var base = defaultState();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === 'object') Object.keys(base).forEach(function (k) { if (p[k] !== undefined && p[k] !== null) base[k] = p[k]; });
      }
    } catch (e) {}
    if (base.monthKey !== MONTH_KEY) { base.monthKey = MONTH_KEY; base.monthPoints = 0; }
    if (base.yearKey !== YEAR_KEY) { base.yearKey = YEAR_KEY; base.yearPoints = 0; }
    if (!base.watched || typeof base.watched !== 'object') base.watched = {};
    return base;
  }
  function saveState(st) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (e) {}
    return st;
  }
  function addScore(st, delta) {
    st.points = Math.max(0, (st.points || 0) + delta);
    if (delta > 0) { st.monthPoints += delta; st.yearPoints += delta; }
    return saveState(st);
  }
  function rankOf(yearPts) {
    var rs = ranks(), cur = rs[0];
    for (var i = 0; i < rs.length; i++) if (yearPts >= rs[i].min) cur = rs[i];
    return cur;
  }
  function multOf(s) {
    var m = meta();
    return s >= 4 ? (m.streak_bonus_4 || 2) : (s >= 2 ? (m.streak_bonus_2 || 1.5) : 1);
  }
  function copyText(text, cb) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { if (cb) cb(true); }, function () { if (cb) cb(false); });
    } else if (cb) cb(false);
  }
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  window.LongFlameCulture = { STORE_KEY: STORE_KEY, loadState: loadState, saveState: saveState, rankOf: rankOf, multOf: multOf };

  /* Home 3-Episode Interactive Stage */
  function initHomeStage() {
    var eps = window.EN_HOME_EPS;
    var tabs = document.querySelectorAll('[data-en-ep-tab]');
    if (!eps || !eps.length || !tabs.length) return;
    function show(idx) {
      var ep = eps[idx]; if (!ep) return;
      tabs.forEach(function (t) { t.setAttribute('aria-pressed', +t.getAttribute('data-en-ep-tab') === idx ? 'true' : 'false'); });
      var img = document.getElementById('lf-ep-img');
      var cap = document.getElementById('lf-ep-cap');
      var st = document.getElementById('lf-ep-status');
      var tt = document.getElementById('lf-ep-title');
      var sub = document.getElementById('lf-ep-sub');
      var intro = document.getElementById('lf-ep-intro');
      var lnk = document.getElementById('lf-ep-link');
      var ql = document.getElementById('lf-ep-qlink');
      if (img) { img.src = ep.img; img.alt = ep.title; }
      if (cap && ep.creditHtml) cap.innerHTML = ep.creditHtml;
      if (st) st.textContent = ep.status;
      if (tt) tt.textContent = ep.title;
      if (sub) sub.textContent = ep.sub;
      if (intro) intro.textContent = ep.intro;
      if (lnk) { lnk.href = ep.href; lnk.textContent = ep.hasVideo ? 'Watch 9:16 Film →' : 'Read Feature →'; }
      if (ql) ql.href = 'interactive.html?ep=' + ep.no;
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(+this.getAttribute('data-en-ep-tab')); });
    });
  }

  /* Video-to-Quiz Completion Loop */
  function initVideoQuizLoop() {
    var vid = document.querySelector('video[data-en-video]');
    if (!vid) return;
    var epNo = vid.getAttribute('data-en-video');
    var box = document.getElementById('en-video-done');
    vid.addEventListener('ended', function () {
      var st = loadState();
      var first = !st.watched[epNo];
      if (first) { st.watched[epNo] = true; addScore(st, 10); }
      if (box) {
        box.hidden = false;
        box.innerHTML = (first ? '<b>Film completed (+10 viewing pts).</b> ' : '<b>Rewatch completed.</b> ') +
          'Take the episode quiz below to unlock your honorary seal. <a href="#episode-quiz">Go to Quiz ↓</a>';
      }
      var qs = document.getElementById('episode-quiz');
      if (qs && qs.scrollIntoView) qs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* English Atlas Page: 10 Pavilions + 34-Province Schematic Grid + Directory Search */
  function initAtlas() {
    var atlas = window.EN_ATLAS_DATA;
    var grid = document.getElementById('en-atlas-tiles');
    var list = document.getElementById('en-atlas-food');
    if (!atlas) return;
    if (grid) {
      var detail = document.getElementById('en-atlas-prov-detail');
      grid.innerHTML = (atlas.provinces || []).map(function (p, i) {
        return '<button type="button" class="lf-tile" data-prov-i="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '"><b>' + esc(p.en) + '</b><small>' + p.count + ' ICH</small></button>';
      }).join('');
      function showProv(idx) {
        var p = atlas.provinces[idx]; if (!p || !detail) return;
        grid.querySelectorAll('.lf-tile').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-prov-i') === idx ? 'true' : 'false'); });
        detail.innerHTML = '<b>' + esc(p.en) + ' (' + esc(p.zh) + ')</b> — <strong>' + p.count + '</strong> national ICH sub-items archived · <strong>' + p.foodCount + '</strong> culinary heritage records.';
      }
      grid.querySelectorAll('.lf-tile').forEach(function (b) { b.addEventListener('click', function () { showProv(+this.getAttribute('data-prov-i')); }); });
      showProv(0);
    }
    if (list) {
      var qIn = document.getElementById('en-atlas-q');
      function renderFood(kw) {
        var k = (kw || '').trim().toLowerCase();
        var items = (atlas.foodSample || []).filter(function (f) {
          return !k || f.name.toLowerCase().indexOf(k) >= 0 || f.prov.toLowerCase().indexOf(k) >= 0 || f.code.toLowerCase().indexOf(k) >= 0;
        });
        list.innerHTML = items.map(function (f) {
          return '<article class="en-ch-card"><p class="label">' + esc(f.code) + ' · ' + esc(f.prov) + '</p><b>' + esc(f.name) + '</b><p class="en-meta-note" style="margin-top:6px">' + esc(f.region) + '</p></article>';
        }).join('') || '<p class="en-meta-note">No matching culinary heritage record.</p>';
      }
      if (qIn) qIn.addEventListener('input', function () { renderFood(this.value); });
      renderFood('');
    }
  }

  function mountQuiz(box, key, onUpdate) {
    var d = data();
    if (!box || !d || !d.episode_quizzes || !d.episode_quizzes[key]) return;
    var quiz = d.episode_quizzes[key], qs = quiz.questions || [];
    var idx = 0, right = 0, earned = 0, answered = false;

    function render() {
      var st = loadState(), cleared = !!(st.clearedQuizzes && st.clearedQuizzes[key]);
      if (idx >= qs.length) {
        var passed = right >= (quiz.pass_score || 3);
        box.innerHTML = '<div class="en-panel"><p class="label">Quiz Summary · ' + esc(quiz.title_en) + '</p>' +
          '<h3 class="en-q-title">Score: ' + right + ' / ' + qs.length + ' · +' + earned + ' pts</h3>' +
          '<p>' + ((passed || cleared) ? ('Seal unlocked: <b>' + esc(quiz.seal_en) + '</b>') : ('Answer ' + (quiz.pass_score || 3) + ' correctly to unlock the seal.')) + '</p>' +
          '<button type="button" class="en-btn" data-en-retry="1">Retry Quiz</button></div>';
        var rb = box.querySelector('[data-en-retry]');
        if (rb) rb.addEventListener('click', function () { idx = 0; right = 0; earned = 0; answered = false; render(); });
        return;
      }
      var q = qs[idx];
      box.innerHTML = '<div class="en-panel"><p class="label">' + esc(quiz.title_en) + ' · ' + (idx + 1) + ' / ' + qs.length + '</p>' +
        '<h3 class="en-q-title">' + esc(q.q_en) + '</h3>' +
        '<div class="en-opts">' + (q.options_en || []).map(function (o, oi) {
          return '<button type="button" class="en-opt" data-en-opt="' + oi + '"><b>' + String.fromCharCode(65 + oi) + '</b><span>' + esc(o) + '</span></button>';
        }).join('') + '</div><div class="en-fb" hidden></div></div>';
      var btns = box.querySelectorAll('[data-en-opt]'), fb = box.querySelector('.en-fb');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var pick = +this.getAttribute('data-en-opt'), ok = pick === q.answer;
          var cur = loadState(), wasCleared = !!cur.clearedQuizzes[key];
          cur.attemptCount++;
          if (ok) {
            cur.correctCount++; right++;
            if (!wasCleared) { earned += (q.points || 20); addScore(cur, q.points || 20); } else saveState(cur);
          } else saveState(cur);
          if (idx === qs.length - 1 && right >= (quiz.pass_score || 3)) {
            var lt = loadState(); lt.clearedQuizzes[key] = true; lt.seals[key] = quiz.seal_en; saveState(lt);
          }
          for (var j = 0; j < btns.length; j++) {
            btns[j].disabled = true;
            if (j === q.answer) btns[j].classList.add('is-right');
            else if (j === pick && !ok) btns[j].classList.add('is-wrong');
          }
          fb.hidden = false;
          fb.className = 'en-fb ' + (ok ? 'is-ok' : 'is-no');
          fb.innerHTML = '<p><b>' + (ok ? 'Correct' : 'Not quite') + '</b> — ' + esc(q.explain_en) + '</p>' +
            '<p class="en-meta-note">Source: ' + esc(q.source_en) + '</p>' +
            '<button type="button" class="en-btn" data-en-next="1">' + (idx + 1 < qs.length ? 'Next Question →' : 'See Results →') + '</button>';
          fb.querySelector('[data-en-next]').addEventListener('click', function () { idx++; answered = false; render(); });
          if (onUpdate) onUpdate();
        });
      }
    }
    render();
  }

  function initInteractive() {
    var root = document.getElementById('en-interactive-app'), d = data();
    if (!root || !d) return;
    var activeQuiz = d.episode_quizzes['03'] ? '03' : '02';
    var params = new URLSearchParams(window.location.search || '');
    if (params.get('ep') && d.episode_quizzes[params.get('ep')]) activeQuiz = params.get('ep');
    var chIdx = 0, stake = 10, revealed = false, chRes = null, activeBoard = 'monthly';

    function renderProfile() {
      var st = loadState(), rk = rankOf(st.yearPoints);
      var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
      set('en-nick', st.nickname);
      set('en-rank', rk.name_en);
      set('en-pts', String(st.points));
      set('en-correct', String(st.correctCount));
      set('en-streak', String(st.bestStreak));
      set('en-seals', Object.keys(st.seals || {}).length + ' / ' + Object.keys(d.episode_quizzes).length);
      var wall = document.getElementById('en-seals-wall');
      if (wall) {
        wall.innerHTML = Object.keys(d.episode_quizzes).map(function (k) {
          var q = d.episode_quizzes[k], on = !!(st.seals && st.seals[k]);
          return '<div class="en-seal-card' + (on ? ' is-on' : '') + '"><b>' + esc(q.seal_en) + '</b><p class="en-meta-note">' + esc(q.title_en) + ' · ' + (on ? 'Unlocked' : 'Locked') + '</p></div>';
        }).join('');
      }
    }

    function renderBoard() {
      var box = document.getElementById('en-board-mount');
      if (!box) return;
      var st = loadState(), rk = rankOf(st.yearPoints);
      var val = activeBoard === 'monthly' ? st.monthPoints : (activeBoard === 'annual' ? st.yearPoints : st.submissions.length * 40);
      var label = activeBoard === 'monthly' ? 'Monthly Points (Dec 2026)' : (activeBoard === 'annual' ? 'Annual Points (2026)' : 'Creator Honor Score');
      box.innerHTML = '<div class="en-panel"><p class="label">' + label + '</p>' +
        '<div class="en-board-row is-me"><b>LOCAL</b><div><b>' + esc(st.nickname) + '</b><div class="en-meta-note">' + esc(rk.name_en) + ' · ' + st.correctCount + ' correct · ' + Object.keys(st.seals || {}).length + ' seals</div></div><b style="font-size:22px">' + val + '</b></div>' +
        '<div class="en-board-row"><b>OPEN</b><div><b>Global Community Seats Open</b><div class="en-meta-note">Cloud leaderboard sync hook reserved; zero fabricated users.</div></div><span>Ready</span></div></div>';
    }

    function renderChallenge() {
      var box = document.getElementById('en-challenge-mount'), list = d.challenges || [];
      if (!box || !list.length) return;
      var st = loadState(), ch = list[chIdx % list.length], mult = multOf(st.streak);
      box.innerHTML = '<div class="en-panel"><p class="label">' + esc(ch.tag_en) + ' · Streak ' + st.streak + ' (' + mult + 'x) · Available ' + st.points + ' pts</p>' +
        '<h3 class="en-q-title">' + esc(ch.clue_en) + '</h3>' +
        '<div class="en-tabs">' + [10, 20, 50].map(function (v) { return '<button type="button" class="en-tab" data-es="' + v + '" aria-pressed="' + (stake === v ? 'true' : 'false') + '">' + v + ' pts</button>'; }).join('') + '</div>' +
        '<div class="en-opts">' + ch.options_en.map(function (o, oi) {
          var cls = 'en-opt' + (revealed ? (oi === ch.answer ? ' is-right' : (chRes && chRes.pick === oi ? ' is-wrong' : '')) : '');
          return '<button type="button" class="' + cls + '" data-ec="' + oi + '" ' + (revealed ? 'disabled' : '') + '><b>' + String.fromCharCode(65 + oi) + '</b><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        (revealed && chRes ? ('<div class="en-fb ' + (chRes.ok ? 'is-ok' : 'is-no') + '"><p><b>' + (chRes.ok ? ('Correct (+' + chRes.delta + ' pts)') : ('Missed (-' + chRes.delta + ' pts)')) + '</b> — ' + esc(ch.explain_en) + '</p><button type="button" class="en-btn" id="en-ch-next">Next Challenge →</button></div>') : '') +
        '</div>';
      box.querySelectorAll('[data-es]').forEach(function (b) { b.addEventListener('click', function () { stake = +this.getAttribute('data-es'); renderChallenge(); }); });
      box.querySelectorAll('[data-ec]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (revealed) return;
          var cur = loadState(), use = Math.min(stake, cur.points);
          if (use <= 0) { window.alert('Points depleted. Complete a quiz or claim daily cultural supply.'); return; }
          var pick = +this.getAttribute('data-ec'), ok = pick === ch.answer, delta = 0;
          cur.attemptCount++;
          if (ok) { cur.correctCount++; cur.streak++; cur.bestStreak = Math.max(cur.bestStreak, cur.streak); delta = Math.round(use * multOf(cur.streak)); addScore(cur, delta); }
          else { cur.streak = 0; delta = use; addScore(cur, -delta); }
          revealed = true; chRes = { pick: pick, ok: ok, delta: delta };
          renderProfile(); renderBoard(); renderChallenge();
        });
      });
      var nb = document.getElementById('en-ch-next');
      if (nb) nb.addEventListener('click', function () { chIdx = (chIdx + 1) % list.length; revealed = false; chRes = null; renderChallenge(); });
    }

    var qMount = document.getElementById('en-quiz-mount');
    document.querySelectorAll('[data-en-qtab]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeQuiz = this.getAttribute('data-en-qtab');
        document.querySelectorAll('[data-en-qtab]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-en-qtab') === activeQuiz ? 'true' : 'false'); });
        mountQuiz(qMount, activeQuiz, function () { renderProfile(); renderBoard(); });
      });
    });
    document.querySelectorAll('[data-en-qtab]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-en-qtab') === activeQuiz ? 'true' : 'false'); });
    document.querySelectorAll('[data-en-btab]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeBoard = this.getAttribute('data-en-btab');
        document.querySelectorAll('[data-en-btab]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-en-btab') === activeBoard ? 'true' : 'false'); });
        renderBoard();
      });
    });
    var nickBtn = document.getElementById('en-edit-nick');
    if (nickBtn) nickBtn.addEventListener('click', function () {
      var st = loadState(), next = window.prompt('Display name (stored locally):', st.nickname);
      if (next && next.trim()) { st.nickname = next.trim().slice(0, 24); saveState(st); renderProfile(); renderBoard(); }
    });
    var supplyBtn = document.getElementById('en-supply-btn');
    if (supplyBtn) supplyBtn.addEventListener('click', function () {
      var st = loadState();
      if (st.lastSupplyDay === today()) return;
      st.lastSupplyDay = today(); addScore(st, meta().supply_points || 30); renderProfile(); renderChallenge();
    });

    renderProfile();
    mountQuiz(qMount, activeQuiz, function () { renderProfile(); renderBoard(); });
    renderChallenge();
    renderBoard();
  }

  function initEpQuiz() {
    var box = document.getElementById('en-ep-quiz-mount');
    if (box) mountQuiz(box, box.getAttribute('data-ep-quiz'));
  }

  function initCreators() {
    var form = document.getElementById('en-creator-form'), logBox = document.getElementById('en-creator-log'), msg = document.getElementById('en-creator-msg');
    if (!form) return;
    function renderLog() {
      if (!logBox) return;
      var subs = loadState().submissions || [];
      logBox.innerHTML = subs.length ? subs.map(function (s) { return '<div class="en-board-row"><b>' + esc(s.date) + '</b><div><b>' + esc(s.title) + '</b><div class="en-meta-note">' + esc(s.track) + ' · ' + esc(s.author) + '</div></div><span>+40 pts</span></div>'; }).join('') : '<p class="en-meta-note">No local submissions logged yet.</p>';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var track = form.track.value, title = form.title.value.trim() || 'Untitled Proposal', author = form.author.value.trim() || 'Creator', link = form.link.value.trim() || 'N/A';
      var body = ['[LongFlame Creator Submission]', 'Track: ' + track, 'Title: ' + title, 'Creator: ' + author, 'Portfolio / Notes: ' + link].join('\n');
      var st = loadState();
      st.submissions.unshift({ date: today(), track: track, title: title, author: author });
      addScore(st, 40);
      renderLog();
      copyText(body, function () {});
      if (msg) msg.textContent = 'Draft saved locally (+40 Creator Honor pts) and copied. Opening email draft to hello@longflame.com.';
      window.location.href = 'mailto:hello@longflame.com?subject=' + encodeURIComponent('LongFlame Creator Call - ' + title) + '&body=' + encodeURIComponent(body);
    });
    renderLog();
  }

  function initStore() {
    var mall = window.MALL_DATA, grid = document.getElementById('en-store-grid');
    if (!mall || !grid) return;
    var activeCat = 'all';
    function renderWish() {
      var st = loadState(), chosen = mall.items.filter(function (i) { return st.wishlist.indexOf(i.id) >= 0; });
      var bar = document.getElementById('en-wish-bar'), cnt = document.getElementById('en-wish-count'), mail = document.getElementById('en-wish-mail');
      if (bar) bar.hidden = !chosen.length;
      if (cnt) cnt.textContent = String(chosen.length);
      var body = ['[LongFlame Global Storefront Inquiry]'].concat(chosen.map(function (i, idx) { return (idx + 1) + '. ' + i.name_en + ' (' + i.ich_code + ', ' + i.origin_en + ')'; })).join('\n');
      if (mail) mail.href = 'mailto:hello@longflame.com?subject=' + encodeURIComponent('LongFlame Inquiry List (' + chosen.length + ' items)') + '&body=' + encodeURIComponent(body);
    }
    function render() {
      var st = loadState();
      var list = mall.items.filter(function (i) { return activeCat === 'all' || i.cat === activeCat; });
      grid.innerHTML = list.map(function (i) {
        var on = st.wishlist.indexOf(i.id) >= 0;
        return '<article class="en-item-card"><img src="' + esc(i.en_img) + '" alt="' + esc(i.name_en) + '" loading="lazy">' +
          '<div class="en-item-body"><p class="label">' + esc(i.ich_code) + ' · ' + esc(i.origin_en) + '</p>' +
          '<h3>' + esc(i.name_en) + '</h3><p>' + esc(i.desc_en) + '</p>' +
          '<p class="en-meta-note">' + esc(i.status_en) + '</p>' +
          '<p class="en-meta-note">' + esc(i.img_note_en) + '</p>' +
          '<button type="button" class="en-btn' + (on ? ' is-wished' : '') + '" data-en-wish="' + esc(i.id) + '">' + (on ? 'In Inquiry List' : 'Add to Inquiry List') + '</button></div></article>';
      }).join('');
      grid.querySelectorAll('[data-en-wish]').forEach(function (b) {
        b.addEventListener('click', function () {
          var st2 = loadState(), id = this.getAttribute('data-en-wish'), ix = st2.wishlist.indexOf(id);
          if (ix >= 0) st2.wishlist.splice(ix, 1); else st2.wishlist.push(id);
          saveState(st2); render(); renderWish();
        });
      });
    }
    document.querySelectorAll('[data-en-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        activeCat = this.getAttribute('data-en-cat');
        document.querySelectorAll('[data-en-cat]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-en-cat') === activeCat ? 'true' : 'false'); });
        render();
      });
    });
    var clr = document.getElementById('en-wish-clear');
    if (clr) clr.addEventListener('click', function () { var st = loadState(); st.wishlist = []; saveState(st); render(); renderWish(); });
    render(); renderWish();
  }

  function boot() { initHomeStage(); initVideoQuizLoop(); initAtlas(); initInteractive(); initEpQuiz(); initCreators(); initStore(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
