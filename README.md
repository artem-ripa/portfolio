# Артем Ріпа — Portfolio

Односторінковий преміум-сайт-портфоліо англійською. Природна редакційна
естетика: теплий папір, чорнило, теракота — жодних "AI-неонових" кольорів.
Три WebGL-сцени (дюни в hero, глиняна скульптура, що обертається скролом,
камінці в Contact), scrub-анімації на кожен скрол, line-reveal типографіка,
плавний скрол, кастомний курсор, кіно-зерно.

## Стек

- **Vite + React + TypeScript**
- **Three.js / React Three Fiber** — три сцени: дюни (шейдер), глиняний камінь
  (scrub-обертання), камінці (дрейф + паралакс)
- **GSAP + ScrollTrigger** — scrub-підсвітка маніфесту, count-up цифр,
  hero-паралакс, reveal-анімації
- **Lenis** — інерційний плавний скрол
- Vanilla CSS з дизайн-токенами (`src/styles/tokens.css`)

## Запуск

```bash
npm install
npm run dev
```

Сайт підніметься на `http://localhost:5199`.

Продакшн-збірка:

```bash
npm run build
npm run preview
```

## Структура

```
src/
  data/content.ts        — увесь контент (проєкти, сервіси, контакти)
  hooks/                 — useLenis, useFadeUp, useIsMobile, useReducedMotion
  components/
    HeroScene.tsx        — R3F-сцена (граф вузлів)
    Header, Cursor, Grain
    ui/                  — RevealLines (line-by-line reveal), Magnetic
    sections/            — Hero, Intro, Services, Work, Stack, Stats, Process, Contact, Footer
  styles/                — tokens.css (дизайн-токени), global.css
```

## Продуктивність і доступність

- WebGL-сцена вантажиться ліниво і вимикається на мобільних та при
  `prefers-reduced-motion` (замість неї — статичний градієнт).
- Геометрії Three.js диспозяться при демонтажі.
- Reveal-анімації відпрацьовують один раз (`once: true`) і не тримають слухачів.
- Семантичний HTML, фокус-стани, достатній контраст тексту.
