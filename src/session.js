/* ENGLISH AI PRO — practice setup, exercise session (7 exercise types), results */
(function () {
'use strict';
var EAP = window.EAP, S = EAP.S, U = EAP.U, UI = EAP.UI, h = UI.h, t = EAP.t, icon = UI.icon, L = window.EAPLemma;
var P = EAP.Practice = { pending: null, session: null, last: { source: 'due', type: 'mixed', count: 20, dir: 'en' } };
var TYPES = ['mixed', 'flashcard', 'choice', 'writing', 'context', 'matching', 'listening', 'reread'];

/* ---------------- card selection ---------------- */
function selectCards(o) {
  var cs = S.cards.slice();
  var textOf = function (c) { return c.contexts[0] ? EAP.getText(c.contexts[0].textId) : null; };
  switch (o.source) {
    case 'due': cs = cs.filter(EAP.isDue).sort(function (a, b) { return a.due < b.due ? -1 : 1; }); break;
    case 'new': case 'learning': case 'mastered': cs = U.shuffle(cs.filter(function (c) { return c.status === o.source; })); break;
    case 'ids': var set = new Set(o.ids || []); cs = cs.filter(function (c) { return set.has(c.id); }); break;
    case 'text': cs = U.shuffle(cs.filter(function (c) { return c.contexts.some(function (x) { return x.textId === o.textId; }); })); break;
    case 'topic': cs = U.shuffle(cs.filter(function (c) { var x = textOf(c); return x && x.topic === o.topic; })); break;
    case 'level': cs = U.shuffle(cs.filter(function (c) { var x = textOf(c); return x && x.level === o.level; })); break;
    default: cs = U.shuffle(cs);
  }
  if (o.count && o.count > 0) cs = cs.slice(0, o.count);
  return cs;
}
P.selectCards = selectCards;

function ctxInfo(c) {
  for (var i = 0; i < c.contexts.length; i++) {
    var x = c.contexts[i], s = x.sentence || '';
    var forms = [x.surface].concat(c.forms || [], [c.lemma]).filter(Boolean);
    for (var k = 0; k < forms.length; k++) {
      var re = new RegExp('(^|[^A-Za-z\'])(' + forms[k].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + ')(?![A-Za-z])', 'i');
      var m = re.exec(s);
      if (m) { var st = m.index + m[1].length; return { sentence: s, start: st, end: st + m[2].length, form: m[2] }; }
    }
  }
  return null;
}
P.ctxInfo = ctxInfo;

function itemsFor(cards, type, dir) {
  var items = [];
  var canListen = EAP.TTS.available();
  var single = function (c, ty) {
    if (ty === 'context' && !ctxInfo(c)) ty = 'writing';
    if (ty === 'listening' && !canListen && !c.ipa) ty = 'writing';
    return { type: ty, cardId: c.id, dir: ty === 'flashcard' ? (dir === 'random' ? (Math.random() < 0.5 ? 'en' : 'tr') : (dir || 'en')) : null };
  };
  if (type === 'matching') {
    for (var i = 0; i < cards.length; i += 5) {
      var g = cards.slice(i, i + 5);
      if (g.length >= 2) items.push({ type: 'matching', cardIds: g.map(function (c) { return c.id; }) });
      else g.forEach(function (c) { items.push(single(c, 'choice')); });
    }
    return items;
  }
  if (type === 'reread') {
    var byText = {};
    cards.forEach(function (c) {
      var x = c.contexts.filter(function (k) { return EAP.getText(k.textId); })[0];
      if (x) (byText[x.textId] = byText[x.textId] || []).push(c.id); else items.push(single(c, 'flashcard'));
    });
    Object.keys(byText).forEach(function (tid) { items.unshift({ type: 'reread', textId: tid, cardIds: byText[tid] }); });
    return items;
  }
  if (type === 'mixed') {
    var first = [], second = [];
    cards.forEach(function (c) {
      if (c.reps === 0) {
        first.push(single(c, 'flashcard'));
        second.push(single(c, ctxInfo(c) ? 'context' : 'writing'));
      } else {
        var opts = ['choice', 'writing', 'context', 'flashcard'];
        if (canListen) opts.push('listening');
        if (!ctxInfo(c)) opts = opts.filter(function (x) { return x !== 'context'; });
        first.push(single(c, opts[Math.floor(Math.random() * opts.length)]));
      }
    });
    return first.concat(second);
  }
  return cards.map(function (c) { return single(c, type); });
}

P.setup = function (o) { P.pending = o || null; UI.go('#/practice'); };

P.start = function (o) {
  o = Object.assign({}, P.last, o || {});
  var cards = selectCards(o);
  if (!cards.length) { UI.toast(t('noCardsForSession'), 'bad'); return false; }
  var items = itemsFor(cards, o.type, o.dir);
  var pending = {};
  items.forEach(function (it) { (it.cardIds || [it.cardId]).forEach(function (id) { pending[id] = (pending[id] || 0) + 1; }); });
  P.session = { opts: o, items: items, idx: 0, grades: {}, productive: {}, pending: pending, requeue: {}, log: [], started: Date.now(), itemStart: Date.now(), committed: {} };
  UI.go('#/session');
  return true;
};

function cardById(id) { for (var i = 0; i < S.cards.length; i++) if (S.cards[i].id === id) return S.cards[i]; return null; }

// Records one answer; commits SRS for the card when all its items in this session are done.
function answer(item, cardId, grade, correct, given, opts) {
  var s = P.session, c = cardById(cardId);
  if (!c) return;
  opts = opts || {};
  EAP.logReview({ cardId: cardId, type: item.type, answer: U.clampStr(given || '', 300), grade: grade, correct: !!correct, ms: Date.now() - s.itemStart });
  s.log.push({ cardId: cardId, type: item.type, correct: !!correct, grade: grade });
  s.grades[cardId] = s.grades[cardId] === undefined ? grade : Math.min(s.grades[cardId], grade);
  if (correct && (item.type === 'writing' || item.type === 'context')) s.productive[cardId] = true;
  var requeueItem = opts.requeueItem || (grade === 0 && !item.cardIds ? { type: item.type, cardId: cardId, dir: item.dir } : null);
  var rk = cardId;
  if (requeueItem && (s.requeue[rk] || 0) < 2) {
    s.requeue[rk] = (s.requeue[rk] || 0) + 1;
    var pos = Math.min(s.items.length, s.idx + 3 + Math.floor(Math.random() * 3));
    s.items.splice(pos, 0, requeueItem);
    s.pending[cardId]++;
  }
  s.pending[cardId]--;
  if (s.pending[cardId] <= 0 && !s.committed[cardId]) {
    s.committed[cardId] = true;
    EAP.schedule(c, s.grades[cardId], { productiveOk: !!s.productive[cardId] });
    EAP.saveCard(c);
  }
}
P._answer = answer;

/* ---------------- practice setup screen ---------------- */
UI.screens.practice = function (main) {
  UI.setTop(t('nav_practice'));
  var o = Object.assign({}, P.last);
  if (P.pending) { Object.assign(o, P.pending); P.pending = null; }
  var counts = { due: EAP.dueCards().length, all: S.cards.length, new: 0, learning: 0, mastered: 0 };
  S.cards.forEach(function (c) { counts[c.status]++; });
  if (!S.cards.length) {
    main.appendChild(h('section', { class: 'card center' }, h('h3', { text: t('noCardsYet') }), h('p', { class: 'muted', text: t('noCardsYetHint') }),
      UI.btn(t('openTexts'), { kind: 'primary', onclick: function () { UI.go('#/texts'); } })));
    return;
  }
  var info = h('p', { class: 'muted', 'aria-live': 'polite' });
  var upd = function () { var n = selectCards(Object.assign({}, o, { count: 0 })).length; info.textContent = t('availableN', { n: n, m: Math.min(n, o.count || n) }); startBtn.disabled = !n; };
  var srcOpts = [['due', t('src_due') + ' (' + counts.due + ')'], ['all', t('src_all') + ' (' + counts.all + ')'], ['new', UI.statusLabel('new') + ' (' + counts.new + ')'],
    ['learning', UI.statusLabel('learning') + ' (' + counts.learning + ')'], ['mastered', UI.statusLabel('mastered') + ' (' + counts.mastered + ')'],
    ['text', t('src_text')], ['topic', t('src_topic')], ['level', t('src_level')]];
  if (o.source === 'ids') srcOpts.unshift(['ids', t('src_selected') + ' (' + (o.ids || []).length + ')']);
  var textsWith = EAP.allTexts().filter(function (x) { return S.cards.some(function (c) { return c.contexts.some(function (k) { return k.textId === x.id; }); }); });
  var extra = h('div', { class: 'extra' });
  var drawExtra = function () {
    extra.textContent = '';
    if (o.source === 'text') { if (!o.textId && textsWith[0]) o.textId = textsWith[0].id; extra.appendChild(h('select', { 'aria-label': t('src_text'), onchange: function (e) { o.textId = e.target.value; upd(); } }, textsWith.map(function (x) { return h('option', { value: x.id, text: x.title, selected: o.textId === x.id }); }))); }
    if (o.source === 'topic') { o.topic = o.topic || 'daily'; extra.appendChild(h('select', { 'aria-label': t('src_topic'), onchange: function (e) { o.topic = e.target.value; upd(); } }, ['daily', 'education', 'profession', 'travel', 'science', 'health', 'technology', 'nature', 'culture', 'other'].map(function (x) { return h('option', { value: x, text: UI.topicLabel(x), selected: o.topic === x }); }))); }
    if (o.source === 'level') { o.level = o.level || 'A1'; extra.appendChild(h('select', { 'aria-label': t('src_level'), onchange: function (e) { o.level = e.target.value; upd(); } }, ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (x) { return h('option', { value: x, text: x, selected: o.level === x }); }))); }
  };
  var srcSel = h('select', { id: 'src-sel', 'aria-label': t('source2'), onchange: function (e) { o.source = e.target.value; drawExtra(); upd(); } }, srcOpts.map(function (x) { return h('option', { value: x[0], text: x[1], selected: o.source === x[0] }); }));
  var typeGrid = h('div', { class: 'type-grid', role: 'radiogroup', 'aria-label': t('exType') }, TYPES.map(function (ty) {
    return h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.type === ty), class: 'type-btn' + (o.type === ty ? ' on' : ''), 'data-type': ty,
      onclick: function (e) { o.type = ty; typeGrid.querySelectorAll('.type-btn').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); }); e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-checked', 'true'); } },
      h('b', { text: t('ex_' + ty) }), h('small', { text: t('exd_' + ty) }));
  }));
  var countSel = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t('wordCount') }, [5, 10, 20, 50, 0].map(function (n) {
    return h('button', { type: 'button', role: 'radio', 'aria-checked': String(o.count === n), class: o.count === n ? 'on' : '', text: n ? String(n) : t('all'), onclick: function (e) {
      o.count = n; countSel.querySelectorAll('button').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); }); e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-checked', 'true'); upd();
    } });
  }));
  var dirSel = h('select', { 'aria-label': t('direction'), onchange: function (e) { o.dir = e.target.value; } },
    [['en', t('dir_en')], ['tr', t('dir_tr')], ['random', t('dir_random')]].map(function (x) { return h('option', { value: x[0], text: x[1], selected: o.dir === x[0] }); }));
  var startBtn = UI.btn(t('start'), { kind: 'primary big', icon: 'play', id: 'start-session', onclick: function () { P.last = { source: o.source === 'ids' ? 'due' : o.source, type: o.type, count: o.count, dir: o.dir, textId: o.textId, topic: o.topic, level: o.level }; P.start(o); } });
  main.appendChild(h('section', { class: 'card' },
    h('div', { class: 'form' },
      h('label', {}, h('span', { text: t('source2') }), h('div', { class: 'inline' }, srcSel, extra)),
      h('div', {}, h('span', { class: 'lbl', text: t('exType') }), typeGrid),
      h('div', { class: 'form-row' }, h('div', {}, h('span', { class: 'lbl', text: t('wordCount') }), countSel), h('label', {}, h('span', { text: t('direction') }), dirSel))),
    info, startBtn));
  drawExtra(); upd();
};

