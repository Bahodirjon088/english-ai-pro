/* ENGLISH AI PRO — UI framework, layout, home, texts, reading */
(function () {
'use strict';
var EAP = window.EAP, S = EAP.S, U = EAP.U, L = window.EAPLemma;
var UI = EAP.UI = {};

/* ---------------- i18n ---------------- */
var t = EAP.t = function (key, vars) {
  var lang = (S.settings && S.settings.lang) || 'uz';
  var s = (EAP.I18N[lang] && EAP.I18N[lang][key]) || EAP.I18N.en[key] || key;
  if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
  return s;
};

/* ---------------- DOM helper (text-only by default: user data never goes through innerHTML) ---------------- */
var h = UI.h = function (tag, a) {
  var el = document.createElement(tag);
  if (a) Object.keys(a).forEach(function (k) {
    var v = a[k];
    if (v === null || v === undefined || v === false) return;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'svg') el.innerHTML = v; // trusted static icons only
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  });
  for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
};
function add(el, c) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) { c.forEach(function (x) { add(el, x); }); return; }
  el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
}

var ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  texts: '<path d="M4 4h11l5 5v11a1 1 0 0 1-1 1H4z"/><path d="M14 4v6h6M8 13h8M8 17h6"/>',
  dict: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
  practice: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  speaker: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  left: '<path d="M14 6l-6 6 6 6"/>',
  right: '<path d="M10 6l6 6-6 6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  fontup: '<path d="M4 18l5-12 5 12M5.8 14h6.4M17 8v6M14 11h6"/>',
  fontdown: '<path d="M4 18l5-12 5 12M5.8 14h6.4M14 11h6"/>'
};
var icon = UI.icon = function (name, cls) {
  return h('span', { class: 'ic ' + (cls || ''), 'aria-hidden': 'true', svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>' });
};
UI.btn = function (label, opts) {
  opts = opts || {};
  return h('button', {
    type: 'button', class: 'btn ' + (opts.kind || '') + (opts.small ? ' sm' : ''), onclick: opts.onclick,
    'aria-label': opts.aria || null, disabled: opts.disabled, title: opts.title || null, id: opts.id || null
  }, opts.icon ? icon(opts.icon) : null, label ? h('span', { text: label }) : null);
};
UI.iconBtn = function (name, aria, onclick, extra) {
  return h('button', { type: 'button', class: 'iconbtn ' + (extra || ''), 'aria-label': aria, title: aria, onclick: onclick }, icon(name));
};

/* ---------------- toast, modal, sheet ---------------- */
UI.toast = function (msg, kind) {
  var el = document.getElementById('toast');
  var item = h('div', { class: 'toast-item ' + (kind || '') , text: msg });
  el.appendChild(item);
  setTimeout(function () { item.classList.add('out'); setTimeout(function () { item.remove(); }, 300); }, 2600);
};
UI.modal = function (title, body, actions, opts) {
  opts = opts || {};
  var root = document.getElementById('modal-root');
  var prev = document.activeElement;
  var close = function () { wrap.remove(); document.removeEventListener('keydown', onKey); if (prev && prev.focus) prev.focus(); if (opts.onClose) opts.onClose(); };
  var onKey = function (e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') { // simple focus trap
      var f = dlg.querySelectorAll('button,input,select,textarea,[tabindex="0"]');
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  };
  var dlg = h('div', { class: 'modal' + (opts.wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'modal-head' }, h('h2', { text: title }), UI.iconBtn('close', t('close'), close)),
    h('div', { class: 'modal-body' }, body),
    actions && actions.length ? h('div', { class: 'modal-foot' }, actions.map(function (a) {
      return UI.btn(a.label, { kind: a.kind || '', onclick: function () { var r = a.onclick ? a.onclick() : true; if (r !== false) close(); } });
    })) : null);
  var wrap = h('div', { class: 'modal-wrap', onclick: function (e) { if (e.target === wrap) close(); } }, dlg);
  root.appendChild(wrap);
  document.addEventListener('keydown', onKey);
  setTimeout(function () { var f = dlg.querySelector('.modal-body input, .modal-body textarea, .modal-body select, .modal-foot button'); (f || dlg.querySelector('button')).focus(); }, 30);
  return close;
};
UI.confirm = function (title, text, okLabel, danger) {
  return new Promise(function (res) {
    var done = false;
    UI.modal(title, h('p', { text: text }), [
      { label: t('cancel'), onclick: function () { done = true; res(false); } },
      { label: okLabel || t('ok'), kind: danger ? 'danger' : 'primary', onclick: function () { done = true; res(true); } }
    ], { onClose: function () { if (!done) res(false); } });
  });
};
UI.pickFile = function (accept, cb) {
  var inp = h('input', { type: 'file', accept: accept, style: 'display:none' });
  inp.addEventListener('change', function () {
    var f = inp.files && inp.files[0]; inp.remove();
    if (!f) return;
    if (f.size > 30 * 1024 * 1024) { UI.toast(t('err_tooLarge'), 'bad'); return; }
    var r = new FileReader();
    r.onload = function () { cb(String(r.result), f.name); };
    r.onerror = function () { UI.toast(t('err_read'), 'bad'); };
    r.readAsText(f, 'utf-8'); // read as plain text only: imported files are never executed
  });
  document.body.appendChild(inp); inp.click();
};
UI.errText = function (e) {
  var code = e && e.code ? e.code : 'unknown';
  var s = t('err_' + code);
  if (s === 'err_' + code) s = t('err_unknown');
  return e && e.detail !== undefined ? s + ' (' + e.detail + ')' : s;
};

/* ---------------- TTS (offline voices only by default) ---------------- */
var TTS = EAP.TTS = { voice: null };
TTS.init = function () {
  if (window.EAPAndroid) { // native Android app: device TextToSpeech through the bridge (offline voices)
    TTS.android = true;
    TTS.voice = { name: 'Android TTS', lang: 'en-US' };
    TTS.refresh = function () { };
    return;
  }
  if (!('speechSynthesis' in window)) return;
  var pick = function () {
    var vs = [];
    try { vs = speechSynthesis.getVoices().filter(function (v) { return /^en([-_]|$)/i.test(v.lang); }); } catch (e) { }
    var local = vs.filter(function (v) { return v.localService; });
    var pref = function (arr) { return arr.filter(function (v) { return /GB|US/i.test(v.lang); })[0] || arr[0] || null; };
    TTS.voice = pref(local) || (S.settings.onlineVoices ? pref(vs) : null);
  };
  pick();
  try { speechSynthesis.onvoiceschanged = pick; } catch (e) { }
  TTS.refresh = pick;
};
TTS.available = function () {
  if (TTS.android) { try { return !!window.EAPAndroid.isTtsReady(); } catch (e) { return false; } }
  return !!TTS.voice;
};
TTS.speak = function (text) {
  if (TTS.android) {
    var ok = false;
    try { ok = !!window.EAPAndroid.speak(String(text)); } catch (e) { }
    if (!ok) UI.toast(t('noVoice'));
    return ok;
  }
  if (!TTS.voice) { UI.toast(t('noVoice')); return false; }
  try {
    var u = new SpeechSynthesisUtterance(text);
    u.voice = TTS.voice; u.lang = TTS.voice.lang; u.rate = 0.9;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    return true;
  } catch (e) { return false; }
};

/* ---------------- labels ---------------- */
UI.statusLabel = function (s) { return t('st_' + s); };
UI.statusPill = function (c) {
  var due = EAP.isDue(c) ? h('span', { class: 'pill due', text: t('st_due') }) : null;
  return h('span', { class: 'pills' }, h('span', { class: 'pill s-' + c.status, text: UI.statusLabel(c.status) }), due);
};
UI.topicLabel = function (tp) { var s = t('topic_' + tp); return s === 'topic_' + tp ? tp : s; };
UI.posLabel = function (p) { var s = t('pos_' + p); return s === 'pos_' + p ? p : s; };
UI.fmtDate = function (ymd) {
  if (!ymd) return '—';
  var d = U.diffDays(U.today(), ymd);
  if (d <= 0) return t('today');
  if (d === 1) return t('tomorrow');
  return t('inDays', { n: d });
};

/* ---------------- layout & routing ---------------- */
var NAV = [
  { id: 'home', icon: 'home' }, { id: 'texts', icon: 'texts' }, { id: 'dict', icon: 'dict' },
  { id: 'practice', icon: 'practice' }, { id: 'stats', icon: 'stats' }, { id: 'settings', icon: 'settings', desktopOnly: true }
];
UI.screens = {};
UI.cleanup = [];
UI.layout = function () {
  var app = document.getElementById('app');
  app.textContent = '';
  document.documentElement.lang = S.settings.lang;
  var navLink = function (n, cls) {
    return h('a', { href: '#/' + n.id, class: cls, 'data-nav': n.id }, icon(n.icon), h('span', { text: t('nav_' + n.id) }));
  };
  var side = h('aside', { class: 'sidebar', 'aria-label': t('mainMenu') },
    h('div', { class: 'brand' }, h('div', { class: 'logo', 'aria-hidden': 'true', text: 'E' }), h('div', {}, h('b', { text: 'ENGLISH AI PRO' }), h('small', { text: t('offlineBadge') }))),
    h('nav', {}, NAV.map(function (n) { return navLink(n, 'side-link'); })));
  var top = h('header', { class: 'topbar' },
    h('div', { class: 'top-left', id: 'top-left' }),
    h('h1', { id: 'top-title', class: 'top-title' }),
    h('a', { href: '#/settings', class: 'iconbtn mobile-only', 'aria-label': t('nav_settings'), title: t('nav_settings') }, icon('settings')));
  var main = h('main', { id: 'main', tabindex: '-1' });
  var bottom = h('nav', { class: 'bottomnav', 'aria-label': t('mainMenu') }, NAV.filter(function (n) { return !n.desktopOnly; }).map(function (n) { return navLink(n, 'bottom-link'); }));
  app.appendChild(side);
  app.appendChild(h('div', { class: 'main-wrap' }, top, main));
  app.appendChild(bottom);
  UI.applyTheme();
};
UI.applyTheme = function () {
  var th = S.settings.theme;
  if (th === 'auto') th = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', th);
};
UI.setTop = function (title, backHref) {
  document.getElementById('top-title').textContent = title;
  document.title = title + ' — ENGLISH AI PRO';
  var tl = document.getElementById('top-left'); tl.textContent = '';
  if (backHref) tl.appendChild(h('a', { href: backHref, class: 'iconbtn', 'aria-label': t('back'), title: t('back') }, icon('back')));
};
UI.route = function () {
  var hash = location.hash.replace(/^#\/?/, '') || 'home';
  var parts = hash.split('/');
  var name = parts[0];
  if (!UI.screens[name]) name = 'home';
  UI.cleanup.forEach(function (f) { try { f(); } catch (e) { } });
  UI.cleanup = [];
  var main = document.getElementById('main');
  main.onscroll = null;
  main.textContent = '';
  main.scrollTop = 0;
  document.body.setAttribute('data-screen', name);
  var navId = name === 'read' ? 'texts' : (name === 'session' ? 'practice' : name);
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    var on = a.getAttribute('data-nav') === navId;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  UI.screens[name](main, parts.slice(1).map(decodeURIComponent));
};
UI.go = function (h) { if (location.hash === h) UI.route(); else location.hash = h; };

/* ---------------- recommendations (offline, rule based) ---------------- */
EAP.recommendWords = function (n) {
  var today = U.today();
  return S.cards.filter(function (c) { return c.status !== 'mastered'; }).map(function (c) {
    var overdue = Math.max(0, U.diffDays(c.due, today));
    return { c: c, score: (c.lapses || 0) * 3 + overdue + (c.stage < 1 ? 2 : 0) + (c.reps === 0 ? 1 : 0) };
  }).sort(function (a, b) { return b.score - a.score; }).slice(0, n || 5).map(function (x) { return x.c; });
};
EAP.recommendText = function () {
  var lvls = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var last = EAP.getText(S.settings.lastTextId);
  var lvl = last && last.level ? last.level : 'A1';
  var all = EAP.allTexts();
  var cands = all.filter(function (x) { return x.id !== S.settings.lastTextId && !(S.textState[x.id] && S.textState[x.id].opened); });
  var li = lvls.indexOf(lvl);
  cands.sort(function (a, b) { return Math.abs(lvls.indexOf(a.level) - li) - Math.abs(lvls.indexOf(b.level) - li); });
  return cands[0] || null;
};
// Word of the day: deterministic by local date, content words only, skips words already mastered.
EAP.wordOfDay = function () {
  var pool = [];
  S.senseById.forEach(function (s) { if (s.src === 'builtin' && /^(n|v|adj|adv|phr)$/.test(s.pos) && s.lemma.length > 3 && /^[a-z]/.test(s.lemma)) pool.push(s); });
  if (!pool.length) return null;
  pool.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
  var d = U.today(), hsh = 0;
  for (var i = 0; i < d.length; i++) hsh = (hsh * 31 + d.charCodeAt(i)) >>> 0;
  for (var k = 0; k < 20; k++) {
    var s = pool[(hsh + k * 7919) % pool.length];
    var c = EAP.findCard(s.lemma, s.id);
    if (!c || c.status !== 'mastered') return s;
  }
  return pool[hsh % pool.length];
};
UI.reviewsToday = function () {
  var d = U.today(); var n = 0;
  S.reviews.forEach(function (r) { if (r.date === d) n++; });
  return n;
};

/* ================= HOME ================= */
UI.screens.home = function (main) {
  UI.setTop(t('nav_home'));
  var due = EAP.dueCards().length;
  var done = UI.reviewsToday();
  var goal = Math.max(1, S.settings.dailyGoal);
  var pct = Math.min(100, Math.round(done / goal * 100));
  var last = EAP.getText(S.settings.lastTextId);
  var lastPos = last && S.textState[last.id] ? Math.round((S.textState[last.id].pos || 0) * 100) : 0;
  var counts = { new: 0, learning: 0, mastered: 0 };
  S.cards.forEach(function (c) { counts[c.status]++; });

  main.appendChild(h('section', { class: 'hero' },
    h('div', {},
      h('h2', { text: t('homeHello') }),
      h('p', { text: t('homeSub') })),
    h('div', { class: 'goal', role: 'img', 'aria-label': t('dailyGoal') + ': ' + done + '/' + goal },
      h('div', { class: 'ring', style: '--p:' + pct }, h('b', { text: done + '/' + goal })),
      h('span', { text: t('dailyGoal') }))));

  var grid = h('div', { class: 'grid2' });
  grid.appendChild(h('section', { class: 'card' },
    h('h3', { text: t('dueToday') }),
    h('div', { class: 'big', text: String(due) }),
    h('p', { class: 'muted', text: due ? t('dueHint') : t('noDue') }),
    UI.btn(t('startReview'), { kind: 'primary', disabled: !due, onclick: function () { EAP.Practice.start({ source: 'due', type: 'mixed', count: 20 }); } })));
  grid.appendChild(h('section', { class: 'card' },
    h('h3', { text: t('continueReading') }),
    last ? h('div', {}, h('p', { class: 'strong', text: last.title }), h('div', { class: 'bar', 'aria-hidden': 'true' }, h('i', { style: 'width:' + lastPos + '%' })), h('p', { class: 'muted', text: t('readPos', { n: lastPos }) }))
      : h('p', { class: 'muted', text: t('noLastText') }),
    UI.btn(last ? t('continue') : t('openTexts'), { kind: 'primary', onclick: function () { UI.go(last ? '#/read/' + encodeURIComponent(last.id) : '#/texts'); } })));
  main.appendChild(grid);

  main.appendChild(h('section', { class: 'card statrow' },
    [['new', counts.new], ['learning', counts.learning], ['mastered', counts.mastered]].map(function (x) {
      return h('a', { class: 'stat s-' + x[0], href: '#/dict/' + x[0] }, h('b', { text: String(x[1]) }), h('span', { text: UI.statusLabel(x[0]) }));
    })));

  var wod = EAP.wordOfDay();
  if (wod) {
    var wodCard = EAP.findCard(wod.lemma, wod.id);
    main.appendChild(h('section', { class: 'card wod' },
      h('div', { class: 'wod-main' },
        h('span', { class: 'wod-label', text: t('wordOfDay') }),
        h('div', { class: 'wod-word' }, h('b', { lang: 'en', text: wod.lemma }), UI.iconBtn('speaker', t('listen'), function () { TTS.speak(wod.lemma); }),
          wod.pos ? h('span', { class: 'pos', text: UI.posLabel(wod.pos) }) : null, wod.ipa ? h('span', { class: 'ipa', text: '/' + wod.ipa + '/' }) : null),
        h('div', { class: 'wod-tr', text: EAP.translationOf(wod) }),
        wod.en ? h('div', { class: 'muted', lang: 'en', text: wod.en }) : null),
      wodCard ? UI.statusPill(wodCard) : UI.btn(t('addToDict'), { icon: 'plus', id: 'wod-add', onclick: function () {
        EAP.addOrMergeCard(wod, null).then(function () { UI.toast(t('addedToDict', { w: wod.lemma }), 'good'); UI.route(); });
      } })));
  }

  var rec = EAP.recommendWords(5);
  var rt = EAP.recommendText();
  main.appendChild(h('section', { class: 'card' },
    h('h3', { text: t('recommendations') }),
    rec.length ? h('div', {},
      h('p', { class: 'muted', text: t('recWordsHint') }),
      h('div', { class: 'chips' }, rec.map(function (c) { return h('span', { class: 'chip s-' + c.status, text: c.lemma + ' — ' + EAP.primaryTr(c) }); })),
      UI.btn(t('practiceThese'), { onclick: function () { EAP.Practice.start({ source: 'ids', ids: rec.map(function (c) { return c.id; }), type: 'mixed' }); } }))
      : h('p', { class: 'muted', text: t('recEmpty') }),
    rt ? h('p', { class: 'rec-text' }, t('recText') + ' ', h('a', { href: '#/read/' + encodeURIComponent(rt.id), text: rt.title + ' (' + (rt.level || '—') + ')' })) : null));
};

/* ================= TEXTS ================= */
var textFilter = { level: '', topic: '', q: '' };
var TOPICS = ['daily', 'education', 'profession', 'travel', 'science', 'health', 'technology', 'nature', 'culture', 'other'];
UI.screens.texts = function (main) {
  UI.setTop(t('nav_texts'));
  var list = h('div', { class: 'text-list' });
  var draw = function () {
    list.textContent = '';
    var q = textFilter.q.toLowerCase();
    var items = EAP.allTexts().filter(function (x) {
      return (!textFilter.level || x.level === textFilter.level) && (!textFilter.topic || x.topic === textFilter.topic) &&
        (!q || x.title.toLowerCase().indexOf(q) >= 0 || x.body.toLowerCase().indexOf(q) >= 0);
    });
    var lv = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', ''];
    items.sort(function (a, b) { return lv.indexOf(a.level) - lv.indexOf(b.level) || a.title.localeCompare(b.title); });
    if (!items.length) list.appendChild(h('p', { class: 'empty', text: t('noTexts') }));
    items.forEach(function (x) {
      var words = L.tokenize(x.body).length;
      var st = S.textState[x.id] || {};
      var marked = S.cards.filter(function (c) { return c.contexts.some(function (k) { return k.textId === x.id; }); }).length;
      list.appendChild(h('article', { class: 'text-item' },
        h('a', { href: '#/read/' + encodeURIComponent(x.id), class: 'text-link' },
          h('span', { class: 'lvl lvl-' + (x.level || 'x'), text: x.level || '—' }),
          h('span', { class: 'tmeta' },
            h('b', { text: x.title }),
            h('small', { text: UI.topicLabel(x.topic) + ' · ' + t('nWords', { n: words }) + (marked ? ' · ' + t('nMarked', { n: marked }) : '') + (x.builtin ? '' : ' · ' + t('myText')) })),
          h('span', { class: 'mini-bar', 'aria-label': t('readPos', { n: Math.round((st.pos || 0) * 100) }) }, h('i', { style: 'width:' + Math.round((st.pos || 0) * 100) + '%' }))),
        x.builtin ? null : h('div', { class: 'row-actions' },
          UI.iconBtn('edit', t('edit'), function () { UI.textEditor(x); }),
          UI.iconBtn('trash', t('delete'), function () {
            UI.confirm(t('deleteText'), t('deleteTextQ', { t: x.title }), t('delete'), true).then(function (ok) {
              if (!ok) return;
              S.userTexts = S.userTexts.filter(function (y) { return y.id !== x.id; });
              EAP.DB.del('texts', x.id).then(function () { UI.toast(t('deleted')); draw(); });
            });
          }))));
    });
  };
  var levelSel = h('div', { class: 'chips', role: 'group', 'aria-label': t('level') },
    ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (l) {
      return h('button', { type: 'button', class: 'chip-btn' + (textFilter.level === l ? ' on' : ''), 'aria-pressed': String(textFilter.level === l), text: l || t('all'),
        onclick: function (e) { textFilter.level = l; levelSel.querySelectorAll('button').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-pressed', 'true'); draw(); } });
    }));
  var topicSel = h('select', { 'aria-label': t('topic'), onchange: function (e) { textFilter.topic = e.target.value; draw(); } },
    h('option', { value: '', text: t('allTopics') }), TOPICS.map(function (tp) { return h('option', { value: tp, text: UI.topicLabel(tp), selected: textFilter.topic === tp }); }));
  var search = h('input', { type: 'search', placeholder: t('searchTexts'), 'aria-label': t('searchTexts'), value: textFilter.q, oninput: U.debounce(function (e) { textFilter.q = e.target.value; draw(); }, 150) });
  main.appendChild(h('div', { class: 'toolbar' },
    h('div', { class: 'search-box' }, icon('search'), search), topicSel,
    UI.btn(t('newText'), { kind: 'primary', icon: 'plus', onclick: function () { UI.textEditor(null); } })));
  main.appendChild(levelSel);
  main.appendChild(list);
  draw();
};

UI.textEditor = function (existing) {
  var title = h('input', { type: 'text', maxlength: '300', value: existing ? existing.title : '', 'aria-label': t('title') });
  var level = h('select', { 'aria-label': t('level') }, h('option', { value: '', text: '—' }), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(function (l) { return h('option', { value: l, text: l, selected: existing && existing.level === l }); }));
  var topic = h('select', { 'aria-label': t('topic') }, TOPICS.map(function (tp) { return h('option', { value: tp, text: UI.topicLabel(tp), selected: existing ? existing.topic === tp : tp === 'other' }); }));
  var body = h('textarea', { rows: '12', 'aria-label': t('textBody'), placeholder: t('pasteHere') });
  body.value = existing ? existing.body : '';
  var importBtn = UI.btn(t('importTxt'), { icon: 'upload', onclick: function () {
    UI.pickFile('.txt,text/plain', function (txt, name) {
      body.value = txt.replace(/\r\n?/g, '\n');
      if (!title.value) title.value = name.replace(/\.txt$/i, '');
      UI.toast(t('txtLoaded'));
    });
  } });
  var form = h('div', { class: 'form' },
    h('label', {}, h('span', { text: t('title') }), title),
    h('div', { class: 'form-row' }, h('label', {}, h('span', { text: t('level') }), level), h('label', {}, h('span', { text: t('topic') }), topic)),
    h('label', {}, h('span', { text: t('textBody') }), body),
    h('div', { class: 'form-row' }, importBtn, h('small', { class: 'muted', text: t('importTxtHint') })));
  UI.modal(existing ? t('editText') : t('newText'), form, [
    { label: t('cancel') },
    { label: t('save'), kind: 'primary', onclick: function () {
      var obj = EAP.Data.cleanText({ id: existing ? existing.id : null, title: title.value, level: level.value, topic: topic.value, body: body.value.replace(/\r\n?/g, '\n'), source: 'user', license: t('ownText'), created: existing ? existing.created : null });
      if (!obj) { UI.toast(t('needTitleBody'), 'bad'); return false; }
      var i = S.userTexts.findIndex(function (x) { return x.id === obj.id; });
      if (i >= 0) S.userTexts[i] = obj; else S.userTexts.push(obj);
      EAP.DB.put('texts', obj).then(function () { UI.toast(t('saved')); UI.go('#/read/' + encodeURIComponent(obj.id)); });
    } }
  ], { wide: true });
};

/* ================= READING ================= */
UI.buildStatusMap = function () {
  var rank = { new: 3, learning: 2, mastered: 1 };
  var m = new Map();
  var put = function (k, st) { if (!k) return; var o = m.get(k); if (!o || rank[st] > rank[o]) m.set(k, st); };
  S.cards.forEach(function (c) {
    if (c.phrase) return;
    put(c.lemma.toLowerCase(), c.status);
    c.forms.forEach(function (f) { put(f, c.status); });
  });
  return m;
};

UI.screens.read = function (main, params) {
  var text = EAP.getText(params[0]);
  if (!text) { UI.setTop(t('nav_texts'), '#/texts'); main.appendChild(h('p', { class: 'empty', text: t('textNotFound') })); return; }
  UI.setTop(text.title, '#/texts');
  S.settings.lastTextId = text.id; EAP.saveSettings();
  EAP.saveTextState(text.id, { opened: new Date().toISOString() });

  var body = text.body;
  var tokens = [];
  var reader = h('div', { class: 'reader', tabindex: '0', role: 'group', 'aria-label': t('readerAria'), lang: 'en', style: 'font-size:' + S.settings.fontSize + 'px' });
  var panel = h('aside', { class: 'word-panel', 'aria-live': 'polite', 'aria-label': t('wordCard') });
  var sel = null, anchor = null, focusIdx = 0, chosenSense = null, editing = false;

  // Paragraphs with absolute offsets
  var paraRe = /\n\s*\n/g, pStart = 0, m, ranges = [];
  while ((m = paraRe.exec(body))) { ranges.push([pStart, m.index]); pStart = m.index + m[0].length; }
  ranges.push([pStart, body.length]);
  ranges.forEach(function (r) {
    var seg = body.slice(r[0], r[1]);
    if (!seg.trim()) return;
    var p = h('p', {});
    var last = 0;
    L.tokenize(seg).forEach(function (tk) {
      if (tk.i > last) p.appendChild(document.createTextNode(seg.slice(last, tk.i)));
      var idx = tokens.length;
      var sp = h('span', { class: 'w', id: 'w-' + idx, 'data-i': String(idx), tabindex: '-1', role: 'button' });
      sp.textContent = tk.w;
      p.appendChild(sp);
      tokens.push({ w: tk.w, i: r[0] + tk.i, el: sp });
      last = tk.i + tk.w.length;
    });
    if (last < seg.length) p.appendChild(document.createTextNode(seg.slice(last)));
    reader.appendChild(p);
  });

  var paint = function () {
    var sm = UI.buildStatusMap();
    tokens.forEach(function (tk) {
      tk.el.classList.remove('s-new', 's-learning', 's-mastered', 'ph');
      var nw = L.norm(tk.w);
      var st = sm.get(nw) || sm.get(EAP.lemmaOf(tk.w).toLowerCase());
      if (st) tk.el.classList.add('s-' + st);
      tk.st = st || null;
    });
    S.cards.forEach(function (c) {
      if (!c.phrase) return;
      var words = c.lemma.toLowerCase().split(' ');
      for (var s = 0; s + words.length <= tokens.length; s++) {
        if (EAP.matchPhraseAt(tokens, s, words)) {
          for (var k = s; k < s + words.length; k++) {
            var el = tokens[k].el;
            el.classList.add('ph');
            if (!tokens[k].st) { el.classList.add('s-' + c.status); tokens[k].st = c.status; }
          }
        }
      }
    });
    tokens.forEach(function (tk) {
      tk.el.setAttribute('aria-label', tk.w + (tk.st ? ', ' + UI.statusLabel(tk.st) : ''));
      if (tk.st) tk.el.setAttribute('data-st', UI.statusLabel(tk.st)); else tk.el.removeAttribute('data-st');
    });
  };
  paint();

  var markSel = function () {
    tokens.forEach(function (tk, i) { tk.el.classList.toggle('sel', !!sel && i >= sel.a && i <= sel.b); });
  };
  var select = function (a, b) {
    if (a > b) { var x = a; a = b; b = x; }
    a = Math.max(0, a); b = Math.min(tokens.length - 1, b);
    if (b - a > 7) b = a + 7;
    sel = { a: a, b: b }; chosenSense = null; editing = false;
    markSel(); renderPanel();
    // keep the selected word visible above a bottom sheet / beside the side panel
    requestAnimationFrame(function () {
      var main = document.getElementById('main'), el = tokens[b].el;
      var pr = panel.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (pr.top > 0 && pr.width > window.innerWidth * 0.8 && er.bottom > pr.top - 12) main.scrollTop += er.bottom - pr.top + 48;
    });
  };
  var closePanel = function () { sel = null; markSel(); panel.classList.remove('open'); panel.textContent = ''; document.body.classList.remove('panel-open'); };

  reader.addEventListener('click', function (e) {
    var w = e.target.closest('.w');
    if (!w) return;
    var winSel = window.getSelection && window.getSelection();
    if (winSel && !winSel.isCollapsed) return; // handled by mouseup (drag selection)
    var i = +w.getAttribute('data-i');
    focusIdx = i;
    if (e.shiftKey && anchor !== null) select(anchor, i);
    else { anchor = i; select(i, i); }
  });
  reader.addEventListener('mouseup', function () {
    var ws = window.getSelection && window.getSelection();
    if (!ws || ws.isCollapsed || !ws.rangeCount) return;
    var r = ws.getRangeAt(0), hit = [];
    tokens.forEach(function (tk, i) { if (r.intersectsNode(tk.el)) hit.push(i); });
    ws.removeAllRanges();
    if (hit.length) { anchor = hit[0]; select(hit[0], hit[hit.length - 1]); }
  });
  reader.addEventListener('focus', function (e) { if (e.target === reader && tokens[focusIdx]) tokens[focusIdx].el.focus(); });
  reader.addEventListener('keydown', function (e) {
    if (!tokens.length) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      e.preventDefault();
      focusIdx = Math.max(0, Math.min(tokens.length - 1, focusIdx + (k === 'ArrowRight' ? 1 : -1)));
      tokens[focusIdx].el.focus();
      if (e.shiftKey) { if (anchor === null) anchor = focusIdx; select(anchor, focusIdx); }
    } else if (k === 'Enter' || k === ' ') {
      if (e.target.classList && e.target.classList.contains('w')) { e.preventDefault(); anchor = focusIdx; select(focusIdx, focusIdx); }
    } else if (k === 'Escape') { closePanel(); }
  });
  var focusWordFromEvent = function (e) { var w = e.target.closest && e.target.closest('.w'); if (w) focusIdx = +w.getAttribute('data-i'); };
  reader.addEventListener('focusin', focusWordFromEvent);

  function renderPanel() {
    panel.textContent = '';
    if (!sel) return;
    panel.classList.add('open'); document.body.classList.add('panel-open');
    var a = tokens[sel.a], b = tokens[sel.b];
    var surface = body.slice(a.i, b.i + b.w.length).replace(/\s+/g, ' ');
    var key = EAP.resolveKey(surface);
    var senses = EAP.sensesFor(key);
    var sentence = EAP.sentenceAt(body, a.i, b.i + b.w.length - a.i);
    var existing = EAP.cardsForLemma(key);
    if (!chosenSense) chosenSense = (existing[0] && senses.some(function (s) { return s.id === existing[0].senseId; }) ? existing[0].senseId : (senses[0] && senses[0].id)) || null;
    var sense = senses.filter(function (s) { return s.id === chosenSense; })[0] || null;
    var ipa = (sense && sense.ipa) || (senses[0] && senses[0].ipa) || '';
    var pos = sense ? sense.pos : '';
    var lemmaDisp = senses[0] ? senses[0].lemma : key;

    var head = h('div', { class: 'wp-head' },
      h('div', {},
        h('div', { class: 'wp-word', lang: 'en', text: surface }),
        lemmaDisp.toLowerCase() !== surface.toLowerCase() ? h('div', { class: 'muted' }, t('baseForm') + ': ', h('b', { lang: 'en', text: lemmaDisp })) : null,
        h('div', { class: 'wp-meta' }, pos ? h('span', { class: 'pos', text: UI.posLabel(pos) }) : null, ipa ? h('span', { class: 'ipa', text: '/' + ipa + '/' }) : h('span', { class: 'muted', text: t('noIpa') }))),
      h('div', { class: 'wp-tools' },
        UI.iconBtn('speaker', t('listen'), function () { TTS.speak(surface); }),
        UI.iconBtn('close', t('close'), closePanel)));
    panel.appendChild(head);
    if (existing.length) panel.appendChild(h('div', { class: 'wp-status' }, t('inYourDict') + ': ', existing.map(function (c) { return UI.statusPill(c); })));

    panel.appendChild(h('div', { class: 'wp-extend', role: 'group', 'aria-label': t('phraseSel') },
      h('span', { class: 'muted', text: t('phraseSel') }),
      UI.iconBtn('left', t('extendLeft'), function () { select(sel.a - 1, sel.b); }, sel.a === 0 ? 'dis' : ''),
      UI.iconBtn('right', t('extendRight'), function () { select(sel.a, sel.b + 1); }),
      sel.b > sel.a ? UI.iconBtn('minus', t('shrink'), function () { select(sel.a, sel.b - 1); }) : null));

    if (sel.a === sel.b) {
      var phs = EAP.findPhrases(tokens, sel.a);
      if (phs.length) panel.appendChild(h('div', { class: 'wp-phrases' }, h('span', { text: t('phraseFound') + ': ' }), phs.slice(0, 3).map(function (p) {
        return h('button', { type: 'button', class: 'chip-btn', lang: 'en', text: p.key, onclick: function () { select(p.start, p.end); } });
      })));
    }

    if (senses.length) {
      var list = h('div', { class: 'senses', role: 'radiogroup', 'aria-label': t('chooseMeaning') });
      if (senses.length > 1) list.appendChild(h('p', { class: 'muted small', text: t('chooseMeaningHint') }));
      senses.forEach(function (s) {
        var inDict = EAP.findCard(s.lemma, s.id);
        var tr = S.settings.trLang;
        list.appendChild(h('label', { class: 'sense' + (s.id === chosenSense ? ' on' : '') },
          h('input', { type: 'radio', name: 'sense', value: s.id, checked: s.id === chosenSense, onchange: function () { chosenSense = s.id; renderPanel(); } }),
          h('span', { class: 'sense-body' },
            h('span', { class: 'sense-tr' }, s.pos ? h('span', { class: 'pos', text: UI.posLabel(s.pos) }) : null,
              tr !== 'ru' ? h('b', { text: s.uz || '—' }) : null,
              tr === 'both' ? h('span', { class: 'sep', text: ' · ' }) : null,
              tr !== 'uz' ? h('span', { lang: 'ru', text: s.ru || '—' }) : null),
            h('span', { class: 'sense-en', lang: 'en', text: s.en }),
            inDict ? h('span', { class: 'pill s-' + inDict.status, text: '✓ ' + t('inDict') }) : null)));
      });
      panel.appendChild(list);
    } else {
      panel.appendChild(h('p', { class: 'notice', text: t('notFound') }));
      editing = true;
    }

    var q = h('blockquote', { class: 'ctx', lang: 'en' });
    var pos2 = sentence.toLowerCase().indexOf(surface.toLowerCase());
    if (pos2 >= 0) { q.appendChild(document.createTextNode(sentence.slice(0, pos2))); q.appendChild(h('mark', { text: sentence.slice(pos2, pos2 + surface.length) })); q.appendChild(document.createTextNode(sentence.slice(pos2 + surface.length))); }
    else q.textContent = sentence;
    panel.appendChild(h('div', { class: 'wp-ctx' }, h('span', { class: 'muted small', text: t('origSentence') }), q));

    var ctx = { textId: text.id, title: text.title, sentence: sentence, surface: surface, ts: new Date().toISOString() };
    var card = sense ? EAP.findCard(sense.lemma, sense.id) : null;
    var hasCtx = card && card.contexts.some(function (x) { return x.sentence === sentence && x.textId === text.id; });
    var actions = h('div', { class: 'wp-actions' });
    if (sense) {
      actions.appendChild(UI.btn(card ? (hasCtx ? t('alreadyInDict') : t('addContext')) : t('addToDict'), {
        kind: 'primary', icon: card && hasCtx ? 'check' : 'plus', disabled: !!hasCtx, id: 'btn-add-word',
        onclick: function () {
          EAP.addOrMergeCard(sense, ctx).then(function (r) {
            UI.toast(r.merged ? t('contextAdded') : t('addedToDict', { w: sense.lemma }), 'good');
            paint(); renderPanel();
          });
        }
      }));
    }
    actions.appendChild(UI.btn(sense ? t('editTranslation') : t('manualTranslation'), { icon: 'edit', onclick: function () { editing = !editing; renderPanel(); } }));
    panel.appendChild(actions);

    if (editing) panel.appendChild(UI.senseForm(sense, sense ? sense.lemma : (L.tokenize(surface).length > 1 ? surface.toLowerCase() : key), function (saved) {
      chosenSense = saved.id; editing = false;
      if (!EAP.findCard(saved.lemma, saved.id)) {
        EAP.addOrMergeCard(saved, ctx).then(function () { UI.toast(t('addedToDict', { w: saved.lemma }), 'good'); paint(); renderPanel(); });
      } else { paint(); renderPanel(); }
    }));
  }

  // toolbar
  var setFont = function (d) {
    S.settings.fontSize = Math.max(14, Math.min(30, S.settings.fontSize + d));
    reader.style.fontSize = S.settings.fontSize + 'px'; EAP.saveSettings();
  };
  var hits = [], hitIdx = -1, countEl = h('span', { class: 'muted small', 'aria-live': 'polite' });
  var searchInp = h('input', { type: 'search', placeholder: t('searchInText'), 'aria-label': t('searchInText'),
    oninput: U.debounce(function () {
      var q = U.normAnswer(searchInp.value);
      tokens.forEach(function (tk) { tk.el.classList.remove('hit'); });
      hits = [];
      if (q) {
        var lower = body.toLowerCase(), from = 0, p;
        while ((p = lower.indexOf(q, from)) >= 0 && hits.length < 500) {
          var end = p + q.length;
          tokens.forEach(function (tk, i) { if (tk.i < end && tk.i + tk.w.length > p) { tk.el.classList.add('hit'); if (hits.indexOf(i) < 0) hits.push(i); } });
          from = end;
        }
      }
      hitIdx = hits.length ? 0 : -1;
      countEl.textContent = q ? t('nFound', { n: hits.length }) : '';
      if (hits.length) tokens[hits[0]].el.scrollIntoView({ block: 'center' });
    }, 200),
    onkeydown: function (e) { if (e.key === 'Enter' && hits.length) { hitIdx = (hitIdx + 1) % hits.length; tokens[hits[hitIdx]].el.scrollIntoView({ block: 'center' }); } } });
  var bar = h('div', { class: 'read-bar' },
    h('span', { class: 'lvl lvl-' + (text.level || 'x'), text: text.level || '—' }),
    h('span', { class: 'muted small', text: UI.topicLabel(text.topic) }),
    h('span', { class: 'spacer' }),
    h('div', { class: 'search-box sm' }, icon('search'), searchInp), countEl,
    UI.iconBtn('fontdown', t('fontSmaller'), function () { setFont(-1); }),
    UI.iconBtn('fontup', t('fontBigger'), function () { setFont(1); }));
  var legend = h('div', { class: 'legend', 'aria-hidden': 'true' },
    ['new', 'learning', 'mastered'].map(function (s) { return h('span', { class: 'lg s-' + s, text: UI.statusLabel(s) }); }),
    h('span', { class: 'muted small', text: t('readHelp') }));
  main.appendChild(h('div', { class: 'read-wrap' }, bar, legend, reader, text.source && !text.builtin ? null : h('p', { class: 'muted small src', text: t('source') + ': ' + (text.source || '') + (text.license ? ' · ' + text.license : '') })));
  main.appendChild(panel);

  // restore and remember reading position
  var st = S.textState[text.id] || {};
  requestAnimationFrame(function () {
    var max = main.scrollHeight - main.clientHeight;
    if (st.pos && max > 0) main.scrollTop = st.pos * max;
  });
  main.onscroll = U.debounce(function () {
    var max = main.scrollHeight - main.clientHeight;
    var p = max > 0 ? main.scrollTop / max : 1;
    EAP.saveTextState(text.id, { pos: Math.round(p * 1000) / 1000 });
  }, 300);
  if (main.scrollHeight <= main.clientHeight + 4) EAP.saveTextState(text.id, { pos: 1 });
  UI.cleanup.push(function () { document.body.classList.remove('panel-open'); });
};

// Form to create or edit a meaning (manual translation). Calls cb(savedSense).
UI.senseForm = function (sense, lemma, cb) {
  var f = function (name, val, ph) { return h('input', { type: 'text', name: name, value: val || '', placeholder: ph || '', maxlength: '500' }); };
  var lemmaI = f('lemma', sense ? sense.lemma : lemma);
  var posI = h('select', { name: 'pos' }, ['', 'n', 'v', 'adj', 'adv', 'prep', 'pron', 'conj', 'det', 'num', 'phr', 'aux'].map(function (p) { return h('option', { value: p, text: p ? UI.posLabel(p) : '—', selected: sense ? sense.pos === p : !p }); }));
  var uz = f('uz', sense && sense.uz, t('trUz')), ru = f('ru', sense && sense.ru, t('trRu')), en = f('en', sense && sense.en, t('defEn')), ipa = f('ipa', sense && sense.ipa, 'IPA');
  var asNew = h('input', { type: 'checkbox' });
  var wrap = h('div', { class: 'form sense-form' },
    h('div', { class: 'form-row' }, h('label', {}, h('span', { text: t('word') }), lemmaI), h('label', {}, h('span', { text: t('pos') }), posI)),
    h('label', {}, h('span', { text: t('trUz') }), uz),
    h('label', {}, h('span', { text: t('trRu') }), ru),
    h('label', {}, h('span', { text: t('defEn') }), en),
    h('label', {}, h('span', { text: t('ipaLabel') }), ipa),
    sense ? h('label', { class: 'check' }, asNew, h('span', { text: t('saveAsNewMeaning') })) : null,
    UI.btn(t('save'), { kind: 'primary', onclick: function () {
      var lem = lemmaI.value.trim();
      if (!lem || (!uz.value.trim() && !ru.value.trim())) { UI.toast(t('needTranslation'), 'bad'); return; }
      var id = sense && !asNew.checked && lem.toLowerCase() === sense.lemma.toLowerCase() ? sense.id : 'u:' + lem.toLowerCase() + ':' + U.uid();
      var s = EAP.Data.cleanSense({ id: id, lemma: lem, pos: posI.value, ipa: ipa.value.trim(), uz: uz.value.trim(), ru: ru.value.trim(), en: en.value.trim(), src: 'user' });
      var i = S.senses.findIndex(function (x) { return x.id === s.id; });
      if (i >= 0) S.senses[i] = s; else S.senses.push(s);
      var ops = [{ store: 'senses', op: 'put', value: s }];
      S.cards.forEach(function (c) { if (c.senseId === s.id) { c.uz = s.uz; c.ru = s.ru; c.en = s.en; c.pos = s.pos; c.ipa = s.ipa; ops.push({ store: 'cards', op: 'put', value: c }); } });
      EAP.DB.tx(ops).then(function () { EAP.rebuildDict(); UI.toast(t('saved')); cb(s); });
    } }));
  return wrap;
};
})();
