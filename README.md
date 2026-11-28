# Iso pit — sport ozuqalari (landing)

Toshkentdagi **Iso pit** sport ozuqalari do‘koni uchun bir sahifali, animatsiyali landing sayt.
To‘liq statik: server, API, ma’lumotlar bazasi yoki maxfiy kalitlar yo‘q — `npm run build`
natijasi `dist/` papkadagi oddiy fayllar, Vercel’da (yoki istalgan statik hostingda) ishlaydi.

**Stack:** Vite 8 · React 19 · TypeScript · Tailwind CSS 4 · GSAP 3 + ScrollTrigger · Lenis ·
three.js (3D qadoqlar) · lucide-react · Oswald + Manrope (Fontsource, o‘z serverimizdan, `font-display: swap`).

---

## Lokal ishga tushirish

Node.js **20.19+** (yoki 22.12+) kerak.

```bash
npm install
npm run dev        # http://localhost:5173 — ishlab chiqish rejimi
npm run build      # dist/ ga to‘liq statik build (+ birinchi ekranni oldindan render qiladi)
npm run preview    # build natijasini http://localhost:4173 da ko‘rish
```

Boshqa buyruqlar: `npm run lint` (ESLint), `npm run format` (Prettier), `npm run typecheck`.

## Vercel’ga joylash

**1-usul — GitHub orqali (tavsiya etiladi):**

