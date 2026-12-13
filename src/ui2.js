/* ENGLISH AI PRO — dictionary, statistics, settings screens */
(function () {
'use strict';
var EAP = window.EAP, S = EAP.S, U = EAP.U, UI = EAP.UI, h = UI.h, t = EAP.t, icon = UI.icon;

/* ================= MY DICTIONARY ================= */
var dictState = { tab: 'all', q: '', sort: 'created', topic: '', mode: 'mine', selected: new Set() };
UI.screens.dict = function (main, params) {
  UI.setTop(t('nav_dict'));
  if (params[0] && ['all', 'new', 'learning', 'mastered', 'due'].indexOf(params[0]) >= 0) { dictState.tab = params[0]; dictState.mode = 'mine'; }
  var body = h('div', {});
  var modeBar = h('div', { class: 'seg', role: 'tablist' },
    [['mine', t('myCards')], ['lookup', t('dictLookup')]].map(function (m) {
      return h('button', { type: 'button', role: 'tab', 'aria-selected': String(dictState.mode === m[0]), class: dictState.mode === m[0] ? 'on' : '', text: m[1], onclick: function () { dictState.mode = m[0]; UI.route(); } });
    }));
  main.appendChild(modeBar);
  main.appendChild(body);
  if (dictState.mode === 'lookup') return lookup(body);

  var counts = { all: S.cards.length, new: 0, learning: 0, mastered: 0, due: 0 };
  S.cards.forEach(function (c) { counts[c.status]++; if (EAP.isDue(c)) counts.due++; });
  var tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': t('filter') },
    ['all', 'new', 'learning', 'mastered', 'due'].map(function (k) {
      return h('button', { type: 'button', role: 'tab', 'aria-selected': String(dictState.tab === k), class: 'tab' + (dictState.tab === k ? ' on' : '') + ' t-' + k,
        onclick: function () { dictState.tab = k; dictState.selected.clear(); UI.route(); } }, h('span', { text: k === 'all' ? t('all') : (k === 'due' ? t('st_due') : UI.statusLabel(k)) }), h('b', { text: String(counts[k]) }));
    }));
  var topics = Array.from(new Set(S.cards.map(function (c) { var tx = c.contexts[0] && EAP.getText(c.contexts[0].textId); return tx ? tx.topic : ''; }).filter(Boolean)));
  var list = h('div', { class: 'card-list', role: 'list' });
  var selInfo = h('span', { class: 'muted small' });
  var bulk = h('div', { class: 'bulk' });
  var visible = [];
  var draw = function () {
    list.textContent = '';
    var q = dictState.q.toLowerCase();
    visible = S.cards.filter(function (c) {
      if (dictState.tab === 'due' && !EAP.isDue(c)) return false;
      if (['new', 'learning', 'mastered'].indexOf(dictState.tab) >= 0 && c.status !== dictState.tab) return false;
      if (dictState.topic) { var tx = c.contexts[0] && EAP.getText(c.contexts[0].textId); if (!tx || tx.topic !== dictState.topic) return false; }
      return !q || c.lemma.toLowerCase().indexOf(q) >= 0 || (c.uz || '').toLowerCase().indexOf(q) >= 0 || (c.ru || '').toLowerCase().indexOf(q) >= 0;
    });
    var srt = {
      created: function (a, b) { return b.created < a.created ? -1 : 1; },
      alpha: function (a, b) { return a.lemma.localeCompare(b.lemma); },
      due: function (a, b) { return a.due < b.due ? -1 : (a.due > b.due ? 1 : 0); },
      hard: function (a, b) { return (b.lapses || 0) - (a.lapses || 0) || a.stage - b.stage; }
    }[dictState.sort];
    visible.sort(srt);
    if (!visible.length) list.appendChild(h('p', { class: 'empty', text: S.cards.length ? t('noMatches') : t('dictEmpty') }));
    visible.slice(0, 1000).forEach(function (c) {
      var cb = h('input', { type: 'checkbox', 'aria-label': t('select') + ' ' + c.lemma, checked: dictState.selected.has(c.id), onchange: function (e) { if (e.target.checked) dictState.selected.add(c.id); else dictState.selected.delete(c.id); updBulk(); } });
      var ctx = c.contexts[0];
      list.appendChild(h('div', { class: 'card-row', role: 'listitem' },
        cb,
        h('button', { type: 'button', class: 'card-main', onclick: function () { cardEditor(c, draw); }, 'aria-label': t('edit') + ': ' + c.lemma },
          h('span', { class: 'cr-word' }, h('b', { lang: 'en', text: c.lemma }), c.pos ? h('span', { class: 'pos', text: UI.posLabel(c.pos) }) : null, c.ipa ? h('span', { class: 'ipa', text: '/' + c.ipa + '/' }) : null),
          h('span', { class: 'cr-tr', text: EAP.translationOf(c) }),
          ctx ? h('span', { class: 'cr-ctx', lang: 'en', text: '“' + ctx.sentence + '”' + (ctx.title ? ' — ' + ctx.title : '') }) : null),
        h('span', { class: 'cr-side' }, UI.statusPill(c), h('small', { class: 'muted', text: t('next') + ': ' + UI.fmtDate(c.due) }))));
    });
    updBulk();
  };
  var updBulk = function () {
    var n = dictState.selected.size;
    selInfo.textContent = n ? t('nSelected', { n: n }) : '';
    bulk.querySelectorAll('[data-needsel]').forEach(function (b) { b.disabled = !n; });
  };
  var search = h('input', { type: 'search', placeholder: t('searchWords'), 'aria-label': t('searchWords'), value: dictState.q, oninput: U.debounce(function (e) { dictState.q = e.target.value; draw(); }, 120) });
  var sortSel = h('select', { 'aria-label': t('sort'), onchange: function (e) { dictState.sort = e.target.value; draw(); } },
    [['created', t('sortNew')], ['alpha', t('sortAlpha')], ['due', t('sortDue')], ['hard', t('sortHard')]].map(function (o) { return h('option', { value: o[0], text: o[1], selected: dictState.sort === o[0] }); }));
  var topicSel = h('select', { 'aria-label': t('topic'), onchange: function (e) { dictState.topic = e.target.value; draw(); } },
    h('option', { value: '', text: t('allTopics') }), topics.map(function (tp) { return h('option', { value: tp, text: UI.topicLabel(tp), selected: dictState.topic === tp }); }));
  var b1 = UI.btn(t('selectAll'), { small: true, onclick: function () {
    var all = visible.every(function (c) { return dictState.selected.has(c.id); });
    visible.forEach(function (c) { if (all) dictState.selected.delete(c.id); else dictState.selected.add(c.id); });
    draw();
  } });
  var b2 = UI.btn(t('practiceSelected'), { small: true, kind: 'primary', icon: 'play', onclick: function () { EAP.Practice.setup({ source: 'ids', ids: Array.from(dictState.selected) }); } });
  var b3 = UI.btn(t('deleteSelected'), { small: true, kind: 'danger-ghost', icon: 'trash', onclick: function () {
    var ids = Array.from(dictState.selected);
    UI.confirm(t('delete'), t('deleteCardsQ', { n: ids.length }), t('delete'), true).then(function (ok) {
      if (!ok) return;
      EAP.deleteCards(ids).then(function () { dictState.selected.clear(); UI.toast(t('deleted')); UI.route(); });
    });
  } });
  b2.setAttribute('data-needsel', '1'); b3.setAttribute('data-needsel', '1');
  bulk.appendChild(b1); bulk.appendChild(b2); bulk.appendChild(b3); bulk.appendChild(selInfo);
  body.appendChild(tabs);
  body.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'search-box' }, icon('search'), search), sortSel, topicSel,
    h('div', { class: 'io' },
      UI.btn('CSV', { small: true, icon: 'download', aria: t('exportCsv'), title: t('exportCsv'), onclick: function () { EAP.Data.exportCardsCSV(dictState.selected.size ? S.cards.filter(function (c) { return dictState.selected.has(c.id); }) : null); } }),
      UI.btn('JSON', { small: true, icon: 'download', aria: t('exportJson'), title: t('exportJson'), onclick: function () { EAP.Data.exportCardsJSON(dictState.selected.size ? S.cards.filter(function (c) { return dictState.selected.has(c.id); }) : null); } }),
      UI.btn(t('import'), { small: true, icon: 'upload', title: t('importWordsHint'), onclick: function () { importWords(); } }))));
  body.appendChild(bulk);
  body.appendChild(list);
  draw();
};