/* ---------------- session screen ---------------- */
var keyHandler = null;
UI.screens.session = function (main) {
  var s = P.session;
  if (!s) { UI.go('#/practice'); return; }
  UI.setTop(t('nav_practice'), '#/practice');
  var onKey = function (e) { if (keyHandler && !e.ctrlKey && !e.metaKey && !e.altKey) keyHandler(e); };
  document.addEventListener('keydown', onKey);
  UI.cleanup.push(function () { document.removeEventListener('keydown', onKey); keyHandler = null; });
  var stage = h('div', { class: 'session' });
  main.appendChild(stage);
  renderItem(stage);
};

function progressBar(s) {
  var total = s.items.length, done = s.idx;
  return h('div', { class: 'sess-top' },
    h('div', { class: 'bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(done) }, h('i', { style: 'width:' + (done / total * 100) + '%' })),
    h('span', { class: 'muted small', text: (done + 1) + ' / ' + total }),
    UI.btn(t('finish'), { small: true, onclick: function () { finish(true); } }));
}

function renderItem(stage) {
  var s = P.session;
  stage.textContent = '';
  keyHandler = null;
  if (s.idx >= s.items.length) return results(stage);
  var it = s.items[s.idx];
  var c = it.cardId ? cardById(it.cardId) : null;
  if (it.cardId && !c) { s.idx++; return renderItem(stage); }
  s.itemStart = Date.now();
  stage.appendChild(progressBar(s));
  var box = h('div', { class: 'ex ex-' + it.type });
  stage.appendChild(box);
  box.appendChild(h('div', { class: 'ex-type', text: t('ex_' + it.type) }));
  var next = function () { s.idx++; renderItem(stage); };
  ({ flashcard: exFlashcard, choice: exChoice, writing: exWriting, context: exContext, listening: exListening, matching: exMatching, reread: exReread }[it.type])(box, it, c, next);
  var f = box.querySelector('input[type=text]') || box.querySelector('.focus-first');
  if (f) setTimeout(function () { f.focus(); }, 30);
}

function sentenceEl(c, blank) {
  var ci = ctxInfo(c);
  if (!ci) return null;
  var q = h('blockquote', { class: 'ctx', lang: 'en' });
  q.appendChild(document.createTextNode(ci.sentence.slice(0, ci.start)));
  q.appendChild(blank ? h('span', { class: 'blank', text: '_____' }) : h('mark', { text: ci.form }));
  q.appendChild(document.createTextNode(ci.sentence.slice(ci.end)));
  return q;
}
function wordHead(c, withSpeaker) {
  return h('div', { class: 'ex-word' }, h('span', { lang: 'en', text: c.lemma }),
    withSpeaker ? UI.iconBtn('speaker', t('listen'), function () { EAP.TTS.speak(c.lemma); }) : null,
    c.ipa ? h('span', { class: 'ipa', text: '/' + c.ipa + '/' }) : null);
}
function feedback(box, ok, c, extra, next, label) {
  var fb = h('div', { class: 'feedback ' + (ok === true ? 'good' : ok === false ? 'bad' : 'neutral'), role: 'status' },
    h('b', { text: label || (ok ? t('correctMsg') : t('wrongMsg')) }),
    extra || null,
    h('div', { class: 'fb-card' }, h('span', { lang: 'en', class: 'strong', text: c.lemma }), ' — ', h('span', { text: EAP.translationOf(c) })),
    sentenceEl(c, false));
  var btn = UI.btn(t('continue') + ' ⏎', { kind: 'primary', id: 'btn-next', onclick: next });
  fb.appendChild(btn);
  box.appendChild(fb);
  setTimeout(function () { btn.focus(); }, 30);
  keyHandler = function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } };
}
function gradeButtons(box, onGrade) {
  var labels = [t('g_0'), t('g_1'), t('g_2'), t('g_3')];
  var row = h('div', { class: 'grades', role: 'group', 'aria-label': t('rateYourself') }, labels.map(function (l, g) {
    return h('button', { type: 'button', class: 'grade g' + g, 'data-grade': String(g), onclick: function () { onGrade(g); } }, h('kbd', { text: String(g + 1) }), h('span', { text: l }));
  }));
  box.appendChild(row);
  keyHandler = function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= 4) { e.preventDefault(); onGrade(n - 1); } };
}

