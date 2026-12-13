/* ENGLISH AI PRO — backup, export/import, content packs. Imported data is treated strictly as data. */
(function () {
'use strict';
var EAP = window.EAP, S = EAP.S, U = EAP.U, DB = EAP.DB;
var D = EAP.Data = {};
var MAX_IMPORT = 30 * 1024 * 1024;

function str(v, max) { return U.clampStr(typeof v === 'string' || typeof v === 'number' ? v : '', max || 500); }
function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
function ymdOr(v, d) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : d; }
function err(code, detail) { var e = new Error(code); e.code = code; e.detail = detail; return e; }

/* ---- sanitizers: copy only known fields, never trust structure ---- */
function cleanContext(x) {
  if (!x || typeof x !== 'object') return null;
  var s = str(x.sentence, 2000); if (!s) return null;
  return { textId: str(x.textId, 100), title: str(x.title, 300), sentence: s, surface: str(x.surface, 200), ts: str(x.ts, 40) };
}
function cleanCard(x, i) {
  if (!x || typeof x !== 'object') throw err('badCard', i);
  var lemma = str(x.lemma, 200).trim();
  if (!lemma) throw err('badCard', i);
  var senseId = str(x.senseId, 200) || ('u:' + lemma.toLowerCase());
  var stage = Math.max(-1, Math.min(EAP.INTERVALS.length - 1, Math.round(num(x.stage, -1))));
  var status = ['new', 'learning', 'mastered'].indexOf(x.status) >= 0 ? x.status : 'new';
  var ctx = Array.isArray(x.contexts) ? x.contexts.map(cleanContext).filter(Boolean).slice(0, 50) : [];
  return {
    id: str(x.id, 60) || U.uid(), key: EAP.cardKey(lemma, senseId), lemma: lemma, senseId: senseId,
    phrase: lemma.indexOf(' ') > 0, pos: str(x.pos, 20), ipa: str(x.ipa, 80),
    uz: str(x.uz, 500), ru: str(x.ru, 500), en: str(x.en, 500), contexts: ctx,
    forms: Array.isArray(x.forms) ? x.forms.map(function (f) { return str(f, 100).toLowerCase(); }).filter(Boolean).slice(0, 30) : [],
    status: status, stage: stage, interval: stage >= 0 ? EAP.INTERVALS[stage] : 0,
    due: ymdOr(x.due, U.today()),
    successDays: Array.isArray(x.successDays) ? x.successDays.filter(function (d) { return ymdOr(d, null); }).slice(-60) : [],
    productiveOk: !!x.productiveOk, reps: Math.max(0, Math.round(num(x.reps, 0))), lapses: Math.max(0, Math.round(num(x.lapses, 0))),
    lastReview: ymdOr(x.lastReview, ''), created: str(x.created, 40) || new Date().toISOString(), updated: str(x.updated, 40) || new Date().toISOString()
  };
}
function cleanReview(x) {
  if (!x || typeof x !== 'object') return null;
  return {
    id: str(x.id, 60) || U.uid(), cardId: str(x.cardId, 60), type: str(x.type, 20), answer: str(x.answer, 300),
    grade: Math.max(0, Math.min(3, Math.round(num(x.grade, 0)))), correct: !!x.correct,
    date: ymdOr(x.date, U.today()), ts: str(x.ts, 40), ms: Math.max(0, Math.round(num(x.ms, 0)))
  };
}
function cleanSense(x, prefix) {
  if (!x || typeof x !== 'object') return null;
  var lemma = str(x.lemma, 200).trim();
  if (!lemma) return null;
  var id = str(x.id, 200);
  if (!id || !/^(u|p|b):/.test(id)) id = (prefix || 'u') + ':' + lemma.toLowerCase() + ':' + U.uid();
  return { id: id, lemma: lemma, pos: str(x.pos, 20), ipa: str(x.ipa, 80), uz: str(x.uz, 500), ru: str(x.ru, 500), en: str(x.en, 500), src: str(x.src, 40) || 'user', deleted: !!x.deleted };
}
function cleanText(x, pack) {
  if (!x || typeof x !== 'object') return null;
  var body = str(x.body, 500000), title = str(x.title, 300).trim();
  if (!body.trim() || !title) return null;
  var lvl = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].indexOf(x.level) >= 0 ? x.level : '';
  return {
    id: str(x.id, 100) || ('u-' + U.uid()), title: title, level: lvl, topic: str(x.topic, 40) || 'other',
    body: body, source: str(x.source, 300) || (pack ? pack : 'user'), license: str(x.license, 200), pack: pack || '',
    created: str(x.created, 40) || new Date().toISOString()
  };
}

