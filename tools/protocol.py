import json, os, datetime, platform, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
res = json.load(open(os.path.join(ROOT, 'tests', 'results.json'), encoding='utf-8'))
try: chrome = subprocess.check_output(['/usr/bin/google-chrome', '--version'], text=True).strip()
except Exception: chrome = 'Chrome'
ok = sum(r['ok'] for r in res)
L = ['# ENGLISH AI PRO — Sinov protokoli (avtomatik qabul sinovlari)', '',
     f'- Sana: {datetime.date.today().isoformat()}',
     f'- Muhit: {platform.system()} {platform.machine()}, {chrome} (headless), Playwright',
     '- Distributiv: `dist/` (http://localhost va file:// orqali)',
     f'- Natija: **{ok} / {len(res)} sinov o\'tdi**', '',
     '| # | Sinov | Natija | Tafsilot |', '|---|---|---|---|']
for i, r in enumerate(res, 1):
    d = r['detail'] if isinstance(r['detail'], str) else json.dumps(r['detail'], ensure_ascii=False)
    d = d.replace('|', '\\|').replace('\n', ' ')
    if len(d) > 160: d = d[:157] + '…'
    L.append(f"| {i} | {r['test']} | {'✅ PASS' if r['ok'] else '❌ FAIL'} | {d} |")
L += ['', '## Qamrov', '',
      '- **Q-01 Oflayn**: PWA Service Worker orqali keshlangandan so\'ng tarmoq o\'chirildi; mahalliy fayl (`file://`) internetsiz birinchi marta ochildi.',
      '- **Q-07 Moslashuv**: 360×740 (telefon), 768×1024 (planshet), 1280×800 va 1920×1080 (kompyuter) — 8 ekran, gorizontal kesilish tekshirildi. Skrinshotlar: `shots/`.',
      '- **Q-08 Unumdorlik**: bazaga 10 000 sintetik birlik qo\'shildi (jami 10 700+), 10 xil so\'rov o\'lchandi.',
      '- **Q-09 Maxfiylik**: CSP yoqilgan holda barcha so\'rovlar yozib olindi; zararli zaxira faylida HTML/JS va `__proto__` sinab ko\'rildi.', '',
      '## Hali bajarilmagan sinovlar (topshirish dalolatnomasi uchun)', '',
      'TZ 6.1 bo\'yicha sinovlar Android, iOS, Windows, macOS va qo\'llab-quvvatlanadigan brauzerlarda alohida bajarilishi kerak. Ushbu protokol Linux + Chromium muhitida bajarildi. Real qurilmalar (OS versiyalari, Safari/WebKit, Firefox) va native paketlar sinovi buyurtmachi bilan kelishilgan qurilmalarda o\'tkazilishi va dalolatnomaga yozilishi kerak.', '',
      '## Aniqlangan cheklovlar', '',
      '1. O\'rnatilgan kontent: 2 312 ma\'no va 36 matn (TZ maqsadi 10 000 / 300 — 2-bosqich, tahririy tekshiruv va litsenziya bilan kontent paketi sifatida).',
      '2. Lemmatizator qoidaviy: noto\'g\'ri fe\'llarning asosiy qismi va qo\'shimchalar qamrab olingan; kam uchraydigan shakllarda qo\'lda tahrir kerak bo\'lishi mumkin.',
      '3. Talaffuz: paketlangan audio yo\'q. Qurilmadagi oflayn TTS ovozi ishlatiladi (Windows, macOS, iOS, Android odatda bor); bo\'lmasa IPA. Onlayn ovozlar sukut bo\'yicha o\'chiq.',
      '4. Eslatmalar faqat ilova ochiq bo\'lganda ishlaydi.',
      '5. DOCX/PDF import, generativ AI, kamera, ovozli suhbat — keyingi bosqichlar.',
      '6. Android APK shu muhitda yig\'ilmagan (Android SDK yo\'q): MainActivity.java Android API stub\'lariga qarshi kompilyatsiya qilib tekshirildi, JS ko\'prik (TTS, saqlash) brauzerda soxta ko\'prik bilan sinaldi. APK GitHub Actions\'da yig\'iladi; real Android qurilmada sinov hali o\'tkazilmagan. Electron paketlari ham yig\'ilmagan.',
      '7. Sinov muhitida (headless Chromium) TTS ovozi yo\'q — "Tinglab yozish" IPA rejimida sinaldi.']
open(os.path.join(ROOT, 'docs', 'TEST_PROTOCOL.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('protocol written', ok, len(res))