/* 1. Flashcard */
function exFlashcard(box, it, c, next) {
  var front = h('div', { class: 'flash front' });
  if (it.dir === 'tr') front.appendChild(h('div', { class: 'ex-prompt' }, h('span', { class: 'big-tr', text: EAP.translationOf(c) }), c.pos ? h('span', { class: 'pos', text: UI.posLabel(c.pos) }) : null));
  else { front.appendChild(wordHead(c, true)); var se = sentenceEl(c, false); if (se) front.appendChild(se); }
  box.appendChild(front);
  var reveal = function () {
    revealBtn.remove();
    var back = h('div', { class: 'flash back' },
      it.dir === 'tr' ? wordHead(c, true) : null,
      h('div', { class: 'big-tr', text: EAP.translationOf(c) }),
      c.en ? h('div', { class: 'muted', lang: 'en', text: c.en }) : null,
      it.dir === 'tr' ? sentenceEl(c, false) : null);
    box.appendChild(back);
    gradeButtons(box, function (g) { answer(it, c.id, g, g > 0, t('g_' + g)); next(); });
  };
  var revealBtn = UI.btn(t('showAnswer') + ' ␣', { kind: 'primary focus-first', id: 'btn-reveal', onclick: reveal });
  box.appendChild(revealBtn);
  keyHandler = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); reveal(); } };
  if (it.dir !== 'tr' && EAP.TTS.available()) { /* no auto-play: user decides */ }
}

