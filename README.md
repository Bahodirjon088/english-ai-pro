# ENGLISH AI PRO — 1-bosqich (Asosiy MVP) + 2-bosqichning bir qismi

Inglizcha matnni o'qish orqali so'z o'rganish va internetsiz yodlash dasturi. Texnik topshiriq v1.0 asosida tayyorlandi.

## Tezkor ishga tushirish

| Usul | Qanday | Internet |
|---|---|---|
| **Android ilova (APK)** | `platforms/android` — GitHub'ga yuklang, APK avtomatik yig'iladi. Qadam-baqadam: **docs/TELEFON.md** | Yig'ish uchun kerak, ishlash uchun kerak emas |
| **iPhone / istalgan telefon** | Shu workflow `dist/` ni GitHub Pages'ga joylaydi → Safari → "Bosh ekranga qo'shish" (docs/TELEFON.md) | Faqat birinchi ochilishda |
| **Mahalliy fayl** | `dist/index.html` faylini brauzerda ikki marta bosib oching | Umuman kerak emas |
| **PWA (o'z serveringiz)** | `dist/` papkasini istalgan statik serverga joylang → "O'rnatish / Add to Home screen" | Faqat birinchi ochilishda |
| **Windows / macOS / Linux** | `platforms/desktop` — Electron qobig'i (pastda) | Yig'ish uchun kerak, ishlash uchun kerak emas |

`dist/index.html` — bitta mustaqil fayl: kod, dizayn, lug'at va matnlar ichida. Tashqi CDN, shrift yoki API yo'q; Content-Security-Policy tashqi ulanishlarni taqiqlaydi.

## Nima tayyor

- **Matnlar**: A1–C2 darajadagi 36 ta o'rnatilgan matn (har darajada 6 ta; 9 mavzu: kundalik hayot, ta'lim, kasb, sayohat, ilm-fan, sog'liq, texnologiya, tabiat, madaniyat), daraja/mavzu bo'yicha saralash, qidiruv; qo'lda yozish, nusxalab joylash va TXT import; shrift o'lchami, matn ichida qidiruv, oxirgi o'qilgan joyni eslab qolish.
- **Belgilash**: so'zni bosish/tegish; iborani sichqoncha bilan sudrash, Shift+bosish, ◀ ▶ tugmalari yoki klaviatura (strelkalar, Shift, Enter) orqali tanlash; lug'atdagi iboralarni avtomatik taklif qilish (masalan *get up*, *look for*, *brush my teeth*). Apostrofli so'zlar (*don't, children's, rock'n'roll*) bitta so'z sifatida olinadi.
- **Ranglar + matnli belgi**: notanish — sariq `?`, o'rganilmoqda — ko'k `↻`, o'zlashtirilgan — yashil `✓`.
- **Tarjima kartasi**: boshlang'ich shakl (lemmatizator), so'z turkumi, IPA, o'zbekcha/ruscha tarjima, inglizcha izoh, asl jumla; ko'p ma'noli so'zlarda ma'no tanlash; qo'lda kiritish/tahrirlash.
- **Shaxsiy lug'at**: kontekst, sana, takrorlash tarixi, keyingi sana; dublikat yaratilmaydi — yangi kontekst mavjud kartaga qo'shiladi; qidiruv, holat/mavzu bo'yicha saralash, tahrirlash, o'chirish, tanlanganlarni mashq qilish; CSV/JSON eksport-import.
- **7 xil mashq**: kartochka, 4 variantli test, yozma (xato harflar ko'rsatiladi), kontekst (asl jumlada bo'sh joy), moslashtirish, tinglab yozish (qurilmadagi oflayn ovoz; bo'lmasa IPA), matnni qayta o'qish (unutilgan so'zlar qayta mashqqa qo'shiladi). "Aralash" rejimi: yangi so'z → avval kartochka, keyin kontekst.
- **Interval takrorlash**: 1, 3, 7, 14, 30, 60 kun; Bilmayman / Qiyin / Yaxshi / Oson qoidalari TZ 3.1 bo'yicha; o'zlashtirilgan holat = 3 xil kunda muvaffaqiyatli takrorlash + kamida bitta to'g'ri yozma/kontekst mashqi; xato bo'lsa holat "o'rganilmoqda"ga qaytadi.
- **Kun so'zi**: bosh sahifada har kuni yangi so'z (oflayn, sanaga qarab tanlanadi), bir bosishda lug'atga qo'shiladi.
- **Statistika**: 7 kunlik faollik, haftalik taqqoslash, aniqlik, ketma-ket kunlar, holatlar taqsimoti, xatolarni mashq turlari bo'yicha guruhlash, eng qiyin so'zlar.
- **Oflayn "AI" funksiyalari** (qoidaga asoslangan): javoblarni tekshirish, takrorlash jadvali, xatolarni guruhlash, shaxsiy so'z va matn tavsiyasi. Generativ AI funksiyalari "mavjud emas" deb aniq ko'rsatilgan (4-bosqich).
- **Uch tilli interfeys**: o'zbek, rus, ingliz (barcha tugma, xabar, mashq yo'riqnomalari). Yorug'/qorong'i mavzu.
- **Zaxira**: to'liq JSON zaxira (sxema versiyasi, tekshirish, dublikatlarni birlashtirish, xato faylda hech narsa o'zgarmaydi); kontent paketlari orqali yangilash (`content-packs/example-pack.json`).
- **Saqlash**: IndexedDB (localStorage asosiy baza sifatida ishlatilmaydi). Service Worker PWA'ni keshlaydi.
- **Maxfiylik**: ro'yxatdan o'tish yo'q, tarmoqqa hech narsa yuborilmaydi; import fayllari faqat ma'lumot sifatida o'qiladi.