function importWords() {
  UI.pickFile('.csv,.json,text/csv,application/json', function (txt, name) {
    var prep;
    try { prep = EAP.Data.prepareWordsImport(txt, name); } catch (e) { UI.toast(t('importFailed') + ': ' + UI.errText(e), 'bad'); return; }
    var s = prep.summary;
    UI.confirm(t('import'), t('importWordsQ', { n: s.cards, a: s.added, m: s.merged }), t('import')).then(function (ok) {
      if (!ok) return;
      prep.apply().then(function () { UI.toast(t('importDone'), 'good'); UI.route(); }, function (e) { UI.toast(t('importFailed') + ': ' + UI.errText(e), 'bad'); });
    });
  });
}

function lookup(body) {
  var res = h('div', { class: 'card-list' });
  var info = h('p', { class: 'muted small' });
  var run = function () {
    var t0 = performance.now();
    var r = EAP.searchDict(inp.value, 60);
    var ms = performance.now() - t0;
    res.textContent = '';
    info.textContent = inp.value.trim() ? t('lookupInfo', { n: r.length, ms: ms.toFixed(1) }) : t('lookupHint', { n: EAP.S.senseById.size });
    r.forEach(function (s) {
      var c = EAP.findCard(s.lemma, s.id);
      res.appendChild(h('div', { class: 'card-row' },
        h('div', { class: 'card-main static' },
          h('span', { class: 'cr-word' }, h('b', { lang: 'en', text: s.lemma }), s.pos ? h('span', { class: 'pos', text: UI.posLabel(s.pos) }) : null, s.ipa ? h('span', { class: 'ipa', text: '/' + s.ipa + '/' }) : null,
            UI.iconBtn('speaker', t('listen'), function () { EAP.TTS.speak(s.lemma); })),
          h('span', { class: 'cr-tr', text: [s.uz, s.ru].filter(Boolean).join(' · ') }),
          h('span', { class: 'cr-ctx', lang: 'en', text: s.en })),
        h('span', { class: 'cr-side' }, c ? UI.statusPill(c) : UI.btn(t('addToDict'), { small: true, icon: 'plus', onclick: function () {
          EAP.addOrMergeCard(s, null).then(function () { UI.toast(t('addedToDict', { w: s.lemma }), 'good'); run(); });
        } }))));
    });
  };
  var inp = h('input', { type: 'search', placeholder: t('lookupPh'), 'aria-label': t('lookupPh'), oninput: U.debounce(run, 80) });
  body.appendChild(h('div', { class: 'toolbar' }, h('div', { class: 'search-box wide' }, icon('search'), inp),
    UI.btn(t('manualTranslation'), { small: true, icon: 'plus', onclick: function () {
      var close = UI.modal(t('manualTranslation'), UI.senseForm(null, inp.value.trim(), function (s) {
        EAP.addOrMergeCard(s, null).then(function () { UI.toast(t('addedToDict', { w: s.lemma }), 'good'); close(); run(); });
      }), []);
    } })));
  body.appendChild(info);
  body.appendChild(res);
  run();
  setTimeout(function () { inp.focus(); }, 50);
}