/* 2. Multiple choice (4 options, unique distractors) */
P.distractors = function (c, n) {
  var correct = EAP.primaryTr(c), seen = new Set([U.normAnswer(correct)]), out = [];
  var tryAdd = function (txt) { var k = U.normAnswer(txt); if (txt && !seen.has(k) && out.length < n) { seen.add(k); out.push(txt); } };
  var lang = S.settings.trLang === 'ru' ? 'ru' : 'uz';
  U.shuffle(S.cards.filter(function (x) { return x.id !== c.id && x.lemma.toLowerCase() !== c.lemma.toLowerCase(); })).forEach(function (x) { if (!c.pos || x.pos === c.pos) tryAdd(EAP.primaryTr(x)); });
  if (out.length < n) {
    var all = Array.from(S.senseById.values());
    var same = U.shuffle(all.filter(function (s) { return s.pos === c.pos && s.lemma.toLowerCase() !== c.lemma.toLowerCase(); })).slice(0, 60);
    same.forEach(function (s) { tryAdd(s[lang] || s.uz); });
    U.shuffle(all).slice(0, 80).forEach(function (s) { if (s.lemma.toLowerCase() !== c.lemma.toLowerCase()) tryAdd(s[lang] || s.uz); });
  }
  return out;
};
function exChoice(box, it, c, next) {
  box.appendChild(h('p', { class: 'muted', text: t('chooseTr') }));
  box.appendChild(wordHead(c, true));
  var se = sentenceEl(c, false); if (se) box.appendChild(se);
  var correct = EAP.primaryTr(c);
  var opts = U.shuffle([correct].concat(P.distractors(c, 3)));
  var done = false;
  var grid = h('div', { class: 'options' });
  var pick = function (i) {
    if (done || !opts[i]) return; done = true;
    var ok = opts[i] === correct;
    grid.querySelectorAll('button').forEach(function (b, j) { b.disabled = true; if (opts[j] === correct) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    answer(it, c.id, ok ? 2 : 0, ok, opts[i]);
    feedback(box, ok, c, null, next);
  };
  opts.forEach(function (o, i) { grid.appendChild(h('button', { type: 'button', class: 'option' + (i === 0 ? ' focus-first' : ''), onclick: function () { pick(i); } }, h('kbd', { text: String(i + 1) }), h('span', { text: o }))); });
  box.appendChild(grid);
  keyHandler = function (e) { var n = parseInt(e.key, 10); if (n >= 1 && n <= opts.length) { e.preventDefault(); pick(n - 1); } };
}

/* shared: typed answer with letter diff */
function typedAnswer(box, it, c, next, target, accept, promptNodes) {
  promptNodes.forEach(function (n) { if (n) box.appendChild(n); });
  var hintUsed = false;
  var inp = h('input', { type: 'text', class: 'answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': t('yourAnswer'), placeholder: t('typeHere'), lang: 'en' });
  var hintEl = h('div', { class: 'hint muted', 'aria-live': 'polite' });
  var done = false;
  var check = function (giveUp) {
    if (done) return;
    var given = inp.value;
    if (!giveUp && !given.trim()) { inp.focus(); return; }
    done = true; inp.disabled = true;
    var res = giveUp ? { ok: false } : accept(U.normAnswer(given));
    var grade = res.ok ? (hintUsed || res.partial ? 1 : 2) : 0;
    answer(it, c.id, grade, res.ok, giveUp ? '' : given);
    var extra = null;
    if (!res.ok && given.trim()) {
      var d = U.diff(given.trim(), target);
      extra = h('div', { class: 'diff', 'aria-label': t('yourAnswer') + ': ' + given + '. ' + t('rightAnswer') + ': ' + target },
        h('span', { class: 'muted small', text: t('letters') + ': ' }), d.map(function (x) { return h('span', { class: 'd-' + x.t, text: x.c }); }),
        h('div', { class: 'muted small' }, t('rightAnswer') + ': ', h('b', { lang: 'en', text: target })));
    } else if (res.ok && res.note) extra = h('div', { class: 'muted', text: res.note });
    feedback(box, res.ok, c, extra, next, giveUp ? t('answerWas') : null);
  };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); check(false); } });
  box.appendChild(inp);
  box.appendChild(hintEl);
  box.appendChild(h('div', { class: 'btn-row' },
    UI.btn(t('check'), { kind: 'primary', onclick: function () { check(false); } }),
    UI.btn(t('hint'), { onclick: function () { hintUsed = true; hintEl.textContent = t('hintText', { f: target.charAt(0), n: target.replace(/\s/g, '').length }); } }),
    UI.btn(t('dontKnow'), { onclick: function () { check(true); } })));
}

