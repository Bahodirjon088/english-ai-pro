/* ENGLISH AI PRO — core: utilities, storage, dictionary, spaced repetition */
(function () {
'use strict';
var EAP = window.EAP = window.EAP || {};
var L = window.EAPLemma;

EAP.SCHEMA_VERSION = 1;
EAP.APP_VERSION = '1.0.0';
EAP.INTERVALS = [1, 3, 7, 14, 30, 60];

/* ---------------- utilities ---------------- */
var U = EAP.U = {};
U.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 9); };
U.dayOffset = 0; // used only by automated tests to simulate other days
U.now = function () { return new Date(Date.now() + U.dayOffset * 86400000); };
U.ymd = function (d) {
  d = d || U.now();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
U.today = function () { return U.ymd(U.now()); };
U.addDays = function (ymd, n) {
  var p = ymd.split('-').map(Number);
  return U.ymd(new Date(p[0], p[1] - 1, p[2] + n));
};
U.diffDays = function (a, b) { // b - a in days
  var pa = a.split('-').map(Number), pb = b.split('-').map(Number);
  return Math.round((new Date(pb[0], pb[1] - 1, pb[2]) - new Date(pa[0], pa[1] - 1, pa[2])) / 86400000);
};
U.shuffle = function (a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
U.clampStr = function (v, max) {
  if (v === null || v === undefined) return '';
  v = String(v);
  return v.length > max ? v.slice(0, max) : v;
};
U.normAnswer = function (s) {
  return String(s || '').replace(/[\u2019\u2018\u02BB\u02BC`]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
};
U.debounce = function (fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; };
U.download = function (name, text, mime) {
  if (window.EAPAndroid && window.EAPAndroid.saveFile) { // native Android app: system "Save as" dialog
    window.EAPAndroid.saveFile(name, String(mime || 'application/octet-stream').split(';')[0], String(text));
    return;
  }
  var blob = new Blob([text], { type: mime || 'application/octet-stream' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
};
// Character diff (LCS) for showing wrong letters in written answers.
U.diff = function (given, target) {
  var a = given, b = target, n = a.length, m = b.length, i, j;
  var dp = []; for (i = 0; i <= n; i++) { dp.push(new Array(m + 1).fill(0)); }
  for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--)
    dp[i][j] = a[i].toLowerCase() === b[j].toLowerCase() ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  var out = []; i = 0; j = 0;
  while (i < n && j < m) {
    if (a[i].toLowerCase() === b[j].toLowerCase()) { out.push({ c: b[j], t: 'ok' }); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) { out.push({ c: a[i], t: 'extra' }); i++; }
    else { out.push({ c: b[j], t: 'missing' }); j++; }
  }
  while (i < n) out.push({ c: a[i++], t: 'extra' });
  while (j < m) out.push({ c: b[j++], t: 'missing' });
  return out;
};
U.parseCSV = function (text) {
  var rows = [], row = [], cur = '', q = false, i, c;
  text = text.replace(/^﻿/, '');
  for (i = 0; i < text.length; i++) {
    c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',' || c === ';') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
};
U.toCSV = function (rows) {
  return '﻿' + rows.map(function (r) {
    return r.map(function (v) {
      v = v === null || v === undefined ? '' : String(v);
      // neutralise spreadsheet formulas
      if (/^[=+\-@]/.test(v)) v = "'" + v;
      return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
    }).join(',');
  }).join('\n');
};

/* ---------------- storage (IndexedDB, memory fallback) ---------------- */
var DB = EAP.DB = { db: null, memory: false, mem: {} };
var STORES = ['texts', 'cards', 'reviews', 'senses', 'kv'];
DB.open = function () {
  return new Promise(function (resolve) {
    var fallback = function () { DB.memory = true; STORES.forEach(function (s) { DB.mem[s] = new Map(); }); resolve(); };
    try {
      if (!window.indexedDB) return fallback();
      var req = indexedDB.open('english-ai-pro', 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        STORES.forEach(function (s) {
          if (!db.objectStoreNames.contains(s)) {
            var os = db.createObjectStore(s, { keyPath: s === 'kv' ? 'k' : 'id' });
            if (s === 'reviews') { os.createIndex('cardId', 'cardId'); os.createIndex('date', 'date'); }
          }
        });
      };
      req.onsuccess = function () { DB.db = req.result; resolve(); };
      req.onerror = fallback;
      req.onblocked = fallback;
    } catch (e) { fallback(); }
  });
};
DB.getAll = function (store) {
  if (DB.memory) return Promise.resolve(Array.from(DB.mem[store].values()).map(clone));
  return new Promise(function (res, rej) {
    var r = DB.db.transaction(store).objectStore(store).getAll();
    r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
  });
};
function clone(o) { return JSON.parse(JSON.stringify(o)); }
// ops: [{store, op:'put'|'del'|'clear', value|key}] — one atomic transaction
DB.tx = function (ops) {
  if (!ops.length) return Promise.resolve();
  if (DB.memory) {
    ops.forEach(function (o) {
      var m = DB.mem[o.store];
      if (o.op === 'put') m.set(o.store === 'kv' ? o.value.k : o.value.id, clone(o.value));
      else if (o.op === 'del') m.delete(o.key); else if (o.op === 'clear') m.clear();
    });
    return Promise.resolve();
  }
  var names = Array.from(new Set(ops.map(function (o) { return o.store; })));
  return new Promise(function (res, rej) {
    var t;
    try { t = DB.db.transaction(names, 'readwrite'); } catch (e) { return rej(e); }
    ops.forEach(function (o) {
      var s = t.objectStore(o.store);
      if (o.op === 'put') s.put(o.value); else if (o.op === 'del') s.delete(o.key); else if (o.op === 'clear') s.clear();
    });
    t.oncomplete = function () { res(); };
    t.onerror = function () { rej(t.error); };
    t.onabort = function () { rej(t.error || new Error('aborted')); };
  });
};
DB.put = function (store, value) { return DB.tx([{ store: store, op: 'put', value: value }]); };
DB.del = function (store, key) { return DB.tx([{ store: store, op: 'del', key: key }]); };

/* ---------------- application state ---------------- */
var S = EAP.S = {
  texts: [], userTexts: [], textState: {}, cards: [], reviews: [], senses: [],
  settings: null, dict: new Map(), phrases: [], sortedKeys: []
};
EAP.defaultSettings = function () {
  return {
    lang: (navigator.language || 'uz').slice(0, 2) === 'ru' ? 'ru' : 'uz',
    trLang: 'uz', theme: 'light', fontSize: 19, dailyGoal: 20,
    remindersOn: false, reminderTime: '19:00', lastReminder: '', lastTextId: '',
    onlineVoices: false, schemaVersion: EAP.SCHEMA_VERSION
  };
};

/* ---------------- dictionary ---------------- */
var builtinSenses = [];
function parseDict(txt) {
  var out = [], counts = {};
  txt.split('\n').forEach(function (line) {
    line = line.trim();
    if (!line || line[0] === '#') return;
    var p = line.split('|');
    if (p.length < 6) return;
    var key = p[0].toLowerCase();
    counts[key] = (counts[key] || 0) + 1;
    out.push({ id: 'b:' + key + ':' + counts[key], lemma: p[0], pos: p[1], ipa: p[2], uz: p[3], ru: p[4], en: p[5], src: 'builtin' });
  });
  return out;
}
EAP.loadBuiltinDict = function (txt) { builtinSenses = parseDict(txt); };
EAP.builtinSenseCount = function () { return builtinSenses.length; };

EAP.rebuildDict = function () {
  var byId = new Map();
  builtinSenses.forEach(function (s) { byId.set(s.id, s); });
  S.senses.forEach(function (s) { if (s.deleted) byId.delete(s.id); else byId.set(s.id, s); });
  var dict = new Map(), phrases = [];
  byId.forEach(function (s) {
    var k = s.lemma.toLowerCase();
    if (!dict.has(k)) dict.set(k, []);
    dict.get(k).push(s);
  });
  dict.forEach(function (arr, k) {
    if (k.indexOf(' ') > 0) phrases.push({ key: k, words: k.split(' ') });
  });
  S.dict = dict; S.phrases = phrases;
  S.sortedKeys = Array.from(dict.keys()).sort();
  S.senseById = byId;
};
EAP.dictHas = function (k) { return S.dict.has(k); };
EAP.lemmaOf = function (word) { return L.lemmatize(word, EAP.dictHas); };
EAP.sensesFor = function (key) { return S.dict.get(key.toLowerCase()) || []; };

var POSSESSIVES = { my: 1, your: 1, his: 1, her: 1, its: 1, our: 1, their: 1, "one's": 1 };
// Find dictionary phrases covering token index i. tokens: [{w}]
EAP.matchPhraseAt = function (tokens, s, words) {
  if (s < 0 || s + words.length > tokens.length) return false;
  for (var k = 0; k < words.length; k++) {
    var tw = tokens[s + k].w, pw = words[k], nw = L.norm(tw);
    if (pw === "one's") { if (!POSSESSIVES[nw]) return false; }
    else if (nw !== pw && EAP.lemmaOf(tw).toLowerCase() !== pw && L.candidates(tw).indexOf(pw) < 0) return false;
  }
  return true;
};
EAP.findPhrases = function (tokens, i) {
  var res = [];
  S.phrases.forEach(function (ph) {
    var n = ph.words.length;
    for (var s = Math.max(0, i - n + 1); s <= i; s++) {
      if (EAP.matchPhraseAt(tokens, s, ph.words)) { res.push({ key: ph.key, start: s, end: s + n - 1 }); break; }
    }
  });
  res.sort(function (a, b) { return (b.end - b.start) - (a.end - a.start); });
  return res;
};
// Resolve the dictionary key for a selected surface string (one or several words).
EAP.resolveKey = function (surface) {
  var toks = L.tokenize(surface);
  if (!toks.length) return L.norm(surface.trim());
  if (toks.length === 1) return EAP.lemmaOf(toks[0].w).toLowerCase();
  var exact = toks.map(function (t) { return L.norm(t.w); }).join(' ');
  if (S.dict.has(exact)) return exact;
  var lem = toks.map(function (t) { return EAP.lemmaOf(t.w).toLowerCase(); }).join(' ');
  if (S.dict.has(lem)) return lem;
  var poss = toks.map(function (t, i) { var n = L.norm(t.w); return POSSESSIVES[n] && i > 0 ? "one's" : EAP.lemmaOf(t.w).toLowerCase(); }).join(' ');
  if (S.dict.has(poss)) return poss;
  return exact;
};
// Fast dictionary search: prefix on English keys (binary search) + substring on translations.
EAP.searchDict = function (q, limit) {
  limit = limit || 50;
  q = U.normAnswer(q);
  if (!q) return [];
  var keys = S.sortedKeys, lo = 0, hi = keys.length, out = [], seen = new Set();
  while (lo < hi) { var mid = (lo + hi) >> 1; if (keys[mid] < q) lo = mid + 1; else hi = mid; }
  for (var i = lo; i < keys.length && keys[i].indexOf(q) === 0 && out.length < limit; i++) {
    S.dict.get(keys[i]).forEach(function (s) { if (!seen.has(s.id)) { seen.add(s.id); out.push(s); } });
  }
  if (out.length < limit && q.length >= 2) {
    var it = S.senseById.values(), r;
    while (!(r = it.next()).done && out.length < limit) {
      var s = r.value;
      if (seen.has(s.id)) continue;
      if ((s.uz && U.normAnswer(s.uz).indexOf(q) >= 0) || (s.ru && s.ru.toLowerCase().indexOf(q) >= 0)) { seen.add(s.id); out.push(s); }
    }
  }
  return out.slice(0, limit);
};

/* ---------------- cards ---------------- */
EAP.cardKey = function (lemma, senseId) { return lemma.toLowerCase() + '#' + senseId; };
EAP.findCard = function (lemma, senseId) {
  var k = EAP.cardKey(lemma, senseId);
  for (var i = 0; i < S.cards.length; i++) if (S.cards[i].key === k) return S.cards[i];
  return null;
};
EAP.cardsForLemma = function (key) {
  key = key.toLowerCase();
  return S.cards.filter(function (c) { return c.lemma.toLowerCase() === key; });
};
EAP.newCard = function (sense, ctx) {
  var t = U.today();
  return {
    id: U.uid(), key: EAP.cardKey(sense.lemma, sense.id), lemma: sense.lemma, senseId: sense.id,
    phrase: sense.lemma.indexOf(' ') > 0, pos: sense.pos || '', ipa: sense.ipa || '',
    uz: sense.uz || '', ru: sense.ru || '', en: sense.en || '',
    contexts: ctx ? [ctx] : [], forms: ctx && ctx.surface ? [ctx.surface.toLowerCase()] : [],
    status: 'new', stage: -1, interval: 0, due: t, successDays: [], productiveOk: false,
    reps: 0, lapses: 0, created: new Date().toISOString(), updated: new Date().toISOString()
  };
};
// Adds a card or attaches the new context to the existing card (no duplicates).
EAP.addOrMergeCard = function (sense, ctx) {
  var c = EAP.findCard(sense.lemma, sense.id), merged = false;
  if (c) {
    merged = true;
    if (ctx && !c.contexts.some(function (x) { return x.sentence === ctx.sentence && x.textId === ctx.textId; })) c.contexts.push(ctx);
    if (ctx && ctx.surface && c.forms.indexOf(ctx.surface.toLowerCase()) < 0) c.forms.push(ctx.surface.toLowerCase());
    c.updated = new Date().toISOString();
  } else {
    c = EAP.newCard(sense, ctx);
    S.cards.push(c);
  }
  return DB.put('cards', c).then(function () { return { card: c, merged: merged }; });
};
EAP.saveCard = function (c) { c.updated = new Date().toISOString(); return DB.put('cards', c); };
EAP.deleteCards = function (ids) {
  var set = new Set(ids);
  S.cards = S.cards.filter(function (c) { return !set.has(c.id); });
  return DB.tx(ids.map(function (id) { return { store: 'cards', op: 'del', key: id }; }));
};
EAP.isDue = function (c) { return c.due <= U.today(); };
EAP.dueCards = function () { return S.cards.filter(EAP.isDue); };
EAP.translationOf = function (c, lang) {
  lang = lang || S.settings.trLang;
  if (lang === 'both') return [c.uz, c.ru].filter(Boolean).join(' / ');
  return c[lang] || c.uz || c.ru || c.en || '';
};
EAP.primaryTr = function (c) {
  var l = S.settings.trLang === 'ru' ? 'ru' : 'uz';
  return c[l] || c.uz || c.ru || c.en || '';
};

/* ---------------- spaced repetition ---------------- */
// grade: 0 = don't know, 1 = hard, 2 = good, 3 = easy
EAP.schedule = function (card, grade, opts) {
  opts = opts || {};
  var I = EAP.INTERVALS, today = U.today(), st = card.stage;
  if (grade === 0) { st = 0; card.lapses = (card.lapses || 0) + 1; card.successDays = []; }
  else if (grade === 1) { st = Math.max(0, st); }
  else if (grade === 2) { st = Math.min(I.length - 1, st + 1); }
  else { st = Math.min(I.length - 1, st + 2); }
  card.stage = st; card.interval = I[st]; card.due = U.addDays(today, I[st]);
  card.reps = (card.reps || 0) + 1;
  card.lastReview = today;
  if (grade >= 1 && card.successDays.indexOf(today) < 0) card.successDays.push(today);
  if (opts.productiveOk) card.productiveOk = true;
  if (grade === 0) card.status = 'learning';
  else if (card.successDays.length >= 3 && card.productiveOk) card.status = 'mastered';
  else if (card.status !== 'mastered') card.status = 'learning';
  return card;
};
EAP.logReview = function (r) {
  r.id = U.uid(); r.date = U.today(); r.ts = new Date().toISOString();
  S.reviews.push(r);
  return DB.put('reviews', r);
};

/* ---------------- texts ---------------- */
EAP.allTexts = function () { return S.texts.concat(S.userTexts); };
EAP.getText = function (id) {
  var t = EAP.allTexts().filter(function (x) { return x.id === id; })[0];
  return t || null;
};
EAP.saveTextState = function (id, patch) {
  var st = S.textState[id] || {};
  Object.keys(patch).forEach(function (k) { st[k] = patch[k]; });
  S.textState[id] = st;
  return DB.put('kv', { k: 'textState', v: S.textState });
};
EAP.saveSettings = function () { return DB.put('kv', { k: 'settings', v: S.settings }); };

// Sentence around a character index.
EAP.sentenceAt = function (body, idx, len) {
  var start = idx, end = idx + (len || 0);
  while (start > 0) {
    var ch = body[start - 1];
    if (ch === '\n') break;
    if (/[.!?]/.test(ch) && /\s/.test(body[start] || ' ')) break;
    start--;
  }
  while (end < body.length) {
    var c = body[end];
    if (c === '\n') break;
    if (/[.!?]/.test(c)) { end++; while (end < body.length && /["'”’)]/.test(body[end])) end++; break; }
    end++;
  }
  return body.slice(start, end).trim();
};

/* ---------------- load everything ---------------- */
EAP.load = function () {
  return DB.open().then(function () {
    return Promise.all(STORES.map(function (s) { return DB.getAll(s); }));
  }).then(function (r) {
    S.userTexts = r[0]; S.cards = r[1]; S.reviews = r[2]; S.senses = r[3];
    var kv = {}; r[4].forEach(function (x) { kv[x.k] = x.v; });
    var def = EAP.defaultSettings();
    S.settings = Object.assign(def, kv.settings || {});
    S.textState = kv.textState || {};
    S.texts = (window.EAP_TEXTS || []).map(function (t) {
      return Object.assign({ builtin: true, source: 'ENGLISH AI PRO', license: 'CC0 1.0' }, t);
    });
    EAP.rebuildDict();
  });
};
})();
