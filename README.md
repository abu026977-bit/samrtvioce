# SmartVoice AI Pro — Netlify Edition 🎙️

ایک مکمل **Static** پریمیم Text-to-Speech ویب ایپ — کوئی سرور، کوئی Python/Flask، کوئی API key نہیں چاہیے۔ یہ سب کچھ آپ کے براؤزر کے built-in **Web Speech API** پر چلتی ہے۔

## ✨ فیچرز
- 🌍 100+ زبانیں + 🏳️ زبان کے مطابق فلیگ بیج
- 👨 مرد / 👩 خاتون آواز فلٹر
- 🔍 آواز/زبان سرچ
- 🎙️ Voice Preview — سننے سے پہلے کسی بھی آواز کا نمونہ چیک کریں
- 📝 بڑا ٹیکسٹ ایڈیٹر + 📊 کریکٹر کاؤنٹر (0/5000)
- 📂 Drag & Drop یا اپلوڈ بٹن سے .txt فائل لوڈ کریں
- ⏱ متوقع سننے کا وقت
- 📋 کاپی / 🗑 کلیئر
- 🌙 ڈارک / ☀️ لائٹ موڈ (محفوظ شدہ)
- 🎨 گلاس مورفزم UI + اینیمیٹڈ بیک گراؤنڈ + ابتدائی Loading Animation
- 🎤 Play / Pause / Resume / Stop + لائیو ویو فارم + لائیو والیوم میٹر
- ⭐ پسندیدہ آوازیں + 🕘 حال ہی میں استعمال شدہ آوازیں (localStorage میں محفوظ)
- 🕘 Voice History — پچھلی 8 ریکارڈنگز دوبارہ سنیں یا حذف کریں
- 📱 PWA Install بٹن (سائٹ کو ایپ کی طرح انسٹال کریں)
- 📱 مکمل موبائل ریسپانسو
- ⚡ آفلائن سپورٹ کے لیے Service Worker

> **نوٹ:** لائیو والیوم میٹر ایک simulated/ambient اینیمیشن ہے — زیادہ تر براؤزرز Web Speech API کی raw audio stream ایکسپوز نہیں کرتے، اس لیے یہ حقیقی FFT تجزیہ کی بجائے ایک قائل کرنے والا live effect دیتا ہے۔

## 📁 فائلز
```
smartvoice-ai-pro/
├── index.html      → مرکزی صفحہ
├── style.css        → تمام ڈیزائن / اینیمیشنز
├── script.js         → پورا لاجک (Web Speech API)
├── manifest.json      → PWA سیٹنگز
├── sw.js               → آفلائن کیشنگ
├── favicon.png          → ایپ آئیکن
└── README.md
```

## 🚀 Netlify پر ڈیپلائے کیسے کریں

**طریقہ 1 — Drag & Drop (سب سے آسان)**
1. [app.netlify.com/drop](https://app.netlify.com/drop) کھولیں
2. پورا `smartvoice-ai-pro` فولڈر ونڈو میں ڈریگ کریں
3. بس! آپ کی سائٹ فوراً لائیو ہو جائے گی

**طریقہ 2 — GitHub کے ذریعے**
1. اس فولڈر کو ایک نئی GitHub repository میں پش کریں
2. Netlify → **Add new site → Import an existing project** پر جائیں
3. Repo منتخب کریں — Build command خالی چھوڑیں، Publish directory: `/`
4. Deploy کریں

## 🔄 اپڈیٹ/دوبارہ ڈیپلائے کرتے وقت — ضروری قدم

جب بھی آپ `index.html`, `style.css` یا `script.js` میں تبدیلی کے بعد **دوبارہ ڈیپلائے** کریں، `sw.js` میں یہ لائن ضرور بدلیں:

```js
const CACHE_NAME = 'smartvoice-ai-pro-v2'; // ← ہر ڈیپلائے پر نمبر بڑھائیں (v3, v4…)
```

اگر یہ نہ بدلا جائے تو جن لوگوں نے پہلے سائٹ وزٹ کی ہو گی، انہیں Service Worker پرانی کیشڈ فائلیں ہی دکھاتا رہے گا اور نئی تبدیلیاں نظر نہیں آئیں گی۔ نمبر بڑھانے سے پرانی کیش خودکار ڈیلیٹ ہو کر تازہ فائلیں لوڈ ہوتی ہیں۔

## 🌐 دوسرے Hosting Options
| Platform | طریقہ |
|---|---|
| **GitHub Pages** | Repo کے Settings → Pages میں root branch منتخب کریں |
| **Vercel** | `vercel deploy` چلائیں یا فولڈر امپورٹ کریں (Framework: Other) |
| **Cloudflare Pages** | فولڈر کو کنیکٹ کریں، Build command خالی، Output directory: `/` |

## ⚠️ نوٹ
- آوازوں کی تعداد اور معیار آپ کے **آپریٹنگ سسٹم اور براؤزر** پر منحصر ہے (Chrome/Edge پر سب سے زیادہ voices ملتی ہیں، خصوصاً Google کی آن لائن voices کے ساتھ)۔
- موبائل پر iOS Safari محدود voices دیتا ہے — یہ براؤزر کی حد ہے، ایپ کی نہیں۔
- چونکہ یہ 100% کلائنٹ سائیڈ ہے، آپ کی تحریر کبھی بھی کسی سرور پر نہیں جاتی — مکمل پرائیویسی۔

---
Made with 💜 — SmartVoice AI Pro