/* 3. Writing */
function exWriting(box, it, c, next) {
  typedAnswer(box, it, c, next, c.lemma, function (g) { return { ok: g === U.normAnswer(c.lemma) }; }, [
    h('p', { class: 'muted', text: t('writeEnglish') }),
    h('div', { class: 'ex-prompt' }, h('span', { class: 'big-tr', text: EAP.translationOf(c) }), c.pos ? h('span', { class: 'pos', text: UI.posLabel(c.pos) }) : null),
    c.en ? h('p', { class: 'muted', lang: 'en', text: c.en }) : null]);
}

/* 4. Context (cloze in the original sentence) */
function exContext(box, it, c, next) {
  var ci = ctxInfo(c);
  if (!ci) return exWriting(box, it, c, next);
  typedAnswer(box, it, c, next, ci.form, function (g) {
    if (g === U.normAnswer(ci.form)) return { ok: true };
    if (g === U.normAnswer(c.lemma)) return { ok: true, partial: true, note: t('formNote', { f: ci.form }) };
    return { ok: false };
  }, [h('p', { class: 'muted', text: t('fillBlank') }), sentenceEl(c, true), h('p', { class: 'hint-tr' }, t('meaning') + ': ', h('b', { text: EAP.translationOf(c) }))]);
}

/* 5. Listening */
function exListening(box, it, c, next) {
  var voice = EAP.TTS.available();
  var prompt = voice
    ? h('div', { class: 'listen' }, UI.btn(t('playAgain'), { kind: 'big', icon: 'speaker', onclick: function () { EAP.TTS.speak(c.lemma); } }), h('p', { class: 'muted', text: t('listenWrite') }))
    : h('div', { class: 'listen' }, h('p', { class: 'notice', text: t('noVoiceIpa') }), h('div', { class: 'ipa big', text: '/' + c.ipa + '/' }));
  typedAnswer(box, it, c, next, c.lemma, function (g) { return { ok: g === U.normAnswer(c.lemma) }; }, [prompt]);
  if (voice) setTimeout(function () { EAP.TTS.speak(c.lemma); }, 250);
}