function cardEditor(c, after) {
  var uz = h('input', { type: 'text', value: c.uz, maxlength: '500' });
  var ru = h('input', { type: 'text', value: c.ru, maxlength: '500' });
  var en = h('input', { type: 'text', value: c.en, maxlength: '500' });
  var ipa = h('input', { type: 'text', value: c.ipa, maxlength: '80' });
  var ctxList = h('div', { class: 'ctx-list' });
  var ctxs = c.contexts.slice();
  var drawCtx = function () {
    ctxList.textContent = '';
    if (!ctxs.length) ctxList.appendChild(h('p', { class: 'muted small', text: t('noContext') }));
    ctxs.forEach(function (x, i) {
      ctxList.appendChild(h('div', { class: 'ctx-item' }, h('span', { lang: 'en', text: '“' + x.sentence + '”' }), h('small', { class: 'muted', text: x.title || '' }),
        UI.iconBtn('trash', t('delete'), function () { ctxs.splice(i, 1); drawCtx(); })));
    });
  };
  drawCtx();
  var hist = S.reviews.filter(function (r) { return r.cardId === c.id; }).slice(-8).reverse();
  var body = h('div', { class: 'form' },
    h('div', { class: 'ce-head' }, h('b', { class: 'big-word', lang: 'en', text: c.lemma }), UI.iconBtn('speaker', t('listen'), function () { EAP.TTS.speak(c.lemma); }), UI.statusPill(c)),
    h('div', { class: 'kv' },
      h('span', { text: t('added') }), h('b', { text: c.created.slice(0, 10) }),
      h('span', { text: t('next') }), h('b', { text: c.due + ' (' + UI.fmtDate(c.due) + ')' }),
      h('span', { text: t('interval') }), h('b', { text: c.stage < 0 ? '—' : t('nDays', { n: c.interval }) }),
      h('span', { text: t('repsLapses') }), h('b', { text: c.reps + ' / ' + c.lapses }),
      h('span', { text: t('successDays') }), h('b', { text: c.successDays.length + ' / 3' + (c.productiveOk ? ' ✓' : '') })),
    h('label', {}, h('span', { text: t('trUz') }), uz),
    h('label', {}, h('span', { text: t('trRu') }), ru),
    h('label', {}, h('span', { text: t('defEn') }), en),
    h('label', {}, h('span', { text: t('ipaLabel') }), ipa),
    h('div', {}, h('span', { class: 'lbl', text: t('contexts') }), ctxList),
    hist.length ? h('div', {}, h('span', { class: 'lbl', text: t('history') }), h('ul', { class: 'hist' }, hist.map(function (r) {
      return h('li', {}, h('span', { text: r.date }), h('span', { text: t('ex_' + r.type) }), h('span', { class: r.correct ? 'ok' : 'bad', text: t('g_' + r.grade) }));
    }))) : null);
  UI.modal(t('editCard'), body, [
    { label: t('delete'), kind: 'danger-ghost', onclick: function () {
      UI.confirm(t('delete'), t('deleteCardsQ', { n: 1 }), t('delete'), true).then(function (ok) { if (ok) EAP.deleteCards([c.id]).then(function () { UI.toast(t('deleted')); after(); }); });
    } },
    { label: t('resetProgress'), onclick: function () {
      c.status = 'new'; c.stage = -1; c.interval = 0; c.due = U.today(); c.successDays = []; c.productiveOk = false;
      EAP.saveCard(c).then(function () { UI.toast(t('saved')); after(); });
    } },
    { label: t('save'), kind: 'primary', onclick: function () {
      if (!uz.value.trim() && !ru.value.trim()) { UI.toast(t('needTranslation'), 'bad'); return false; }
      c.uz = uz.value.trim(); c.ru = ru.value.trim(); c.en = en.value.trim(); c.ipa = ipa.value.trim(); c.contexts = ctxs;
      EAP.saveCard(c).then(function () { UI.toast(t('saved')); after(); });
    } }
  ], { wide: true });
}