## Loyiha tuzilmasi

```
src/            manba kod (JS modullar, CSS, lug'at, matnlar)
  core.js       saqlash (IndexedDB), lug'at, lemmatizatsiya, interval algoritmi
  data.js       zaxira, CSV/JSON, kontent paketlari, import tekshiruvi
  ui.js ui2.js  ekranlar: bosh sahifa, matnlar, o'qish, lug'at, statistika, sozlamalar
  session.js    mashqlar va sessiya
  i18n.js       uz / ru / en tarjimalar
  dict*.txt     oflayn lug'at (lemma|turkum|IPA|uz|ru|izoh), 4 qism
  texts*.js     o'rnatilgan matnlar
dist/           tayyor distributiv (index.html, sw.js, manifest, ikonkalar)
platforms/      android (native WebView ilova) va desktop (Electron) qobiqlari
.github/        GitHub Actions: APK yig'ish + GitHub Pages'ga PWA joylash
content-packs/  kontent paketi namunasi
tests/          avtomatik qabul sinovlari (Playwright)
docs/           foydalanuvchi yo'riqnomasi (3 tilda), sinov protokoli, litsenziyalar
```

## Qayta yig'ish

```bash
pip install cairosvg           # ikonkalar uchun (bir marta)
python3 tools/build.py         # src/ → dist/ (bitta index.html + sw.js + manifest + ikonkalar)
python3 tests/acceptance.py    # Q-01…Q-09 + stsenariy, natija: tests/results.json
```
Sinovlar uchun Python Playwright va Chrome/Chromium kerak.

## O'rnatish paketlari

**Windows / macOS / Linux (Electron):**
```bash
cd platforms/desktop && npm install
npm run dist:win     # NSIS o'rnatuvchi + portable .exe
npm run dist:mac     # .dmg (macOS'da yig'iladi)
npm run dist:linux   # AppImage
```
Qobiq faqat ichidagi faylni ochadi va barcha tashqi so'rovlarni bloklaydi.

**Android (native WebView ilova, `platforms/android`):**
- Java'dagi yengil qobiq: ilova `assets/` ichida, ichki `https://appassets.androidplatform.net` manzilidan ochiladi (IndexedDB ishlaydi), boshqa barcha so'rovlar bloklanadi, INTERNET ruxsati yo'q.
- `EAPAndroid` ko'prigi: telefonning oflayn ovoz sintezi (TextToSpeech), tizimning "Saqlash" oynasi (zaxira/CSV eksport), fayl tanlash (TXT/JSON/CSV import), "Orqaga" tugmasi.
- Yig'ish: `.github/workflows/build.yml` (GitHub Actions) yoki Android Studio → `platforms/android`. minSdk 21 (Android 5.0), targetSdk 34.
- Imzo: sukut bo'yicha `app/eap-debug.keystore` (yangilanishlar ustidan o'rnatilishi uchun barqaror kalit); Google Play uchun o'z kalitingiz secrets orqali beriladi.

**iOS:** PWA sifatida (Safari → "Bosh ekranga qo'shish"). Native iOS ilovasi Mac + Xcode + Apple Developer akkaunti ($99/yil) talab qiladi.

## Kontent formati

Lug'at qatori: `lemma|turkum|IPA|o'zbekcha|ruscha|inglizcha izoh`. Bir so'zning bir nechta ma'nosi — bir nechta qator. Ibora — bo'sh joyli lemma (`look for|phr|...`); `one's` — egalik olmoshi o'rnini bosadi (`brush one's teeth` → *brush my teeth*).

Kontent paketi (JSON): `{"type":"content-pack","schemaVersion":1,"name":"...","texts":[...],"words":[...]}` — namunasi `content-packs/` papkasida.

## Cheklovlar va keyingi bosqichlar

Hammasi `docs/TEST_PROTOCOL.md` dagi "Cheklovlar" bo'limida batafsil yozilgan. Eng muhimlari:
- **Kontent hajmi**: hozir 2 312 ma'no (2 273 so'z va ibora; o'rnatilgan matnlardagi barcha so'zlar + A1–B1 asosiy lug'ati) va 36 matn. TZ maqsadi — 10 000 birlik va 300 matn (2-bosqich): ular tahririy tekshiruv va litsenziya bilan kontent paketi sifatida qo'shiladi. 10 000+ bazadagi unumdorlik sinovdan o'tkazildi.
- **Audio**: paketlangan audio yo'q; qurilmadagi oflayn ovoz ishlatiladi, bo'lmasa IPA ko'rsatiladi.
- **DOCX/PDF import** — TZ bo'yicha keyingi bosqichda.
- **Eslatmalar** ilova ochiq bo'lganda ishlaydi (fon rejimidagi push-xabar server yoki native qobiq talab qiladi).
- **APK** shu ish muhitida yig'ilmagan (Android SDK yo'q): Android loyihasi tayyor va kod kompilyatsiyadan tekshirilgan, APK GitHub Actions'da yig'iladi. Real telefonda sinov o'tkazilmagan. exe/dmg — Electron orqali tegishli OS'da.
