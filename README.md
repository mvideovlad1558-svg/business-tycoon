# Business Tycoon

Бизнес-симулятор для Android — без рекламы и доната. Развивай империю: бизнесы, акции, недвижимость, события, достижения.

## Возможности

- 12 типов бизнесов (от лимонадного ларька до AI-империи) — апгрейды и автоменеджеры
- Биржа с 12 акциями (random walk + sector shocks) — графики, портфель, P/L
- Недвижимость в 8 локациях с пассивной арендой и удорожанием
- Случайные события каждые ~90 секунд (налоговые проверки, биржевые шоки, контракты)
- 14 достижений с денежными наградами
- Офлайн-прогресс (50% эффективности до 12 часов)
- Автосохранение, тёмная тема, без рекламы

## Стек

- React 18 + TypeScript + Vite
- Tailwind CSS + кастомные анимации
- Zustand (state management)
- Capacitor 6 (Android wrapper)
- GitHub Actions (сборка APK артефактом на каждый push)

## Локальный запуск (web)

```bash
npm install
npm run dev
```

Откроется на http://localhost:5173

## Сборка APK локально

Требуется Android SDK (через Android Studio или sdkmanager).

```bash
npm install
npm run build
npx cap add android   # только при первом запуске
npm run cap:sync
(cd android && ./gradlew assembleDebug)
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

## Сборка через CI

При каждом push в любую ветку GitHub Actions собирает debug APK и публикует его как артефакт `app-debug-apk`. На релиз — `git tag v1.0.0 && git push --tags`.

## Команды

| Команда | Описание |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Production build (web) |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run cap:sync` | Синк web→android |
| `npm run android:build:debug` | Полный цикл сборки debug APK |

## Лицензия

MIT