/* ================= STATISTICS ================= */
UI.screens.stats = function (main) {
  UI.setTop(t('nav_stats'));
  var today = U.today();
  var days = []; for (var i = 6; i >= 0; i--) days.push(U.addDays(today, -i));
  var byDay = {}, okDay = {};
  S.reviews.forEach(function (r) { byDay[r.date] = (byDay[r.date] || 0) + 1; if (r.correct) okDay[r.date] = (okDay[r.date] || 0) + 1; });
  var max = Math.max(1, Math.max.apply(null, days.map(function (d) { return byDay[d] || 0; })));
  var week = function (off) { var s = 0; for (var i = 0; i < 7; i++) s += byDay[U.addDays(today, -i - off)] || 0; return s; };
  var total = S.reviews.length, correct = S.reviews.filter(function (r) { return r.correct; }).length;
  var counts = { new: 0, learning: 0, mastered: 0 }; S.cards.forEach(function (c) { counts[c.status]++; });
  var streak = 0; for (var k = 0; k < 3650; k++) { if (byDay[U.addDays(today, -k)]) streak++; else if (k > 0) break; else continue; }
  var addedWeek = S.cards.filter(function (c) { return U.diffDays(c.created.slice(0, 10), today) < 7; }).length;
  var WD = { uz: ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }[S.settings.lang] || [];
  var dayName = function (d) { var p = d.split('-').map(Number); return WD[new Date(p[0], p[1] - 1, p[2]).getDay()] || d.slice(5); };

  main.appendChild(h('div', { class: 'kpis' },
    kpi(t('reviewsToday'), byDay[today] || 0), kpi(t('thisWeek'), week(0), t('lastWeek') + ': ' + week(7)),
    kpi(t('accuracy'), total ? Math.round(correct / total * 100) + '%' : '—', t('nAnswers', { n: total })),
    kpi(t('streak'), t('nDays', { n: streak })), kpi(t('mastered'), counts.mastered, t('of') + ' ' + S.cards.length),
    kpi(t('addedWeek'), addedWeek)));

  main.appendChild(h('section', { class: 'card' },
    h('h3', { text: t('activity7') }),
    h('div', { class: 'bars', role: 'img', 'aria-label': days.map(function (d) { return d + ': ' + (byDay[d] || 0); }).join(', ') },
      days.map(function (d) {
        var v = byDay[d] || 0, ok = okDay[d] || 0;
        return h('div', { class: 'bar-col' },
          h('span', { class: 'bar-val', text: v ? String(v) : '' }),
          h('div', { class: 'bar-track' }, h('div', { class: 'bar-fill', style: 'height:' + (v / max * 100) + '%' }, h('div', { class: 'bar-ok', style: 'height:' + (v ? ok / v * 100 : 0) + '%' }))),
          h('span', { class: 'bar-lbl' + (d === today ? ' today' : ''), text: dayName(d) }));
      })),
    h('div', { class: 'legend' }, h('span', { class: 'lg2 lg2-ok', text: t('correct') }), h('span', { class: 'lg2 lg2-all', text: t('allAnswers') }))));

  var dist = h('section', { class: 'card' }, h('h3', { text: t('wordStatus') }));
  var tot = Math.max(1, S.cards.length);
  dist.appendChild(h('div', { class: 'stack', role: 'img', 'aria-label': ['new', 'learning', 'mastered'].map(function (s) { return UI.statusLabel(s) + ' ' + counts[s]; }).join(', ') },
    ['new', 'learning', 'mastered'].map(function (s) { return h('i', { class: 's-' + s, style: 'width:' + (counts[s] / tot * 100) + '%' }); })));
  dist.appendChild(h('div', { class: 'legend' }, ['new', 'learning', 'mastered'].map(function (s) { return h('span', { class: 'lg s-' + s, text: UI.statusLabel(s) + ': ' + counts[s] }); })));
  main.appendChild(dist);

  // error grouping (offline rule-based analysis)
  var byType = {};
  S.reviews.forEach(function (r) { var o = byType[r.type] = byType[r.type] || { n: 0, bad: 0 }; o.n++; if (!r.correct) o.bad++; });
  var hard = S.cards.filter(function (c) { return c.lapses > 0; }).sort(function (a, b) { return b.lapses - a.lapses; }).slice(0, 10);
  main.appendChild(h('div', { class: 'grid2' },
    h('section', { class: 'card' }, h('h3', { text: t('errorsByType') }),
      Object.keys(byType).length ? h('table', { class: 'tbl' }, h('thead', {}, h('tr', {}, h('th', { text: t('exercise') }), h('th', { text: t('answers') }), h('th', { text: t('errors') }), h('th', { text: t('accuracy') }))),
        h('tbody', {}, Object.keys(byType).map(function (k) { var o = byType[k]; return h('tr', {}, h('td', { text: t('ex_' + k) }), h('td', { text: String(o.n) }), h('td', { text: String(o.bad) }), h('td', { text: Math.round((o.n - o.bad) / o.n * 100) + '%' })); })))
        : h('p', { class: 'muted', text: t('noData') })),
    h('section', { class: 'card' }, h('h3', { text: t('hardestWords') }),
      hard.length ? h('div', {}, h('ol', { class: 'hard-list' }, hard.map(function (c) { return h('li', {}, h('b', { lang: 'en', text: c.lemma }), ' — ' + EAP.primaryTr(c) + ' ', h('span', { class: 'muted small', text: '(' + t('nErrors', { n: c.lapses }) + ')' })); })),
        UI.btn(t('practiceThese'), { onclick: function () { EAP.Practice.start({ source: 'ids', ids: hard.map(function (c) { return c.id; }), type: 'mixed' }); } }))
        : h('p', { class: 'muted', text: t('noData') }))));
};
function kpi(label, val, sub) { return h('div', { class: 'kpi' }, h('span', { text: label }), h('b', { text: String(val) }), sub ? h('small', { text: sub }) : null); }