/* 6. Matching */
function exMatching(box, it, c0, next) {
  var cards = it.cardIds.map(cardById).filter(Boolean);
  var left = U.shuffle(cards), right = U.shuffle(cards);
  var errors = {}, matched = 0, selL = null;
  box.appendChild(h('p', { class: 'muted', text: t('matchHint') }));
  var colL = h('div', { class: 'mcol' }), colR = h('div', { class: 'mcol' });
  var bl = left.map(function (c) { return h('button', { type: 'button', class: 'mbtn', lang: 'en', 'data-id': c.id, text: c.lemma, onclick: function (e) { if (e.currentTarget.disabled) return; bl.forEach(function (b) { b.classList.remove('sel'); }); e.currentTarget.classList.add('sel'); selL = c.id; } }); });
  var br = right.map(function (c) { return h('button', { type: 'button', class: 'mbtn', 'data-id': c.id, text: EAP.primaryTr(c), onclick: function (e) {
    var b = e.currentTarget; if (!selL || b.disabled) return;
    var lb = bl.filter(function (x) { return x.getAttribute('data-id') === selL; })[0];
    if (selL === c.id) {
      lb.disabled = true; b.disabled = true; lb.classList.remove('sel'); lb.classList.add('right'); b.classList.add('right');
      matched++; selL = null;
      if (matched === cards.length) {
        cards.forEach(function (x) { answer(it, x.id, errors[x.id] ? 0 : 2, !errors[x.id], 'match'); });
        var errN = Object.keys(errors).length;
        var fb = h('div', { class: 'feedback ' + (errN ? 'bad' : 'good'), role: 'status' }, h('b', { text: errN ? t('matchErrors', { n: errN }) : t('allCorrect') }));
        var nb = UI.btn(t('continue') + ' ⏎', { kind: 'primary', onclick: next });
        fb.appendChild(nb); box.appendChild(fb); setTimeout(function () { nb.focus(); }, 30);
        keyHandler = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); next(); } };
      }
    } else {
      errors[selL] = true;
      b.classList.add('wrong'); lb.classList.add('wrong');
      setTimeout(function () { b.classList.remove('wrong'); lb.classList.remove('wrong'); }, 600);
    }
  } }); });
  bl.forEach(function (b) { colL.appendChild(b); }); br.forEach(function (b) { colR.appendChild(b); });
  if (bl[0]) bl[0].classList.add('focus-first');
  box.appendChild(h('div', { class: 'match' }, colL, colR));
}