/* ---- full backup ---- */
D.backupObject = function () {
  return {
    app: 'ENGLISH AI PRO', type: 'backup', schemaVersion: EAP.SCHEMA_VERSION, appVersion: EAP.APP_VERSION,
    exportedAt: new Date().toISOString(),
    data: { texts: S.userTexts, textState: S.textState, cards: S.cards, reviews: S.reviews, senses: S.senses, settings: S.settings }
  };
};
D.exportBackup = function () {
  U.download('english-ai-pro-backup-' + U.today() + '.json', JSON.stringify(D.backupObject(), null, 1), 'application/json');
};

function parseJSONSafe(text) {
  if (text.length > MAX_IMPORT) throw err('tooLarge');
  var o;
  try { o = JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); }
  catch (e) { throw err('badJson'); }
  if (!o || typeof o !== 'object') throw err('badJson');
  return o;
}

function mergeCardInto(map, c) {
  var ex = map.get(c.key);
  if (!ex) { map.set(c.key, c); return 'added'; }
  c.contexts.forEach(function (x) {
    if (!ex.contexts.some(function (y) { return y.sentence === x.sentence && y.textId === x.textId; })) ex.contexts.push(x);
  });
  c.forms.forEach(function (f) { if (ex.forms.indexOf(f) < 0) ex.forms.push(f); });
  if ((c.reps || 0) > (ex.reps || 0)) {
    ['status', 'stage', 'interval', 'due', 'successDays', 'productiveOk', 'reps', 'lapses', 'lastReview'].forEach(function (k) { ex[k] = c[k]; });
  }
  return 'merged';
}

// Validates everything first; only then writes in a single transaction. Any error => nothing changes.
D.prepareBackupImport = function (text) {
  var o = parseJSONSafe(text);
  if (o.app !== 'ENGLISH AI PRO' || o.type !== 'backup') throw err('notBackup');
  var ver = num(o.schemaVersion, 0);
  if (!ver || ver > EAP.SCHEMA_VERSION) throw err('badVersion', ver);
  var d = o.data;
  if (!d || typeof d !== 'object') throw err('notBackup');
  var cards = (Array.isArray(d.cards) ? d.cards : []).map(cleanCard);
  var reviews = (Array.isArray(d.reviews) ? d.reviews : []).map(cleanReview).filter(Boolean);
  var senses = (Array.isArray(d.senses) ? d.senses : []).map(function (x) { return cleanSense(x); }).filter(Boolean);
  var texts = (Array.isArray(d.texts) ? d.texts : []).map(function (x) { return cleanText(x); }).filter(Boolean);
  var map = new Map(); S.cards.forEach(function (c) { map.set(c.key, JSON.parse(JSON.stringify(c))); });
  var added = 0, merged = 0, idMap = {};
  cards.forEach(function (c) {
    var r = mergeCardInto(map, c);
    if (r === 'added') added++; else { merged++; idMap[c.id] = map.get(c.key).id; }
  });
  var revIds = new Set(S.reviews.map(function (r) { return r.id; }));
  var newRevs = reviews.filter(function (r) { if (revIds.has(r.id)) return false; if (idMap[r.cardId]) r.cardId = idMap[r.cardId]; return true; });
  var textState = {};
  if (d.textState && typeof d.textState === 'object') Object.keys(d.textState).slice(0, 5000).forEach(function (k) {
    var v = d.textState[k]; if (v && typeof v === 'object') textState[str(k, 100)] = { pos: Math.max(0, Math.min(1, num(v.pos, 0))), opened: str(v.opened, 40) };
  });
  return {
    summary: { cards: cards.length, added: added, merged: merged, reviews: newRevs.length, texts: texts.length, senses: senses.length },
    apply: function () {
      var finalCards = Array.from(map.values());
      var ops = [{ store: 'cards', op: 'clear' }];
      finalCards.forEach(function (c) { ops.push({ store: 'cards', op: 'put', value: c }); });
      newRevs.forEach(function (r) { ops.push({ store: 'reviews', op: 'put', value: r }); });
      senses.forEach(function (s) { ops.push({ store: 'senses', op: 'put', value: s }); });
      texts.forEach(function (t) { ops.push({ store: 'texts', op: 'put', value: t }); });
      var ts = Object.assign({}, S.textState, textState);
      ops.push({ store: 'kv', op: 'put', value: { k: 'textState', v: ts } });
      return DB.tx(ops).then(function () {
        S.cards = finalCards;
        S.reviews = S.reviews.concat(newRevs);
        var sMap = new Map(S.senses.map(function (s) { return [s.id, s]; })); senses.forEach(function (s) { sMap.set(s.id, s); });
        S.senses = Array.from(sMap.values());
        var tMap = new Map(S.userTexts.map(function (t) { return [t.id, t]; })); texts.forEach(function (t) { tMap.set(t.id, t); });
        S.userTexts = Array.from(tMap.values());
        S.textState = ts;
        EAP.rebuildDict();
      });
    }
  };
};

