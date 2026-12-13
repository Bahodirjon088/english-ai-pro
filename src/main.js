/* ENGLISH AI PRO — boot */
(function () {
'use strict';
var EAP = window.EAP, UI = EAP.UI, S = EAP.S, U = EAP.U, t = EAP.t;
var t0 = (window.performance && performance.now) ? performance.now() : 0;

function checkReminder() {
  var st = S.settings;
  if (!st || !st.remindersOn) return;
  var now = U.now();
  var hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  var today = U.today();
  if (hm < st.reminderTime || st.lastReminder === today) return;
  var due = EAP.dueCards().length;
  if (!due) return;
  st.lastReminder = today; EAP.saveSettings();
  var msg = t('reminderMsg', { n: due });
  UI.toast(msg);
  try { if ('Notification' in window && Notification.permission === 'granted') new Notification('ENGLISH AI PRO', { body: msg }); } catch (e) { }
}

function boot() {
  EAP.loadBuiltinDict(document.getElementById('dict-data').textContent);
  EAP.load().then(function () {
    EAP.TTS.init();
    UI.layout();
    window.addEventListener('hashchange', UI.route);
    UI.route();
    document.body.classList.remove('loading');
    EAP.startupMs = Math.round(((window.performance && performance.now) ? performance.now() : 0) - t0);
    window.EAP_READY = true;
    checkReminder(); setInterval(checkReminder, 60000);
    if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', UI.applyTheme); } catch (e) { }
    // Service worker caches the app for offline use when served over http(s). Opened as a local file, the app works without it.
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.EAP_NO_SW && !window.EAPAndroid) {
      try { navigator.serviceWorker.register('sw.js').catch(function () { }); } catch (e) { }
    }
  }).catch(function (e) {
    document.getElementById('app').textContent = 'Error: ' + (e && e.message ? e.message : e);
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