/* 7. Re-reading the text without translations */
function exReread(box, it, c0, next) {
  var text = EAP.getText(it.textId);
  var cards = it.cardIds.map(cardById).filter(Boolean);
  if (!text || !cards.length) { cards.forEach(function (c) { answer(it, c.id, 2, true, ''); }); return next(); }
  box.appendChild(h('h3', { text: text.title }));
  box.appendChild(h('p', { class: 'muted', text: t('rereadHint') }));
  var forgot = {};
  var reader = h('div', { class: 'reader rr', lang: 'en', style: 'font-size:' + S.settings.fontSize + 'px' });
  var tokens = [];
  text.body.split(/\n\s*\n/).forEach(function (para) {
    if (!para.trim()) return;
    var p = h('p', {}), last = 0;
    L.tokenize(para).forEach(function (tk) {
      if (tk.i > last) p.appendChild(document.createTextNode(para.slice(last, tk.i)));
      var sp = h('span', { class: 'w' }); sp.textContent = tk.w;
      p.appendChild(sp); tokens.push({ w: tk.w, el: sp });
      last = tk.i + tk.w.length;
    });
    if (last < para.length) p.appendChild(document.createTextNode(para.slice(last)));
    reader.appendChild(p);
  });
  cards.forEach(function (c) {
    var words = c.lemma.toLowerCase().split(' ');
    var forms = c.forms || [];
    tokens.forEach(function (tk, i) {
      var hit = c.phrase ? EAP.matchPhraseAt(tokens, i, words) : (forms.indexOf(L.norm(tk.w)) >= 0 || EAP.lemmaOf(tk.w).toLowerCase() === c.lemma.toLowerCase());
      if (!hit) return;
      var n = c.phrase ? words.length : 1;
      for (var k = i; k < i + n; k++) {
        var el = tokens[k].el;
        if (el.classList.contains('target')) continue;
        el.classList.add('target'); el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('data-card', c.id);
        el.setAttribute('aria-pressed', 'false');
      }
    });
  });
  var toggle = function (el) {
    var id = el.getAttribute('data-card'); if (!id) return;
    forgot[id] = !forgot[id];
    reader.querySelectorAll('[data-card="' + id + '"]').forEach(function (x) {
      x.classList.toggle('forgot', forgot[id]); x.setAttribute('aria-pressed', String(!!forgot[id]));
      var c = cardById(id);
      if (forgot[id] && c) x.setAttribute('title', EAP.primaryTr(c)); else x.removeAttribute('title');
    });
    info.textContent = t('nForgot', { n: Object.keys(forgot).filter(function (k) { return forgot[k]; }).length });
  };
  reader.addEventListener('click', function (e) { var el = e.target.closest('.target'); if (el) toggle(el); });
  reader.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('target')) { e.preventDefault(); toggle(e.target); } });
  var info = h('p', { class: 'muted small', 'aria-live': 'polite' });
  box.appendChild(reader);
  box.appendChild(info);
  box.appendChild(UI.btn(t('finishReading'), { kind: 'primary', onclick: function () {
    var forgotCards = cards.filter(function (c) { return forgot[c.id]; });
    cards.forEach(function (c) {
      if (forgot[c.id]) answer(it, c.id, 0, false, 'forgot', { requeueItem: { type: 'flashcard', cardId: c.id, dir: 'en' } });
      else answer(it, c.id, 2, true, 'ok');
    });
    var fb = h('div', { class: 'feedback ' + (forgotCards.length ? 'bad' : 'good'), role: 'status' },
      h('b', { text: forgotCards.length ? t('rereadErrors', { n: forgotCards.length }) : t('allCorrect') }),
      forgotCards.length ? h('ul', {}, forgotCards.map(function (c) { return h('li', {}, h('b', { lang: 'en', text: c.lemma }), ' — ' + EAP.translationOf(c)); })) : null);
    var nb = UI.btn(t('continue') + ' ⏎', { kind: 'primary', onclick: next });
    fb.appendChild(nb); box.appendChild(fb); setTimeout(function () { nb.focus(); }, 30);
    keyHandler = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); next(); } };
  } }));
}

