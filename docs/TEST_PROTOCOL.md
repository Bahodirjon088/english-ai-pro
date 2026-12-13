# ENGLISH AI PRO — Sinov protokoli (avtomatik qabul sinovlari)

- Sana: 2026-12-13
- Muhit: Linux x86_64, Google Chrome for Testing 158.0.8127.107 (headless), Playwright
- Distributiv: `dist/` (http://localhost va file:// orqali)
- Natija: **64 / 64 sinov o'tdi**

| # | Sinov | Natija | Tafsilot |
|---|---|---|---|
| 1 | 4.1 prepare tarjimasi koʻrsatiladi | ✅ PASS | ["prepare", "feʼl", "/prɪˈpeə/", "Iborani kengaytirish:"] |
| 2 | 4.1 activities → activity (lemma) va tarjima | ✅ PASS |  |
| 3 | Q-03 Kontekst asl jumla bilan saqlanadi | ✅ PASS | [{"l": "prepare", "s": "I prepare for my daily activities.", "st": "new", "due": "2026-12-13"}, {"l": "activity", "s": "I prepare for my daily activities.", … |
| 4 | 2.3 Dublikat yaratilmaydi | ✅ PASS | Lugʻatda bor |
| 5 | Q-03 Qayta ochilganda belgi qoladi (sariq=notanish) | ✅ PASS | ["w s-new", "w s-new"] |
| 6 | 2.2 Ibora tavsiyasi (get up) | ✅ PASS | get up |
| 7 | 2.2 Ibora tanlanadi | ✅ PASS |  |
| 8 | 2.2 Shift bilan ibora tanlash | ✅ PASS | bus stop |
| 9 | 4.2 Klaviatura bilan soʻz va ibora tanlash (strelka, Enter, Shift) | ✅ PASS | the / the evening |
| 10 | 4.1 Avval kartochka, keyin kontekst mashqi | ✅ PASS | ["KARTOCHKA", "KARTOCHKA", "KARTOCHKA", "KONTEKST MASHQI", "KONTEKST MASHQI", "KONTEKST MASHQI"] |
| 11 | 4.1 Natija saqlanadi va sana hisoblanadi (Yaxshi → +1 kun) | ✅ PASS | [{"l": "prepare", "st": "learning", "stage": 0, "due": "2026-12-14", "prod": true}, {"l": "activity", "st": "learning", "stage": 0, "due": "2026-12-14", "pro… |
| 12 | 4.1 Matn qayta ochilganda holat saqlanadi (koʻk=oʻrganilmoqda) | ✅ PASS | ["w s-learning"] |
| 13 | Konsolda xato yoʻq (stsenariy) | ✅ PASS | [] |
| 14 | Kontent: 36 matn, har darajada 6 ta, 9 mavzu | ✅ PASS | {"A1": 6, "A2": 6, "B1": 6, "B2": 6, "C1": 6, "C2": 6} |
| 15 | Kontent: lugʻat 2000+ maʼno | ✅ PASS | 2312 maʼno, 2273 soʻz/ibora |
| 16 | Kontent: oʻrnatilgan matnlardagi barcha soʻzlar lugʻatda | ✅ PASS | 3950 token, topilmagan: [] |
| 17 | Bosh sahifa: Kun soʻzi lugʻatga qoʻshiladi | ✅ PASS | skirt |
| 18 | Urgʻuli harfli soʻz (café) bitta token va tarjimasi bor | ✅ PASS |  |
| 19 | Android: talaffuz telefonning TTS orqali | ✅ PASS | [["speak", "breakfast"], ["save", "english-ai-pro-backup-2026-12-13.json", "application/json", 1363]] |
| 20 | Android: eksport tizimning "Saqlash" oynasi orqali | ✅ PASS | [["save", "english-ai-pro-backup-2026-12-13.json", "application/json", 1363]] |
| 21 | Android: ilova ichida Service Worker roʻyxatdan oʻtmaydi | ✅ PASS | 0 |
| 22 | Q-04 newDueToday | ✅ PASS |  |
| 23 | Q-04 goodNew | ✅ PASS |  |
| 24 | Q-04 good2 | ✅ PASS |  |
| 25 | Q-04 hardKeeps | ✅ PASS |  |
| 26 | Q-04 easySkips | ✅ PASS |  |
| 27 | Q-04 max60 | ✅ PASS |  |
| 28 | Q-04 againTo1 | ✅ PASS |  |
| 29 | Q-04 easyNew | ✅ PASS |  |
| 30 | Q-04 mastery | ✅ PASS |  |
| 31 | Q-04 lapseBack | ✅ PASS |  |
| 32 | Q-04 needsProductive | ✅ PASS |  |
| 33 | Q-04 Muddati kelgan karta roʻyxatda chiqadi | ✅ PASS |  |
| 34 | Q-04 “Bilmayman” joriy mashqda qaytariladi | ✅ PASS | 1->2 |
| 35 | Q-02 TXT import va apostrofli soʻzlar bitta token | ✅ PASS | hammasi topildi |
| 36 | Q-02 don't → do (lemma) | ✅ PASS | ["don't", "Boshlangʻich shakl: do", "feʼl"] |
| 37 | Q-02 Ibora (look for) topiladi | ✅ PASS | ["look for"] |
| 38 | 2.2 Topilmagan soʻzga qoʻlda tarjima | ✅ PASS |  |
| 39 | Q-02 Qoʻlda kiritilgan matn saqlanadi | ✅ PASS | ["We'll", "see", "the", "children’s", "garden"] |
| 40 | Q-02 Matnlar qayta yuklashdan keyin saqlanib qoladi | ✅ PASS |  |
| 41 | Q-05 Ilova yopib ochilganda natija yoʻqolmaydi | ✅ PASS | cards=3, reviews=1 |
| 42 | 5. Zaxira faylida sxema versiyasi | ✅ PASS |  |
| 43 | Sozlamalar: maʼlumotlarni oʻchirish | ✅ PASS |  |
| 44 | Q-05 Zaxira fayli orqali tiklanadi | ✅ PASS | {"n": 3, "r": 1, "stage": "-1,-1,0"} |
| 45 | 5. Dublikatlar birlashtiriladi | ✅ PASS | Kartalar: 3 (yangi 0, birlashtiriladi 3), yangi javoblar: 0, matnlar: 0. Tiklansinmi? |
| 46 | 5. Xato import bekor qilinadi (hech narsa oʻzgarmaydi) | ✅ PASS | Maʼlumotlar oʻchirildi Import yakunlandi Import yakunlandi Import bekor qilindi: Karta maʼlumoti notoʻgʻri (3) |
| 47 | 5. Notoʻgʻri sxema versiyasi rad etiladi | ✅ PASS |  |
| 48 | 2.3 CSV eksport | ✅ PASS | difficult,adj,ˈdɪfɪkəlt,qiyin,трудный,not easy,"Learning a new language can be d |
| 49 | 2.3 CSV import (1 yangi, 3 birlashtirildi) | ✅ PASS | Fayldagi kartalar: 4. Yangi: 1, mavjudlariga birlashtiriladi: 3. Davom etilsinmi? |
| 50 | 5. Kontent paketi bilan yangilash (lugʻat va tarix saqlanadi) | ✅ PASS | {"t": true, "w": 1, "c": 4, "r": 1} |
| 51 | Q-06 Uch tilda interfeys almashadi | ✅ PASS | {"ru": "Главная\|Тексты\|Мой словарь\|Тренировка\|Статистика\|Настройки", "en": "Home\|Texts\|My dictionary\|Practice\|Statistics\|Settings", "uz": "Bosh sah… |
| 52 | Q-06 Kartalar va natijalar oʻzgarmaydi | ✅ PASS |  |
| 53 | Q-06 Oʻquv matni asl holida (inglizcha) qoladi | ✅ PASS |  |
| 54 | Q-07 Telefon/planshet/kompyuterda kesilish yoʻq; pastki/yon navigatsiya | ✅ PASS | 4 oʻlcham × 8 ekran |
| 55 | Q-08 10 000+ birlikli bazada qidiruv ≤ 300 ms | ✅ PASS | 12312 birlik, eng sekin qidiruv 9.1 ms, indeks 17.2 ms |
| 56 | Q-08 Ishga tushish ≤ 3 s | ✅ PASS | yuklash 106 ms, ilova init 52 ms |
| 57 | Q-08 UI qidiruvi (10 000+ bazada) | ✅ PASS | 60 ta natija · 0.1 ms |
| 58 | Q-09 Asosiy oʻquv siklida tashqi tarmoq soʻrovlari yoʻq | ✅ PASS | 5 ta soʻrov, hammasi localhost |
| 59 | Q-09 Zararli import kod sifatida bajarilmaydi | ✅ PASS | pwned=None, polluted=None |
| 60 | Q-01 Internet oʻchiq (PWA): matn, tarjima, saqlash, mashq | ✅ PASS | {"c": 1, "r": 1, "online": false} |
| 61 | Q-01 Mahalliy fayl (internetsiz birinchi ishga tushirish) | ✅ PASS | storage=IndexedDB |
| 62 | 3. Barcha 7 mashq turi oxirigacha bajariladi | ✅ PASS | [["flashcard✓", "choice✓", "writing✓", "context✓", "matching✓", "listening✓", "reread✓"], []] |
| 63 | 3. Yozma mashqda xato harflar koʻrsatiladi | ✅ PASS | ["ok","ok","ok","ok","extra","ok","ok","missing"] |
| 64 | 3. Variantli testda chalgʻituvchilar takrorlanmaydi | ✅ PASS |  |

## Qamrov

- **Q-01 Oflayn**: PWA Service Worker orqali keshlangandan so'ng tarmoq o'chirildi; mahalliy fayl (`file://`) internetsiz birinchi marta ochildi.
- **Q-07 Moslashuv**: 360×740 (telefon), 768×1024 (planshet), 1280×800 va 1920×1080 (kompyuter) — 8 ekran, gorizontal kesilish tekshirildi. Skrinshotlar: `shots/`.
- **Q-08 Unumdorlik**: bazaga 10 000 sintetik birlik qo'shildi (jami 10 700+), 10 xil so'rov o'lchandi.
- **Q-09 Maxfiylik**: CSP yoqilgan holda barcha so'rovlar yozib olindi; zararli zaxira faylida HTML/JS va `__proto__` sinab ko'rildi.

## Hali bajarilmagan sinovlar (topshirish dalolatnomasi uchun)

TZ 6.1 bo'yicha sinovlar Android, iOS, Windows, macOS va qo'llab-quvvatlanadigan brauzerlarda alohida bajarilishi kerak. Ushbu protokol Linux + Chromium muhitida bajarildi. Real qurilmalar (OS versiyalari, Safari/WebKit, Firefox) va native paketlar sinovi buyurtmachi bilan kelishilgan qurilmalarda o'tkazilishi va dalolatnomaga yozilishi kerak.

## Aniqlangan cheklovlar

1. O'rnatilgan kontent: 2 312 ma'no va 36 matn (TZ maqsadi 10 000 / 300 — 2-bosqich, tahririy tekshiruv va litsenziya bilan kontent paketi sifatida).
2. Lemmatizator qoidaviy: noto'g'ri fe'llarning asosiy qismi va qo'shimchalar qamrab olingan; kam uchraydigan shakllarda qo'lda tahrir kerak bo'lishi mumkin.
3. Talaffuz: paketlangan audio yo'q. Qurilmadagi oflayn TTS ovozi ishlatiladi (Windows, macOS, iOS, Android odatda bor); bo'lmasa IPA. Onlayn ovozlar sukut bo'yicha o'chiq.
4. Eslatmalar faqat ilova ochiq bo'lganda ishlaydi.
5. DOCX/PDF import, generativ AI, kamera, ovozli suhbat — keyingi bosqichlar.
6. Android APK shu muhitda yig'ilmagan (Android SDK yo'q): MainActivity.java Android API stub'lariga qarshi kompilyatsiya qilib tekshirildi, JS ko'prik (TTS, saqlash) brauzerda soxta ko'prik bilan sinaldi. APK GitHub Actions'da yig'iladi; real Android qurilmada sinov hali o'tkazilmagan. Electron paketlari ham yig'ilmagan.
7. Sinov muhitida (headless Chromium) TTS ovozi yo'q — "Tinglab yozish" IPA rejimida sinaldi.