/* ---- vocabulary export / import (CSV, JSON) ---- */
var CSV_HEAD = ['lemma', 'pos', 'ipa', 'uz', 'ru', 'en', 'sentence', 'text_title', 'status', 'stage', 'due', 'created'];
D.exportCardsCSV = function (cards) {
  var rows = [CSV_HEAD];
  (cards || S.cards).forEach(function (c) {
    var ctx = c.contexts[0] || {};
    rows.push([c.lemma, c.pos, c.ipa, c.uz, c.ru, c.en, ctx.sentence || '', ctx.title || '', c.status, c.stage, c.due, c.created]);
  });
  U.download('english-ai-pro-words-' + U.today() + '.csv', U.toCSV(rows), 'text/csv;charset=utf-8');
};
D.exportCardsJSON = function (cards) {
  var o = { app: 'ENGLISH AI PRO', type: 'words', schemaVersion: EAP.SCHEMA_VERSION, exportedAt: new Date().toISOString(), cards: cards || S.cards };
  U.download('english-ai-pro-words-' + U.today() + '.json', JSON.stringify(o, null, 1), 'application/json');
};

function senseForImport(lemma, row, newSenses) {
  var key = lemma.toLowerCase();
  var list = EAP.sensesFor(key);
  for (var i = 0; i < list.length; i++) {
    if ((row.uz && list[i].uz === row.uz) || (row.ru && list[i].ru === row.ru) || (!row.uz && !row.ru)) return list[i];
  }
  var s = cleanSense({ lemma: lemma, pos: row.pos, ipa: row.ipa, uz: row.uz, ru: row.ru, en: row.en, src: 'import' }, 'u');
  newSenses.push(s);
  return s;
}