1. Loyihani GitHub’ga yuklang (`git init && git add . && git commit -m "init" && git push`).
2. [vercel.com/new](https://vercel.com/new) → repozitoriyni **Import** qiling.
3. Sozlamalar avtomatik aniqlanadi (`vercel.json`): Framework **Vite**, Build `npm run build`,
   Output `dist`. **Deploy** tugmasini bosing. Keyingi har bir `git push` avtomatik deploy bo‘ladi.

**2-usul — terminaldan:**

```bash
npx vercel          # birinchi marta: akkauntga kirish va loyihani bog‘lash
npx vercel --prod   # production’ga joylash
```

Domen ulangandan keyin `src/config/site.ts` dagi **`url`** ni haqiqiy domenga almashtiring
(canonical, Open Graph, JSON-LD, `sitemap.xml` va `robots.txt` shu qiymatdan yasaladi) va qayta deploy qiling.

## Ma’lumotlarni qayerdan o‘zgartirish

| Nima                                                                       | Fayl                                                       |
| -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Telefonlar, manzil, koordinatalar, ish vaqti, Ozon havolasi, xarita, domen | `src/config/site.ts`                                       |
| Saytdagi barcha matnlar (o‘zbekcha / ruscha)                               | `src/i18n/uz.json`, `src/i18n/ru.json`                     |
| Ranglar, shriftlar, grain, umumiy uslublar                                 | `src/index.css` (`@theme` bloki)                           |
| Logo                                                                       | `public/logo.png` → keyin `python scripts/brand-assets.py` |
| “Do‘kondagi mahsulotlar” qatori (nom, hajm, Ozon havolasi)                 | `src/config/products.ts` + rasmlar `public/products/`      |
| “Nima sotamiz” dagi 3D qadoqlar (shakl, rang, yorliq yozuvlari)            | `src/lib/product3d.ts` (`buildProduct`)                    |

- **Mahsulot qo‘shish:** rasmni ikki o‘lchamda WebP qiling — `public/products/<id>-400.webp` va
  `<id>-750.webp` (eni 400 va 750 px, 3:4 yoki 4:5 nisbat) — so‘ng `src/config/products.ts` ga
  yangi yozuv qo‘shing (`id`, brend, nom, hajm, kategoriya, Ozon havolasi).
- `uz.json` va `ru.json` bir xil tuzilishda bo‘lishi shart — TypeScript buni build paytida tekshiradi.
- Matnlardagi `{open}`, `{close}`, `{time}`, `{year}` kabi joylar avtomatik to‘ldiriladi.
- Logo almashtirilsa, `scripts/brand-assets.py` (Python + Pillow, numpy, contourpy) logodan
  vektor siluetlar (`src/components/brand/logo-paths.ts`), favicon, ikonkalar va `og-image.jpg` ni qayta yasaydi.

## Tuzilma

```
src/
  config/site.ts          kontaktlar va sozlamalar (yagona manba)
  i18n/                   uz.json, ru.json, provider
  lib/animations.ts       animatsiya qatlami: navbat, useMotion, scroll, IO-reveal
  lib/motion-runtime.ts   GSAP + ScrollTrigger + Lenis (alohida, kechiktirib yuklanadi)
  lib/progressive.ts      bo‘limlarni bosqichma-bosqich mount qilish
  lib/product3d.ts        “Nima sotamiz” dagi 3D qadoqlar (three.js, kod bilan yasalgan)
  components/             Navbar, MobileMenu, CtaLink, TiltCard, Magnetic, Cursor, ...
  sections/               Hero, About, Categories, Gallery, Services, HowToOrder, Marquee, Contact, Footer
  entry-prerender.tsx     build vaqtida birinchi ekranni HTML ga render qilish
scripts/
  prerender.mjs           o‘sha HTML ni dist/index.html ga joylaydi
  brand-assets.py         logodan vektor va ikonkalar yasash
```

## Tezlik bo‘yicha qarorlar (nega kod shunday tuzilgan)

- **Birinchi ekran build paytida HTML ga render qilinadi** va brauzerda _hydrate_ qilinadi:
  LCP (hero matni) JavaScript’ni kutmasdan chiziladi.
- **GSAP/ScrollTrigger/Lenis alohida chunk’da**, birinchi chizishdan keyin `import()` bilan yuklanadi.
- **Animatsiyalarni sozlash navbatda** (`deferTask`): har bir bo‘lim alohida idle vazifada, sahifa
  tartibida (pin’lar to‘g‘ri hisoblanadi).
- **Pastdagi bo‘limlar** foydalanuvchi birinchi marta scroll/teginish/klaviatura ishlatganda (yoki
  sahifa oxiri ko‘rinishga yaqinlashganda) birma-bir mount qilinadi. Menyu havolalari va `#hash`
  havolalar hamma narsani darhol mount qiladi.
- Bir martalik paydo bo‘lishlar **IntersectionObserver** bilan (majburiy layout yo‘q); ScrollTrigger
  faqat scroll bilan bog‘liq effektlar uchun (scrub, pin, marquee tezligi).
- “Nima sotamiz” bo‘limi **CSS `position: sticky`** bilan qotiriladi (GSAP pin emas): bo‘lim
  birinchi renderdanoq to‘liq balandlikda, shuning uchun skroll paytida sahifa “sakramaydi”.
- **Lenis faqat sichqoncha/trackpad qurilmalarda** ishlaydi. Telefonda brauzerning o‘z skrolli
  ishlaydi (compositor’da, asosiy oqim band bo‘lsa ham silliq): Lenis touch hodisalarini
  `passive: false` bilan tinglagani uchun telefonda skrollni qotirardi.
- Animatsiyalar faqat `transform` / `opacity` bilan; `prefers-reduced-motion` yoqilsa Lenis, pin,
  marquee va boshqa effektlar o‘chadi, kategoriyalar oddiy ro‘yxat bo‘lib ko‘rinadi.
- **3D qadoqlar** (“Nima sotamiz”): har bir kategoriya — kod bilan yasalgan 3D model (protein
  bankasi, kreatin, geyner paketi, BCAA, pre-workout, vitamin shishasi); skroll qilinganda joriy
  qadoq aylanib chiqib ketadi, keyingisi aylanib kiradi. three.js alohida chunk’da (~140 kB gzip) va
  faqat bo‘lim bir ekrancha yaqinlashganda yuklanadi — birinchi yuklanishga ta’sir qilmaydi.
  Sahna bo‘laklab quriladi (har kadrda bitta qadoq / bitta tekstura), shaderlar fon rejimida
  kompilyatsiya qilinadi, shuning uchun sahifa qotmaydi. Environment map (PMREM) ataylab
  ishlatilmagan: uning shaderlari sinxron kompilyatsiya bo‘lib, Windows’da ~0.5 s qotirardi —
  o‘rniga studiya yorug‘ligi (key/fill/rim). Render faqat bo‘lim ekranda bo‘lganda ishlaydi;
  WebGL bo‘lmasa avvalgi katta yozuvlar ko‘rinadi.
- Hero intro’ning boshlang‘ich holati CSS’da (`.js-intro [data-intro]`): JS 1.5 s ichida kelmasa,
  statik hero animatsiyasiz ko‘rinadi.

## Natijalar (Lighthouse 12, lokal `npm run preview`)

|                                    | Performance | Accessibility | Best Practices | SEO |
| ---------------------------------- | ----------- | ------------- | -------------- | --- |
| Mobil (Moto G, 4G sekinlashtirish) | 99          | 100           | 100            | 100 |
| Desktop                            | 100         | 100           | 100            | 100 |

Mobil: FCP ≈ 1.5 s, LCP ≈ 2.0 s, TBT 0–60 ms, CLS 0. Desktop: TBT 0 ms, CLS 0. Accessibility barcha bo‘limlar
yuklangan holatda ham 100. Deploydan keyin
[PageSpeed Insights](https://pagespeed.web.dev/) da haqiqiy domen bilan qayta tekshiring.

## Haqiqiy fotolar qo‘shish uchun eng mos joylar

Hozir rasm o‘rniga tipografiya, logodan olingan siluetlar va grafik elementlar ishlatilgan.
Do‘kon fotolari tayyor bo‘lsa (WebP/AVIF, eni ≤ 1600 px, `width`/`height` bilan, birinchi
ekrandan pastdagilari `loading="lazy"`):

1. **Hero** — siluetlar ortida qorong‘i, oq-qora qilingan do‘kon vitrinasi fotosi (past shaffoflik).
2. **Biz haqimizda** — do‘kon ichi va sotuvchining mijozga maslahat berayotgan kadri
   (manzil “shtampi” yonidagi chap ustun).
3. **Do‘kondagi mahsulotlar** — qatorda Ozon listinglaridagi haqiqiy rasmlar bor; yangi mahsulot
   rasmlarini shu qatorga qo‘shish mumkin (“Nima sotamiz” da esa 3D qadoqlar ishlatiladi).
4. **Xizmatlar** — “Yetkazib berish” kartasida kuryer/paket, “Maslahat” kartasida sotuvchi.
5. **Manzil** — do‘kon kirish qismi va “Golden Life” mo‘ljali (xarita yonida — topishni osonlashtiradi).
6. **OG rasm** (`public/og-image.jpg`) — Telegram/Instagram’da ulashilganda chiqadigan
   rasm: haqiqiy do‘kon fotosi + logo.
