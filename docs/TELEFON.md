# ENGLISH AI PRO — telefonga o'rnatish

Ikki yo'l bor. Ikkalasi ham bepul va o'rnatilgandan keyin internetsiz ishlaydi.

| | Android | iPhone (va istalgan telefon) |
|---|---|---|
| Nima olasiz | Haqiqiy ilova — `English-AI-Pro.apk` | Bosh ekrandagi ilova (PWA) |
| Talaffuz | Telefonning ovoz sintezi (oflayn) | Telefonning ovozi (Safari) |
| Qayerda yig'iladi | GitHub (bepul, avtomatik) | GitHub Pages (bepul, avtomatik) |

---

## 1. APK'ni GitHub'da yig'ish (bir marta, ~10 daqiqa)

1. **github.com** da bepul akkaunt oching va **New repository** bosing. Nom: `english-ai-pro`. **Private** yoki **Public** — farqi yo'q.
2. Arxivni kompyuterda oching. `ENGLISH-AI-PRO` papkasi **ichidagi** hamma narsani (`src`, `dist`, `platforms`, `.github` va boshqalar) repozitoriyga yuklang: **Add file → Upload files** → papkalarni sudrab tashlang → **Commit changes**.
   - `.github` papkasi yashirin bo'lishi mumkin (macOS: Finder'da `Cmd+Shift+.`). Agar u yuklanmasa: **Add file → Create new file** → nom: `.github/workflows/build.yml` → arxivdagi shu fayl matnini joylang → **Commit**.
3. **Actions** bo'limiga o'ting. "Build ENGLISH AI PRO" avtomatik ishga tushadi (yoki **Run workflow** bosing). 5–8 daqiqa kuting, yashil ✓ chiqadi.
4. Ishga tushirish sahifasining pastidagi **Artifacts** → **English-AI-Pro-Android** ni yuklab oling. Ichida `English-AI-Pro.apk`.

## 2. Android telefonga o'rnatish

1. `English-AI-Pro.apk` ni telefonga o'tkazing (Telegram "Saqlangan xabarlar", USB yoki Google Drive orqali).
2. Faylni oching. Telefon "Noma'lum manbalardan o'rnatish"ga ruxsat so'raydi → **Sozlamalar** → shu ilova (Telegram, Fayllar…) uchun **Ruxsat berish**.
3. **O'rnatish** → **Ochish**. Ilova "English AI Pro" nomi bilan ilovalar ro'yxatida chiqadi.

Android 5.0 va yangilarida ishlaydi. Ilova internet ruxsatini so'ramaydi — ma'lumotlar faqat telefonda.

**Talaffuz ishlamasa:** Sozlamalar → Tizim → Til va kiritish → Matnni nutqqa aylantirish → "Google nutq xizmati" → ingliz tili ovozini yuklab oling (bir marta).

**Yangilash:** yangi APK'ni xuddi shunday o'rnating — lug'atingiz va natijalaringiz saqlanib qoladi (ilova bir xil kalit bilan imzolanadi). Ishonch uchun oldin Sozlamalar → "Zaxira nusxani saqlash".

## 3. iPhone (yoki boshqa telefon) — bosh ekranga ilova

1. GitHub'dagi repozitoriyda **Settings → Pages → Source: GitHub Actions** ni tanlang.
2. **Actions** da workflow'ni qayta ishga tushiring. "Web app on GitHub Pages" bosqichida havola chiqadi, masalan `https://LOGIN.github.io/english-ai-pro/`.
3. iPhone'da shu havolani **Safari**da oching → **Ulashish** (□↑) → **Bosh ekranga qo'shish**. Android'da Chrome → ⋮ → **Ilovani o'rnatish**.
4. Birinchi ochilishdan keyin ilova internetsiz ishlaydi.

Eslatma: iPhone'da Safari ma'lumotlarni uzoq ishlatilmagan saytlar uchun tozalashi mumkin, shuning uchun vaqti-vaqti bilan zaxira nusxa oling.

## 4. Google Play uchun (ixtiyoriy)

Play Market'ga joylash uchun o'zingizning maxfiy kalitingiz kerak:

```bash
keytool -genkeypair -keystore eap-release.jks -alias eap -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 eap-release.jks > eap-release.b64      # macOS: base64 -i eap-release.jks
```

GitHub → Settings → Secrets and variables → Actions → **New repository secret**:
`EAP_KEYSTORE_BASE64` (b64 fayl matni), `EAP_KEYSTORE_PASSWORD`, `EAP_KEY_ALIAS` (`eap`), `EAP_KEY_PASSWORD`.
Shundan keyin workflow Play Console'ga yuklash uchun `English-AI-Pro.aab` ham yaratadi. Kalit faylini yo'qotmang — usiz ilovani yangilab bo'lmaydi.

## Android Studio orqali (dasturchilar uchun)

```bash
python3 tools/build.py                       # dist/ ni yangilash
# Android Studio → Open → platforms/android → Run ▶   (yoki: gradle -p platforms/android assembleRelease)
```