/* ---------------- finish & results ---------------- */
function finish(early) {
  var s = P.session;
  if (!s) return;
  // commit cards that were answered but still have pending (requeued) items
  Object.keys(s.grades).forEach(function (id) {
    if (!s.committed[id]) { s.committed[id] = true; var c = cardById(id); if (c) { EAP.schedule(c, s.grades[id], { productiveOk: !!s.productive[id] }); EAP.saveCard(c); } }
  });
  if (early) { s.idx = s.items.length; UI.route(); }
}
function results(stage) {
  finish(false);
  var s = P.session;
  keyHandler = null;
  var total = s.log.length, ok = s.log.filter(function (x) { return x.correct; }).length;
  var secs = Math.round((Date.now() - s.started) / 1000);
  var ids = Object.keys(s.grades);
  var errIds = ids.filter(function (id) { return s.grades[id] === 0; });
  stage.appendChild(h('section', { class: 'card results' },
    h('h2', { text: t('sessionDone') }),
    h('div', { class: 'kpis' },
      h('div', { class: 'kpi' }, h('span', { text: t('answers') }), h('b', { text: String(total) })),
      h('div', { class: 'kpi' }, h('span', { text: t('accuracy') }), h('b', { text: total ? Math.round(ok / total * 100) + '%' : '—' })),
      h('div', { class: 'kpi' }, h('span', { text: t('words') }), h('b', { text: String(ids.length) })),
      h('div', { class: 'kpi' }, h('span', { text: t('time') }), h('b', { text: Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') }))),
    h('table', { class: 'tbl' }, h('thead', {}, h('tr', {}, h('th', { text: t('word') }), h('th', { text: t('grade') }), h('th', { text: t('status') }), h('th', { text: t('next') }))),
      h('tbody', {}, ids.map(function (id) { var c = cardById(id); if (!c) return null; return h('tr', {}, h('td', { lang: 'en', text: c.lemma }), h('td', { class: s.grades[id] ? 'ok' : 'bad', text: t('g_' + s.grades[id]) }), h('td', {}, UI.statusPill(c)), h('td', { text: UI.fmtDate(c.due) })); }))),
    h('div', { class: 'btn-row' },
      errIds.length ? UI.btn(t('practiceErrors', { n: errIds.length }), { kind: 'primary', onclick: function () { P.start({ source: 'ids', ids: errIds, type: 'mixed', count: 0 }); } }) : null,
      UI.btn(t('newSession'), { onclick: function () { P.session = null; UI.go('#/practice'); } }),
      UI.btn(t('nav_home'), { onclick: function () { P.session = null; UI.go('#/home'); } }))));
}
})();
