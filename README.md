# ФФККР Events — мобильное приложение

Мобильное приложение (iOS + Android) Федерации фигурного катания на коньках России: расписания, результаты и протоколы соревнований. Пользователь подписывается на событие по QR-коду или паролю и получает доступ к расписанию, стартовым листам, протоколам и live-результатам.

## Стек
- **Expo (React Native)** — SDK 54, новая архитектура
- **React Navigation** — навигация
- **Firebase** — Firestore (данные), Storage (PDF), Auth (анонимный вход)
- **expo-camera** — сканирование QR-кодов
- **expo-notifications** — push-уведомления

## Запуск (разработка)
```bash
npm install
npx expo start
```
Отсканируй QR из терминала приложением **Expo Go** на телефоне.

## Сборка для сторов (EAS)
```bash
eas build --platform android --profile production   # .aab для Google Play
eas build --platform ios --profile production       # .ipa для App Store
```

## Структура
- `App.tsx` — навигация и корень приложения
- `src/screens/` — экраны (Мои события, Добавить событие, Детали события)
- `src/components/` — иконки папок/PDF/ссылок
- `src/lib/` — работа с Firebase (события, подписки, уведомления)
- `src/firebase.ts` — конфиг Firebase (клиентский, публичный)
- `app.json` / `eas.json` — конфигурация Expo и сборки

Android package: `ru.ffkkr.events`
