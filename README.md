# Tax & Account Advisory — taxaccount.uz

🌐 **Sayt:** [taxaccount.uz](https://taxaccount.uz)

Buxgalteriya, soliq va audit xizmatlari ko'rsatuvchi **Tax & Account Advisory** kompaniyasining rasmiy sayti. Sayt o'zbek va rus tillarida ishlaydi.

## Xizmatlar

- Buxgalteriya hisobini yuritish va hisobni tiklash
- Soliq hisobotlari, soliq maslahati va rejalashtirish
- Auditorlik xizmati va MHXS (IFRS) hisobotlari
- Ish haqi va kadrlar hisobi
- Korxonani ro'yxatdan o'tkazish
- Moliyaviy tahlil va biznes-reja
- Soliq tekshiruvlarida hamrohlik

## Imkoniyatlar

- 🇺🇿 / 🇷🇺 Ikki tilli interfeys (`/ru`)
- 📩 Murojaat formasi — so'rovlar to'g'ridan-to'g'ri Telegramga keladi
- 🛡️ Formada spam-botlardan himoya (honeypot) va IP bo'yicha so'rovlar cheklovi
- 📱 Mobil qurilmalarga moslashgan dizayn

## Texnologiyalar

HTML, CSS, JavaScript · PHP (murojaat formasi uchun `api/lead.php`) · Telegram Bot API

## Tuzilma

```
├── index.html          # Asosiy sahifa (o'zbekcha)
├── ru/                 # Ruscha versiya
├── assets/             # Rasmlar, uslublar, skriptlar
├── api/
│   ├── lead.php        # Murojaat formasi → Telegram
│   └── config.sample.php
└── CNAME               # taxaccount.uz domeni
```

## O'rnatish

1. `api/config.sample.php` faylini `api/config.php` deb nusxalang.
2. Ichiga Telegram bot tokeni va chat ID ni yozing.
3. `config.php` repoga yuklanmaydi (`.gitignore` da). Maxfiy ma'lumotlarni hech qachon commit qilmang.

---

© Tax & Account Advisory
