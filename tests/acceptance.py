"""ENGLISH AI PRO — automated acceptance tests Q-01..Q-09 + scenario 4.1 (Chromium, headless).
Usage: python3 tests/acceptance.py  (serves dist/ on http://localhost:8765)"""
import json, os, sys, time, tempfile, subprocess, urllib.parse
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
BASE = 'http://localhost:8765/'
SHOTS = os.path.join(ROOT, 'shots'); os.makedirs(SHOTS, exist_ok=True)
results = []

def rec(test, ok, detail=''):
    results.append({'test': test, 'ok': bool(ok), 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + test + (' — ' + str(detail) if detail else ''))

def ready(pg):
    pg.wait_for_function('window.EAP_READY === true', timeout=15000)

def fresh(browser, **kw):
    ctx = browser.new_context(bypass_csp=True, accept_downloads=True, locale='uz-UZ', **kw)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    return ctx, pg, errs

def add_word(pg, word_text, occurrence=0):
    pg.locator('.reader .w', has_text=word_text).nth(occurrence).click()
    pg.wait_for_selector('.word-panel.open')
    pg.click('#btn-add-word')
    pg.wait_for_timeout(150)

srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765'], cwd=DIST, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
try:
  with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-sync', '--no-first-run', '--disable-component-update'])

    # ---------- Scenario 4.1 + Q-03 ----------
    ctx, pg, errs = fresh(browser, viewport={'width': 1280, 'height': 800})
    pg.goto(BASE + 'index.html'); ready(pg)
    pg.goto(BASE + 'index.html#/read/t-a1-routine'); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='prepare').first.click()
    pg.wait_for_selector('.word-panel.open')
    panel = pg.inner_text('.word-panel')
    rec('4.1 prepare tarjimasi koʻrsatiladi', 'tayyorlamoq' in panel, panel.split('\n')[0:4])
    pg.click('#btn-add-word'); pg.wait_for_timeout(150)
    pg.locator('.reader .w', has_text='activities').first.click()
    panel = pg.inner_text('.word-panel')
    rec('4.1 activities → activity (lemma) va tarjima', 'activity' in panel and 'mashgʻulot' in panel.replace("'", 'ʻ'), '')
    pg.click('#btn-add-word'); pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(SHOTS, 'desktop_read_panel.png'))
    cards = pg.evaluate('EAP.S.cards.map(c=>({l:c.lemma, s:c.contexts[0].sentence, st:c.status, due:c.due}))')
    rec('Q-03 Kontekst asl jumla bilan saqlanadi', len(cards) == 2 and all(c['s'] == 'I prepare for my daily activities.' for c in cards), cards)
    # duplicate add -> no new card
    pg.locator('.reader .w', has_text='prepare').first.click()
    btn_txt = pg.inner_text('#btn-add-word')
    n = pg.evaluate('EAP.S.cards.length')
    rec('2.3 Dublikat yaratilmaydi', n == 2 and pg.is_disabled('#btn-add-word'), btn_txt)
    pg.reload(); ready(pg); pg.wait_for_selector('.reader .w')
    cls = pg.evaluate("Array.from(document.querySelectorAll('.reader .w')).filter(e=>/prepare|activities/.test(e.textContent)).map(e=>e.className)")
    rec('Q-03 Qayta ochilganda belgi qoladi (sariq=notanish)', all('s-new' in c for c in cls) and len(cls) >= 2, cls)
    # multi-meaning + phrase: "get up"
    pg.locator('.reader .w', has_text='get').first.click()
    ph = pg.locator('.wp-phrases button')
    rec('2.2 Ibora tavsiyasi (get up)', ph.count() > 0 and 'get up' in ph.first.inner_text(), ph.first.inner_text() if ph.count() else '')
    ph.first.click(); pg.wait_for_timeout(100)
    rec('2.2 Ibora tanlanadi', 'oʻrnidan turmoq' in pg.inner_text('.word-panel').replace("o'", 'oʻ'), '')
    pg.click('#btn-add-word'); pg.wait_for_timeout(150)
    # shift-click phrase selection
    pg.locator('.reader .w', has_text='bus').first.click()
    pg.locator('.reader .w', has_text='stop').first.click(modifiers=['Shift'])
    sel = pg.evaluate("Array.from(document.querySelectorAll('.reader .w.sel')).map(e=>e.textContent).join(' ')")
    rec('2.2 Shift bilan ibora tanlash', sel == 'bus stop', sel)
    pg.keyboard.press('Escape')
    # keyboard navigation
    pg.focus('.reader'); start = int(pg.evaluate("document.activeElement.dataset.i"))
    pg.keyboard.press('ArrowRight'); pg.keyboard.press('ArrowRight'); pg.keyboard.press('Enter')
    kw = pg.evaluate("(document.querySelector('.reader .w.sel')||{}).textContent")
    exp = pg.evaluate(f"document.getElementById('w-{start + 2}').textContent")
    pg.keyboard.press('Shift+ArrowRight')
    kw2 = pg.evaluate("Array.from(document.querySelectorAll('.reader .w.sel')).map(e=>e.textContent).join(' ')")
    rec('4.2 Klaviatura bilan soʻz va ibora tanlash (strelka, Enter, Shift)', kw == exp and len(kw2.split()) == 2, f'{kw} / {kw2}')
    pg.keyboard.press('Escape')

    # ---------- practice: flashcard then context (scenario) ----------
    pg.goto(BASE + 'index.html#/practice'); pg.wait_for_selector('#start-session')
    pg.select_option('#src-sel', 'all')
    pg.click('.type-btn[data-type="mixed"]')
    pg.click('#start-session'); pg.wait_for_selector('.ex')
    types = []
    for i in range(12):
        if pg.locator('.results').count(): break
        ty = pg.inner_text('.ex-type'); types.append(ty)
        if pg.locator('#btn-reveal').count():
            pg.click('#btn-reveal'); pg.click('.grade.g2')
        elif pg.locator('input.answer').count():
            # answer correctly using known data
            word = pg.evaluate("""(() => { const it = EAP.Practice.session.items[EAP.Practice.session.idx]; const c = EAP.S.cards.find(x=>x.id===it.cardId);
                if (it.type==='context'){ const ci=EAP.Practice.ctxInfo(c); return ci?ci.form:c.lemma;} return c.lemma; })()""")
            pg.fill('input.answer', word); pg.keyboard.press('Enter'); pg.wait_for_selector('#btn-next'); pg.click('#btn-next')
        elif pg.locator('.option').count():
            right = pg.evaluate("(()=>{const it=EAP.Practice.session.items[EAP.Practice.session.idx];return EAP.primaryTr(EAP.S.cards.find(x=>x.id===it.cardId));})()")
            pg.locator('.option', has_text=right).first.click(); pg.click('#btn-next')
        pg.wait_for_timeout(80)
    pg.screenshot(path=os.path.join(SHOTS, 'desktop_results.png'))
    rec('4.1 Avval kartochka, keyin kontekst mashqi', types[:3] and all(t.lower().startswith(('kartochka', 'flashcard')) for t in types[:3]) and any('kontekst' in t.lower() or 'context' in t.lower() or 'yozma' in t.lower() for t in types[3:]), types)
    cards = pg.evaluate('EAP.S.cards.map(c=>({l:c.lemma, st:c.status, stage:c.stage, due:c.due, prod:c.productiveOk}))')
    today = pg.evaluate('EAP.U.today()'); tomorrow = pg.evaluate('EAP.U.addDays(EAP.U.today(),1)')
    rec('4.1 Natija saqlanadi va sana hisoblanadi (Yaxshi → +1 kun)', all(c['due'] == tomorrow and c['st'] == 'learning' for c in cards), cards)
    pg.goto(BASE + 'index.html#/read/t-a1-routine'); pg.wait_for_selector('.reader .w')
    cls = pg.evaluate("Array.from(document.querySelectorAll('.reader .w')).filter(e=>e.textContent==='prepare').map(e=>e.className)")
    rec('4.1 Matn qayta ochilganda holat saqlanadi (koʻk=oʻrganilmoqda)', all('s-learning' in c for c in cls), cls)
    rec('Konsolda xato yoʻq (stsenariy)', not errs, errs[:3])
    ctx.close()

    # ---------- content enrichment ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html'); ready(pg)
    cov = pg.evaluate("""(() => { const miss = new Set(); let n = 0;
      EAP.S.texts.forEach(t => EAPLemma.tokenize(t.body).forEach(tk => { n++; if (!EAP.dictHas(EAP.lemmaOf(tk.w).toLowerCase())) miss.add(tk.w); }));
      const lv = {}; EAP.S.texts.forEach(t => lv[t.level] = (lv[t.level]||0) + 1);
      const tp = new Set(EAP.S.texts.map(t => t.topic));
      return { texts: EAP.S.texts.length, senses: EAP.S.senseById.size, lemmas: EAP.S.dict.size, tokens: n, miss: [...miss], lv, topics: tp.size }; })()""")
    rec('Kontent: 36 matn, har darajada 6 ta, 9 mavzu', cov['texts'] == 36 and all(v == 6 for v in cov['lv'].values()) and cov['topics'] == 9, cov['lv'])
    rec('Kontent: lugʻat 2000+ maʼno', cov['senses'] >= 2000, f"{cov['senses']} maʼno, {cov['lemmas']} soʻz/ibora")
    rec('Kontent: oʻrnatilgan matnlardagi barcha soʻzlar lugʻatda', not cov['miss'], f"{cov['tokens']} token, topilmagan: {cov['miss'][:10]}")
    pg.wait_for_selector('#wod-add'); w = pg.inner_text('.wod-word b'); pg.click('#wod-add'); pg.wait_for_timeout(200)
    rec('Bosh sahifa: Kun soʻzi lugʻatga qoʻshiladi', pg.evaluate(f"EAP.S.cards.some(c => c.lemma === {json.dumps(w)})"), w)
    pg.goto(BASE + 'index.html#/read/t-a1-city'); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='café').first.click()
    rec('Urgʻuli harfli soʻz (café) bitta token va tarjimasi bor', 'kafe' in pg.inner_text('.word-panel'))
    ctx.close()

    # ---------- Android app bridge (WebView shell) ----------
    ctx, pg, errs = fresh(browser, viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    ctx.add_init_script("""window.__calls = []; window.EAPAndroid = {
      isTtsReady: () => true, speak: (t) => { window.__calls.push(['speak', t]); return true; },
      saveFile: (n, m, c) => { window.__calls.push(['save', n, m, c.length]); } };""")
    pg.goto(BASE + 'index.html#/read/t-a1-routine'); ready(pg); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='breakfast').first.click(); pg.click('.wp-tools button[aria-label="Tinglash"]')
    pg.click('#btn-add-word')
    pg.goto(BASE + 'index.html#/settings'); pg.click('text=Zaxira nusxani saqlash'); pg.wait_for_timeout(200)
    calls = pg.evaluate('window.__calls')
    sw = pg.evaluate("navigator.serviceWorker ? navigator.serviceWorker.getRegistrations().then(r => r.length) : 0")
    rec('Android: talaffuz telefonning TTS orqali', ['speak', 'breakfast'] in calls, calls[:2])
    rec('Android: eksport tizimning "Saqlash" oynasi orqali', any(c[0] == 'save' and c[1].endswith('.json') and c[2] == 'application/json' for c in calls), [c for c in calls if c[0] == 'save'])
    rec('Android: ilova ichida Service Worker roʻyxatdan oʻtmaydi', sw == 0, sw)
    ctx.close()

    # ---------- Q-04 spaced repetition rules ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html'); ready(pg)
    r = pg.evaluate("""(() => {
      const U = EAP.U, mk = () => EAP.newCard({lemma:'x', id:'b:x:1', uz:'x'}, null), d = n => U.addDays(U.today(), n);
      const out = {};
      let c = mk(); out.newDueToday = c.due === U.today();
      EAP.schedule(c, 2); out.goodNew = c.due === d(1) && c.interval === 1;
      EAP.schedule(c, 2); out.good2 = c.interval === 3;
      EAP.schedule(c, 1); out.hardKeeps = c.interval === 3;
      EAP.schedule(c, 3); out.easySkips = c.interval === 14;
      for (let i=0;i<6;i++) EAP.schedule(c, 3); out.max60 = c.interval === 60;
      EAP.schedule(c, 0); out.againTo1 = c.interval === 1 && c.due === d(1) && c.status === 'learning';
      c = mk(); EAP.schedule(c, 3); out.easyNew = c.interval === 3;
      // mastery: 3 separate days + productive exercise
      c = mk();
      EAP.schedule(c, 2, {productiveOk:true}); EAP.schedule(c, 2); const sameDay = c.status;
      U.dayOffset = 1; EAP.schedule(c, 2); const day2 = c.status;
      U.dayOffset = 4; EAP.schedule(c, 2); const day3 = c.status;
      out.mastery = sameDay === 'learning' && day2 === 'learning' && day3 === 'mastered';
      U.dayOffset = 5; EAP.schedule(c, 0); out.lapseBack = c.status === 'learning';
      const c2 = mk(); U.dayOffset = 0; EAP.schedule(c2,2); U.dayOffset=1; EAP.schedule(c2,2); U.dayOffset=2; EAP.schedule(c2,2);
      out.needsProductive = c2.status === 'learning';
      U.dayOffset = 0;
      return out; })()""")
    for k, v in r.items(): rec('Q-04 ' + k, v)
    # due list via UI after simulated time
    pg.evaluate("""(async()=>{ const s=EAP.sensesFor('prepare')[0]; const r=await EAP.addOrMergeCard(s,{textId:'t-a1-routine',title:'My daily routine',sentence:'I prepare for my daily activities.',surface:'prepare'}); EAP.schedule(r.card,2); await EAP.saveCard(r.card); })()""")
    pg.wait_for_timeout(200)
    pg.evaluate('EAP.U.dayOffset = 1'); pg.goto(BASE + 'index.html#/dict/due'); pg.wait_for_timeout(300)
    pg.evaluate('EAP.U.dayOffset = 1; EAP.UI.route()'); pg.wait_for_timeout(200)
    rec('Q-04 Muddati kelgan karta roʻyxatda chiqadi', pg.locator('.card-row').count() == 1 and 'prepare' in pg.inner_text('.card-list'), '')
    # "Bilmayman" re-queues inside the same session
    pg.evaluate('EAP.U.dayOffset = 0')
    pg.evaluate("EAP.Practice.start({source:'all', type:'flashcard', count:0, dir:'en'})"); pg.wait_for_selector('#btn-reveal')
    before = pg.evaluate('EAP.Practice.session.items.length')
    pg.click('#btn-reveal'); pg.click('.grade.g0')
    after = pg.evaluate('EAP.Practice.session.items.length')
    rec('Q-04 “Bilmayman” joriy mashqda qaytariladi', after == before + 1, f'{before}->{after}')
    ctx.close()

    # ---------- Q-02 import: manual text + TXT, apostrophes, phrases ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html#/texts'); ready(pg)
    tmp = os.path.join(tempfile.gettempdir(), 'my_story.txt')
    open(tmp, 'w', encoding='utf-8').write("Children's books don't look flabbergasted.\r\nI'm going to look for the rock'n'roll CD’s cover.\n\nA well-known author can't stop writing.")
    pg.click('text=Yangi matn')
    with pg.expect_file_chooser() as fc: pg.click('text=TXT fayldan yuklash')
    fc.value.set_files(tmp)
    pg.wait_for_timeout(200)
    pg.click('.modal-foot .btn.primary'); pg.wait_for_selector('.reader .w')
    toks = pg.evaluate("Array.from(document.querySelectorAll('.reader .w')).map(e=>e.textContent)")
    want = ["Children's", "don't", "I'm", "rock'n'roll", "CD’s", "well-known", "can't"]
    rec('Q-02 TXT import va apostrofli soʻzlar bitta token', all(w in toks for w in want), [w for w in want if w not in toks] or 'hammasi topildi')
    pg.locator('.reader .w', has_text="don't").first.click()
    rec("Q-02 don't → do (lemma)", 'do' in pg.inner_text('.wp-head'), pg.inner_text('.wp-head').split('\n')[:3])
    pg.locator('.reader .w', has_text='look').nth(1).click()
    ph = pg.locator('.wp-phrases button')
    rec('Q-02 Ibora (look for) topiladi', ph.count() > 0 and 'look for' in ph.all_inner_texts(), ph.all_inner_texts())
    # manual entry for unknown word
    pg.locator('.reader .w', has_text='flabbergasted').first.click()
    nf = pg.locator('.word-panel .notice').count()
    pg.fill('.sense-form input[name=uz]', 'zerikarli'); pg.fill('.sense-form input[name=ru]', 'скучный')
    pg.click('.sense-form .btn.primary'); pg.wait_for_timeout(250)
    rec('2.2 Topilmagan soʻzga qoʻlda tarjima', nf == 1 and pg.evaluate("EAP.S.cards.some(c=>c.lemma==='flabbergasted' && c.uz==='zerikarli')"), '')
    # manual typed text
    pg.goto(BASE + 'index.html#/texts'); pg.click('text=Yangi matn')
    pg.fill('.modal input[type=text]', 'Typed text'); pg.fill('.modal textarea', "We'll see the children’s garden.")
    pg.click('.modal-foot .btn.primary'); pg.wait_for_selector('.reader .w')
    toks = pg.evaluate("Array.from(document.querySelectorAll('.reader .w')).map(e=>e.textContent)")
    rec('Q-02 Qoʻlda kiritilgan matn saqlanadi', "We'll" in toks and 'children’s' in toks and pg.evaluate("EAP.S.userTexts.length") == 2, toks)
    pg.reload(); ready(pg)
    rec('Q-02 Matnlar qayta yuklashdan keyin saqlanib qoladi', pg.evaluate("EAP.S.userTexts.length") == 2)
    ctx.close()

    # ---------- Q-05 persistence + backup/restore + merge ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html'); ready(pg)
    pg.goto(BASE + 'index.html#/read/t-b1-language'); pg.wait_for_selector('.reader .w')
    for w in ['difficult', 'useful', 'grammar']: add_word(pg, w)
    pg.evaluate("(async()=>{const c=EAP.S.cards[0]; EAP.schedule(c,2,{productiveOk:true}); await EAP.saveCard(c); await EAP.logReview({cardId:c.id,type:'writing',answer:'x',grade:2,correct:true,ms:900});})()")
    pg.wait_for_timeout(200)
    ctx_pages_close = None
    pg.close(); pg = ctx.new_page(); pg.goto(BASE + 'index.html'); ready(pg)
    n = pg.evaluate('EAP.S.cards.length'); nr = pg.evaluate('EAP.S.reviews.length')
    rec('Q-05 Ilova yopib ochilganda natija yoʻqolmaydi', n == 3 and nr == 1, f'cards={n}, reviews={nr}')
    pg.goto(BASE + 'index.html#/settings'); pg.wait_for_selector('text=Zaxira nusxani saqlash')
    with pg.expect_download() as dl: pg.click('text=Zaxira nusxani saqlash')
    bpath = os.path.join(tempfile.gettempdir(), 'backup.json'); dl.value.save_as(bpath)
    bk = json.load(open(bpath, encoding='utf-8'))
    rec('5. Zaxira faylida sxema versiyasi', bk.get('schemaVersion') == 1 and len(bk['data']['cards']) == 3)
    pg.on('dialog', lambda d: d.accept())
    pg.click('text=Barcha maʼlumotlarni oʻchirish'); pg.click('.modal-foot .btn.danger'); pg.wait_for_timeout(300)
    rec('Sozlamalar: maʼlumotlarni oʻchirish', pg.evaluate('EAP.S.cards.length') == 0)
    pg.goto(BASE + 'index.html#/settings'); pg.wait_for_selector('text=Zaxiradan tiklash')
    with pg.expect_file_chooser() as fc: pg.click('text=Zaxiradan tiklash')
    fc.value.set_files(bpath); pg.wait_for_selector('.modal'); pg.click('.modal-foot .btn.primary'); pg.wait_for_timeout(400)
    st = pg.evaluate("({n:EAP.S.cards.length, r:EAP.S.reviews.length, stage:EAP.S.cards.map(c=>c.stage).sort().join(',')})")
    rec('Q-05 Zaxira fayli orqali tiklanadi', st['n'] == 3 and st['r'] == 1 and '0' in st['stage'], st)
    # import the same file again -> merged, no duplicates
    with pg.expect_file_chooser() as fc: pg.click('text=Zaxiradan tiklash')
    fc.value.set_files(bpath); pg.wait_for_selector('.modal'); q = pg.inner_text('.modal-body'); pg.click('.modal-foot .btn.primary'); pg.wait_for_timeout(400)
    rec('5. Dublikatlar birlashtiriladi', pg.evaluate('EAP.S.cards.length') == 3 and pg.evaluate('EAP.S.reviews.length') == 1, q)
    # broken file -> nothing changes
    bad = os.path.join(tempfile.gettempdir(), 'bad.json')
    broken = json.loads(json.dumps(bk)); broken['data']['cards'].append({'lemma': ''})
    json.dump(broken, open(bad, 'w'))
    with pg.expect_file_chooser() as fc: pg.click('text=Zaxiradan tiklash')
    fc.value.set_files(bad); pg.wait_for_timeout(300)
    rec('5. Xato import bekor qilinadi (hech narsa oʻzgarmaydi)', pg.locator('.modal').count() == 0 and pg.evaluate('EAP.S.cards.length') == 3, pg.inner_text('#toast'))
    future = json.loads(json.dumps(bk)); future['schemaVersion'] = 99; json.dump(future, open(bad, 'w'))
    with pg.expect_file_chooser() as fc: pg.click('text=Zaxiradan tiklash')
    fc.value.set_files(bad); pg.wait_for_timeout(300)
    rec('5. Notoʻgʻri sxema versiyasi rad etiladi', pg.locator('.modal').count() == 0, '')
    # CSV / JSON export + import of words
    pg.goto(BASE + 'index.html#/dict'); pg.wait_for_selector('.card-row')
    with pg.expect_download() as dl: pg.click('button[title="CSV formatda eksport"]')
    cpath = os.path.join(tempfile.gettempdir(), 'w.csv'); dl.value.save_as(cpath)
    csv = open(cpath, encoding='utf-8-sig').read()
    rec('2.3 CSV eksport', csv.startswith('lemma,pos,ipa,uz,ru,en') and 'difficult' in csv, csv.split('\n')[1][:80])
    open(cpath, 'a', encoding='utf-8').write('\nserendipity,n,,tasodifiy omad,счастливая случайность,a lucky accident,,,new,-1,,\n')
    with pg.expect_file_chooser() as fc: pg.click('text=Import')
    fc.value.set_files(cpath); pg.wait_for_selector('.modal'); q = pg.inner_text('.modal-body'); pg.click('.modal-foot .btn.primary'); pg.wait_for_timeout(300)
    rec('2.3 CSV import (1 yangi, 3 birlashtirildi)', pg.evaluate('EAP.S.cards.length') == 4, q)
    pg.goto(BASE + 'index.html#/settings'); pg.wait_for_selector('text=Kontent paketini import qilish')
    with pg.expect_file_chooser() as fc: pg.click('text=Kontent paketini import qilish')
    fc.value.set_files(os.path.join(ROOT, 'content-packs', 'example-pack.json')); pg.wait_for_selector('.modal'); pg.click('.modal-foot .btn.primary'); pg.wait_for_timeout(300)
    pk = pg.evaluate("({t:!!EAP.getText('pack1-weather'), w:EAP.sensesFor('sunny').length + EAP.sensesFor('umbrella').length - 1, c:EAP.S.cards.length, r:EAP.S.reviews.length})")
    rec('5. Kontent paketi bilan yangilash (lugʻat va tarix saqlanadi)', pk['t'] and pk['w'] == 1 and pk['c'] == 4 and pk['r'] == 1, pk)
    ctx.close()

    # ---------- Q-06 interface languages ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html#/read/t-a1-routine'); ready(pg); pg.wait_for_selector('.reader .w')
    add_word(pg, 'breakfast')
    snap = pg.evaluate('JSON.stringify(EAP.S.cards)')
    navs = {}
    for lang, label in [('ru', 'Русский'), ('en', 'English'), ('uz', "O'zbekcha")]:
        pg.goto(BASE + 'index.html#/settings'); pg.click(f'.seg button:has-text("{label}")'); pg.wait_for_timeout(200)
        navs[lang] = pg.evaluate("Array.from(document.querySelectorAll('.side-link span:not(.ic)')).map(e=>e.textContent).join('|')")
    same = pg.evaluate('JSON.stringify(EAP.S.cards)') == snap
    rec('Q-06 Uch tilda interfeys almashadi', navs['ru'].startswith('Главная') and navs['en'].startswith('Home') and navs['uz'].startswith('Bosh sahifa'), navs)
    rec('Q-06 Kartalar va natijalar oʻzgarmaydi', same)
    pg.goto(BASE + 'index.html#/read/t-a1-routine'); pg.wait_for_selector('.reader')
    rec('Q-06 Oʻquv matni asl holida (inglizcha) qoladi', 'I get up at seven' in pg.inner_text('.reader'))
    ctx.close()

    # ---------- Q-07 responsive ----------
    over = []
    for vw, vh, name in [(360, 740, 'phone'), (768, 1024, 'tablet'), (1280, 800, 'desktop'), (1920, 1080, 'wide')]:
        ctx, pg, errs = fresh(browser, viewport={'width': vw, 'height': vh}, is_mobile=vw < 800, has_touch=vw < 800)
        pg.goto(BASE + 'index.html#/read/t-b2-sleep'); ready(pg); pg.wait_for_selector('.reader .w')
        pg.locator('.reader .w', has_text='essential').first.click(); pg.click('#btn-add-word')
        pg.locator('.reader .w', has_text='appetite').first.click(); pg.click('#btn-add-word')
        pg.evaluate("(async()=>{for(const c of EAP.S.cards){await EAP.logReview({cardId:c.id,type:'choice',answer:'',grade:2,correct:true,ms:1});}})()")
        for scr in ['home', 'texts', 'read/t-b2-sleep', 'dict', 'practice', 'stats', 'settings']:
            pg.goto(BASE + 'index.html#/' + scr); pg.wait_for_timeout(250)
            if scr.startswith('read'):
                pg.locator('.reader .w', has_text='essential').first.click(); pg.wait_for_timeout(100)
            o = pg.evaluate("""(() => { const m=document.getElementById('main'); const bad=[];
               if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('doc');
               if (m.scrollWidth > m.clientWidth + 1) bad.push('main '+m.scrollWidth+'>'+m.clientWidth);
               document.querySelectorAll('button, .btn, td, th').forEach(e=>{ if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow!=='hidden') bad.push((e.textContent||'').trim().slice(0,20)); });
               return bad; })()""")
            if o: over.append(f'{name}/{scr}: {o[:3]}')
            if name in ('phone', 'desktop') and scr in ('home', 'read/t-b2-sleep', 'dict', 'stats'):
                pg.screenshot(path=os.path.join(SHOTS, f'{name}_{scr.replace("/", "_")}.png'))
        pg.goto(BASE + 'index.html#/practice'); pg.wait_for_selector('#start-session')
        pg.select_option('#src-sel', 'all'); pg.click('.type-btn[data-type="choice"]'); pg.click('#start-session'); pg.wait_for_selector('.option')
        o = pg.evaluate("document.getElementById('main').scrollWidth > document.getElementById('main').clientWidth + 1")
        if o: over.append(f'{name}/session')
        if name == 'phone': pg.screenshot(path=os.path.join(SHOTS, 'phone_session.png'))
        nav_ok = pg.is_visible('.bottomnav') if vw < 900 else pg.is_visible('.sidebar')
        if not nav_ok: over.append(f'{name}: nav')
        ctx.close()
    rec('Q-07 Telefon/planshet/kompyuterda kesilish yoʻq; pastki/yon navigatsiya', not over, over or '4 oʻlcham × 8 ekran')

    # ---------- Q-08 performance ----------
    ctx, pg, errs = fresh(browser)
    t0 = time.time(); pg.goto(BASE + 'index.html'); ready(pg); load = (time.time() - t0) * 1000
    st_ms = pg.evaluate('EAP.startupMs')
    perf = pg.evaluate("""(() => {
      const S = EAP.S, base = S.senses.length;
      const syl = ['ka','lo','mi','ne','su','ta','ri','po','ve','dex','tron','bal','fen','gor','mul'];
      for (let i = 0; i < 10000; i++) { let w=''; let n=i; for(let k=0;k<3;k++){ w+=syl[n%15]; n=Math.floor(n/15)+k*7; } w += i;
        S.senses.push({id:'u:'+w+':1', lemma:w, pos:'n', ipa:'', uz:'soʻz '+i, ru:'слово '+i, en:'synthetic '+i, src:'test'}); }
      let t = performance.now(); EAP.rebuildDict(); const build = performance.now() - t;
      const qs = ['ka','prep','tron','soʻz 99','слово 5000','zzz','mulmul','activity','a','learn'];
      const times = qs.map(q => { const s = performance.now(); const r = EAP.searchDict(q, 50); return [q, +(performance.now()-s).toFixed(2), r.length]; });
      t = performance.now(); for (let i=0;i<1000;i++) EAP.lemmaOf('activities'); const lem = (performance.now()-t)/1000;
      return { entries: S.senseById.size, build: +build.toFixed(1), times, worst: Math.max(...times.map(x=>x[1])), lemma: +lem.toFixed(4) };
    })()""")
    rec('Q-08 10 000+ birlikli bazada qidiruv ≤ 300 ms', perf['entries'] >= 10000 and perf['worst'] <= 300, f"{perf['entries']} birlik, eng sekin qidiruv {perf['worst']} ms, indeks {perf['build']} ms")
    rec('Q-08 Ishga tushish ≤ 3 s', st_ms is not None and load < 3000, f'yuklash {load:.0f} ms, ilova init {st_ms} ms')
    pg.goto(BASE + 'index.html#/dict'); pg.click('.seg button:has-text("Oflayn")'); pg.fill('input[type=search]', 'tron'); pg.wait_for_timeout(300)
    rec('Q-08 UI qidiruvi (10 000+ bazada)', pg.locator('.card-row').count() > 0, pg.inner_text('#main p.muted.small'))
    ctx.close()

    # ---------- Q-09 privacy: no external requests (CSP active), malicious import ----------
    ctx = browser.new_context(accept_downloads=True)  # CSP NOT bypassed here
    pg = ctx.new_page(); reqs = []; perr = []
    pg.on('request', lambda r: reqs.append(r.url))
    pg.on('pageerror', lambda e: perr.append(str(e)))
    pg.goto(BASE + 'index.html'); pg.wait_for_selector('.sidebar')
    pg.goto(BASE + 'index.html#/read/t-a2-market'); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='market').first.click(); pg.click('#btn-add-word')
    pg.locator('.reader .w', has_text='seller').first.click(); pg.click('#btn-add-word')
    pg.goto(BASE + 'index.html#/practice'); pg.select_option('#src-sel', 'all'); pg.click('#start-session'); pg.wait_for_selector('.ex')
    ext = [u for u in reqs if not u.startswith(BASE) and not u.startswith('data:') and not u.startswith('blob:')]
    rec('Q-09 Asosiy oʻquv siklida tashqi tarmoq soʻrovlari yoʻq', not ext, ext or f'{len(reqs)} ta soʻrov, hammasi localhost')
    mal = {'app': 'ENGLISH AI PRO', 'type': 'backup', 'schemaVersion': 1, 'data': {
        'cards': [{'lemma': '<img src=x onerror="window.__pwned=1">', 'uz': '<script>window.__pwned=2</script>', 'senseId': 'u:evil', '__proto__': {'polluted': 1}, 'contexts': [{'sentence': '<svg onload="window.__pwned=3">', 'textId': 'x'}]}],
        'texts': [{'title': '<b onmouseover=alert(1)>T</b>', 'body': '<script>window.__pwned=4</script> javascript:alert(1)'}]}}
    mpath = os.path.join(tempfile.gettempdir(), 'mal.json'); open(mpath, 'w').write(json.dumps(mal).replace('"__proto__"', '"__proto__"'))
    pg.goto(BASE + 'index.html#/settings'); pg.wait_for_selector('text=Zaxiradan tiklash')
    with pg.expect_file_chooser() as fc: pg.click('text=Zaxiradan tiklash')
    fc.value.set_files(mpath); pg.wait_for_selector('.modal'); pg.click('.modal-foot .btn.primary'); pg.wait_for_timeout(300)
    pg.goto(BASE + 'index.html#/dict'); pg.wait_for_timeout(300)
    pg.goto(BASE + 'index.html#/texts'); pg.wait_for_timeout(200)
    pg.locator('.text-link', has_text='<b').first.click(); pg.wait_for_timeout(300)
    pw = pg.evaluate('window.__pwned'); pol = pg.evaluate('({}).polluted')
    shown = pg.inner_text('#main')
    rec('Q-09 Zararli import kod sifatida bajarilmaydi', pw is None and pol is None and '<script>' in shown, f'pwned={pw}, polluted={pol}')
    ctx.close()

    # ---------- Q-01 offline (PWA via service worker + local file) ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html'); ready(pg)
    pg.wait_for_function('navigator.serviceWorker && navigator.serviceWorker.controller !== null || (location.reload(), false)', timeout=15000) if False else None
    pg.evaluate('navigator.serviceWorker.ready'); pg.reload(); ready(pg)
    ctl = pg.evaluate('!!navigator.serviceWorker.controller')
    ctx.set_offline(True)
    pg.reload(); ready(pg)
    pg.goto(BASE + 'index.html#/read/t-a2-samarkand'); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='journey').first.click(); tr_ok = 'sayohat' in pg.inner_text('.word-panel'); pg.click('#btn-add-word')
    pg.evaluate("EAP.Practice.start({source:'all', type:'flashcard', count:0})"); pg.wait_for_selector('#btn-reveal'); pg.click('#btn-reveal'); pg.click('.grade.g2'); pg.wait_for_timeout(200)
    off = pg.evaluate("({c:EAP.S.cards.length, r:EAP.S.reviews.length, online:navigator.onLine})")
    rec('Q-01 Internet oʻchiq (PWA): matn, tarjima, saqlash, mashq', ctl and tr_ok and off['c'] == 1 and off['r'] == 1 and off['online'] is False, off)
    ctx.close()
    ctx, pg, errs = fresh(browser)
    ctx.set_offline(True)
    pg.goto('file://' + os.path.join(DIST, 'index.html') + '#/read/t-a1-school'); ready(pg); pg.wait_for_selector('.reader .w')
    pg.locator('.reader .w', has_text='favourite').first.click(); tr_ok = 'sevimli' in pg.inner_text('.word-panel'); pg.click('#btn-add-word')
    pg.evaluate("EAP.Practice.start({source:'all', type:'choice', count:0})"); pg.wait_for_selector('.option')
    pg.reload(); ready(pg)
    rec('Q-01 Mahalliy fayl (internetsiz birinchi ishga tushirish)', tr_ok and pg.evaluate('EAP.S.cards.length') == 1, 'storage=' + ('memory' if pg.evaluate('EAP.DB.memory') else 'IndexedDB'))
    ctx.close()

    # ---------- all 7 exercise types run without errors ----------
    ctx, pg, errs = fresh(browser)
    pg.goto(BASE + 'index.html#/read/t-a2-market'); ready(pg); pg.wait_for_selector('.reader .w')
    for w in ['market', 'busy', 'fresh', 'expensive', 'heavy']: add_word(pg, w)
    done = []
    for ty in ['flashcard', 'choice', 'writing', 'context', 'matching', 'listening', 'reread']:
        pg.evaluate(f"EAP.Practice.start({{source:'all', type:'{ty}', count:0}})"); pg.wait_for_selector('.ex')
        pg.screenshot(path=os.path.join(SHOTS, f'ex_{ty}.png'))
        for i in range(30):
            if pg.locator('.results').count(): break
            if pg.locator('#btn-reveal').count(): pg.click('#btn-reveal'); pg.click('.grade.g2')
            elif pg.locator('.option:not([disabled])').count(): pg.locator('.option').first.click(); pg.click('#btn-next')
            elif pg.locator('input.answer:not([disabled])').count(): pg.fill('input.answer', 'wrng'); pg.keyboard.press('Enter'); pg.click('#btn-next')
            elif pg.locator('.mbtn:not([disabled])').count():
                ids = pg.evaluate("Array.from(document.querySelectorAll('.mcol:first-child .mbtn:not([disabled])')).map(b=>b.dataset.id)")
                for cid in ids:
                    pg.click(f'.mcol:first-child .mbtn[data-id="{cid}"]'); pg.click(f'.mcol:last-child .mbtn[data-id="{cid}"]')
                pg.click('.feedback .btn')
            elif pg.locator('.reader.rr').count():
                if pg.locator('.target').count(): pg.locator('.target').first.click()
                pg.click('text=Oʻqishni yakunlash'); pg.click('.feedback .btn')
            elif pg.locator('#btn-next').count(): pg.click('#btn-next')
            pg.wait_for_timeout(50)
        done.append(ty + ('✓' if pg.locator('.results').count() else '✗'))
    pg.goto(BASE + 'index.html#/stats'); pg.wait_for_timeout(300); pg.screenshot(path=os.path.join(SHOTS, 'desktop_stats_filled.png'), full_page=True)
    rec('3. Barcha 7 mashq turi oxirigacha bajariladi', all(d.endswith('✓') for d in done) and not errs, (done, errs[:2]))
    diff_ok = pg.evaluate("JSON.stringify(EAP.U.diff('prepear','prepare').map(x=>x.t))")
    rec('3. Yozma mashqda xato harflar koʻrsatiladi', 'extra' in diff_ok and 'missing' in diff_ok, diff_ok)
    dis = pg.evaluate("(()=>{const c=EAP.S.cards[0]; let ok=true; for(let i=0;i<50;i++){const d=EAP.Practice.distractors(c,3); const all=[EAP.primaryTr(c)].concat(d).map(EAP.U.normAnswer); if(new Set(all).size!==4) ok=false;} return ok;})()")
    rec('3. Variantli testda chalgʻituvchilar takrorlanmaydi', dis)
    ctx.close()
    browser.close()
finally:
    srv.terminate()

json.dump(results, open(os.path.join(ROOT, 'tests', 'results.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
fails = [r for r in results if not r['ok']]
print('\n%d/%d passed' % (len(results) - len(fails), len(results)))
sys.exit(1 if fails else 0)