/* ================= SETTINGS ================= */
UI.screens.settings = function (main) {
  UI.setTop(t('nav_settings'));
  var st = S.settings;
  var save = function (rerender) { EAP.saveSettings().then(function () { if (rerender) { UI.layout(); UI.route(); } UI.toast(t('saved')); }); };
  var seg = function (name, cur, opts, onpick) {
    return h('div', { class: 'seg', role: 'radiogroup', 'aria-label': name }, opts.map(function (o) {
      return h('button', { type: 'button', role: 'radio', 'aria-checked': String(cur === o[0]), class: cur === o[0] ? 'on' : '', text: o[1], onclick: function () { onpick(o[0]); } });
    }));
  };
  var row = function (label, ctrl, hint) { return h('div', { class: 'set-row' }, h('div', {}, h('b', { text: label }), hint ? h('small', { class: 'muted', text: hint }) : null), ctrl); };
  var voiceInfo = EAP.TTS.available() ? t('voiceOk', { v: EAP.TTS.voice.name }) : t('voiceNone');

  main.appendChild(h('section', { class: 'card' }, h('h3', { text: t('setGeneral') }),
    row(t('uiLang'), seg(t('uiLang'), st.lang, [['uz', "O'zbekcha"], ['ru', 'Русский'], ['en', 'English']], function (v) { st.lang = v; save(true); })),
    row(t('trLang'), seg(t('trLang'), st.trLang, [['uz', t('lang_uz')], ['ru', t('lang_ru')], ['both', t('lang_both')]], function (v) { st.trLang = v; save(true); }), t('trLangHint')),
    row(t('theme'), seg(t('theme'), st.theme, [['light', t('th_light')], ['dark', t('th_dark')], ['auto', t('th_auto')]], function (v) { st.theme = v; UI.applyTheme(); save(true); })),
    row(t('fontSize'), h('div', { class: 'inline' }, UI.iconBtn('fontdown', t('fontSmaller'), function () { st.fontSize = Math.max(14, st.fontSize - 1); save(true); }), h('b', { text: st.fontSize + ' px' }), UI.iconBtn('fontup', t('fontBigger'), function () { st.fontSize = Math.min(30, st.fontSize + 1); save(true); }))),
    row(t('dailyGoal'), h('input', { type: 'number', min: '1', max: '500', value: String(st.dailyGoal), 'aria-label': t('dailyGoal'), class: 'num', onchange: function (e) { st.dailyGoal = Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 20)); save(); } }), t('dailyGoalHint'))));

  var remT = h('input', { type: 'time', value: st.reminderTime, 'aria-label': t('reminderTime'), onchange: function (e) { st.reminderTime = e.target.value || '19:00'; save(); } });
  main.appendChild(h('section', { class: 'card' }, h('h3', { text: t('reminders') }),
    row(t('remindersOn'), h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: st.remindersOn, 'aria-label': t('remindersOn'), onchange: function (e) {
      st.remindersOn = e.target.checked;
      if (st.remindersOn && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (er) { } }
      save();
    } }), h('span', {})), t('remindersHint')),
    row(t('reminderTime'), remT)));

  main.appendChild(h('section', { class: 'card' }, h('h3', { text: t('voice') }),
    h('p', { class: 'muted', text: voiceInfo }),
    row(t('onlineVoices'), h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: st.onlineVoices, 'aria-label': t('onlineVoices'), onchange: function (e) { st.onlineVoices = e.target.checked; if (EAP.TTS.refresh) EAP.TTS.refresh(); save(true); } }), h('span', {})), t('onlineVoicesHint'))));

  main.appendChild(h('section', { class: 'card' }, h('h3', { text: t('backup') }),
    h('p', { class: 'muted', text: t('backupHint') }),
    h('div', { class: 'btn-row' },
      UI.btn(t('exportBackup'), { kind: 'primary', icon: 'download', onclick: function () { EAP.Data.exportBackup(); S.settings.lastBackup = U.today(); EAP.saveSettings(); } }),
      UI.btn(t('importBackup'), { icon: 'upload', onclick: function () {
        UI.pickFile('.json,application/json', function (txt) {
          var prep;
          try { prep = EAP.Data.prepareBackupImport(txt); } catch (e) { UI.toast(t('importFailed') + ': ' + UI.errText(e), 'bad'); return; }
          var s = prep.summary;
          UI.confirm(t('importBackup'), t('importBackupQ', { c: s.cards, a: s.added, m: s.merged, r: s.reviews, t: s.texts }), t('import')).then(function (ok) {
            if (!ok) return;
            prep.apply().then(function () { UI.toast(t('importDone'), 'good'); UI.route(); }, function (e) { UI.toast(t('importFailed') + ': ' + UI.errText(e), 'bad'); });
          });
        });
      } })),
    h('hr', {}),
    h('p', { class: 'muted', text: t('packHint') }),
    UI.btn(t('importPack'), { icon: 'upload', onclick: function () {
      UI.pickFile('.json,application/json', function (txt) {
        var prep;
        try { prep = EAP.Data.prepareContentPack(txt); } catch (e) { UI.toast(t('importFailed') + ': ' + UI.errText(e), 'bad'); return; }
        var s = prep.summary;
        UI.confirm(t('importPack'), t('importPackQ', { n: s.name, t: s.texts, w: s.words }), t('import')).then(function (ok) {
          if (ok) prep.apply().then(function () { UI.toast(t('importDone'), 'good'); UI.route(); }, function (e) { UI.toast(UI.errText(e), 'bad'); });
        });
      });
    } })));

  main.appendChild(h('section', { class: 'card' }, h('h3', { text: t('aiTitle') }),
    h('ul', { class: 'ai-list' },
      h('li', { class: 'ok' }, icon('check'), h('span', { text: t('aiOffline') })),
      h('li', { class: 'na' }, icon('close'), h('span', { text: t('aiGenerative') })))));

  main.appendChild(h('section', { class: 'card danger-zone' }, h('h3', { text: t('dangerZone') }),
    h('p', { class: 'muted', text: t('clearHint') }),
    UI.btn(t('clearData'), { kind: 'danger', icon: 'trash', onclick: function () {
      UI.confirm(t('clearData'), t('clearQ'), t('clearData'), true).then(function (ok) {
        if (!ok) return;
        EAP.Data.clearAll().then(function () { UI.toast(t('cleared')); UI.layout(); UI.go('#/home'); });
      });
    } })));

  main.appendChild(h('section', { class: 'card about' }, h('h3', { text: t('about') }),
    h('p', {}, h('b', { text: 'ENGLISH AI PRO ' + EAP.APP_VERSION }), ' · ' + t('schema') + ' ' + EAP.SCHEMA_VERSION),
    h('p', { class: 'muted', text: t('aboutPrivacy') }),
    h('p', { class: 'muted', text: t('aboutContent', { w: EAP.builtinSenseCount(), t: S.texts.length }) }),
    h('p', { class: 'muted', text: t('storageMode') + ': ' + (EAP.DB.memory ? t('storageMemory') : 'IndexedDB') })));
};
})();