D.prepareWordsImport = function (text, filename) {
  if (text.length > MAX_IMPORT) throw err('tooLarge');
  var incoming = [], newSenses = [];
  var isJson = /\.json$/i.test(filename || '') || /^\s*[\[{]/.test(text);
  if (isJson) {
    var o = parseJSONSafe(text);
    var arr = Array.isArray(o) ? o : (o.type === 'backup' && o.data ? o.data.cards : o.cards);
    if (!Array.isArray(arr)) throw err('badFormat');
    incoming = arr.map(cleanCard);
  } else {
    var rows = U.parseCSV(text);
    if (!rows.length) throw err('badFormat');
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var hasHead = head.indexOf('lemma') >= 0 || head.indexOf('word') >= 0;
    var idx = function (n, d) { var i = head.indexOf(n); return hasHead ? i : d; };
    var iL = hasHead ? Math.max(head.indexOf('lemma'), head.indexOf('word')) : 0;
    var cols = { pos: idx('pos', -1), ipa: idx('ipa', -1), uz: idx('uz', 1), ru: idx('ru', 2), en: idx('en', 3), sentence: idx('sentence', -1), title: idx('text_title', -1) };
    rows.slice(hasHead ? 1 : 0).forEach(function (r, n) {
      var g = function (i) { return i >= 0 && r[i] !== undefined ? r[i].trim().replace(/^'(?=[=+\-@])/, '') : ''; };
      var lemma = g(iL);
      if (!lemma) throw err('badRow', n + (hasHead ? 2 : 1));
      var row = { pos: g(cols.pos), ipa: g(cols.ipa), uz: g(cols.uz), ru: g(cols.ru), en: g(cols.en) };
      var s = senseForImport(lemma, row, newSenses);
      var c = EAP.newCard(s, g(cols.sentence) ? { textId: '', title: g(cols.title), sentence: g(cols.sentence), surface: '', ts: new Date().toISOString() } : null);
      ['uz', 'ru', 'en', 'pos', 'ipa'].forEach(function (k) { if (row[k]) c[k] = row[k]; });
      incoming.push(cleanCard(c, n));
    });
  }
  var map = new Map(); S.cards.forEach(function (c) { map.set(c.key, JSON.parse(JSON.stringify(c))); });
  var added = 0, merged = 0;
  incoming.forEach(function (c) { if (mergeCardInto(map, c) === 'added') added++; else merged++; });
  return {
    summary: { cards: incoming.length, added: added, merged: merged },
    apply: function () {
      var finalCards = Array.from(map.values());
      var ops = [];
      finalCards.forEach(function (c) { ops.push({ store: 'cards', op: 'put', value: c }); });
      newSenses.forEach(function (s) { ops.push({ store: 'senses', op: 'put', value: s }); });
      return DB.tx(ops).then(function () {
        S.cards = finalCards; S.senses = S.senses.concat(newSenses); EAP.rebuildDict();
      });
    }
  };
};

/* ---- content packs (offline updates of texts and dictionary) ---- */
D.prepareContentPack = function (text) {
  var o = parseJSONSafe(text);
  if (o.type !== 'content-pack') throw err('notPack');
  var ver = num(o.schemaVersion, 0);
  if (!ver || ver > EAP.SCHEMA_VERSION) throw err('badVersion', ver);
  var name = str(o.name, 100) || 'pack';
  var texts = (Array.isArray(o.texts) ? o.texts : []).map(function (t) { var c = cleanText(t, name); if (c && !t.id) c.id = 'p-' + U.uid(); return c; }).filter(Boolean);
  var words = (Array.isArray(o.words) ? o.words : []).map(function (w) {
    var s = cleanSense(w, 'p');
    if (s && !/^p:/.test(s.id)) s.id = 'p:' + s.lemma.toLowerCase() + ':' + U.uid();
    if (s) s.src = 'pack:' + name;
    return s;
  }).filter(Boolean).filter(function (s) {
    // skip meanings already present (same word and same translation)
    return !EAP.sensesFor(s.lemma).some(function (e) {
      return (s.uz && U.normAnswer(e.uz) === U.normAnswer(s.uz)) || (s.ru && U.normAnswer(e.ru) === U.normAnswer(s.ru));
    });
  });
  if (!texts.length && !words.length) throw err('emptyPack');
  return {
    summary: { name: name, texts: texts.length, words: words.length },
    apply: function () {
      var ops = [];
      texts.forEach(function (t) { ops.push({ store: 'texts', op: 'put', value: t }); });
      words.forEach(function (s) { ops.push({ store: 'senses', op: 'put', value: s }); });
      return DB.tx(ops).then(function () {
        var tMap = new Map(S.userTexts.map(function (t) { return [t.id, t]; })); texts.forEach(function (t) { tMap.set(t.id, t); });
        S.userTexts = Array.from(tMap.values());
        var sMap = new Map(S.senses.map(function (s) { return [s.id, s]; })); words.forEach(function (s) { sMap.set(s.id, s); });
        S.senses = Array.from(sMap.values());
        EAP.rebuildDict();
      });
    }
  };
};

D.cleanText = cleanText;
D.cleanSense = cleanSense;

D.clearAll = function () {
  var ops = ['texts', 'cards', 'reviews', 'senses', 'kv'].map(function (s) { return { store: s, op: 'clear' }; });
  return DB.tx(ops).then(function () {
    S.userTexts = []; S.cards = []; S.reviews = []; S.senses = []; S.textState = {};
    var lang = S.settings.lang;
    S.settings = EAP.defaultSettings(); S.settings.lang = lang;
    EAP.rebuildDict();
    return EAP.saveSettings();
  });
};
})();
