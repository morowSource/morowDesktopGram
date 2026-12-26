<div align="center">

<img src="docs/assets/banner.svg" alt="morowGram — независимый клиент Telegram" width="100%" />

<br />

<p>
  <a href="https://github.com/morowSource/morowGram/releases"><img src="https://img.shields.io/badge/version-v152.7-2563EB?style=for-the-badge&labelColor=0B1022" alt="Version v152.7" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-10B981?style=for-the-badge&labelColor=0B1022" alt="License GPL-3.0" /></a>
  <a href="https://t.me/morowgram"><img src="https://img.shields.io/badge/Telegram-@morowgram-2AABEE?style=for-the-badge&logo=telegram&logoColor=white&labelColor=0B1022" alt="Telegram channel" /></a>
  <img src="https://img.shields.io/badge/Tauri-2.x-FFC131?style=for-the-badge&logo=tauri&logoColor=white&labelColor=0B1022" alt="Tauri 2" />
  <img src="https://img.shields.io/badge/TypeScript-6.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0B1022" alt="TypeScript" />
</p>

<p>
  <b><a href="#-возможности">Возможности</a></b> ·
  <b><a href="#-галерея-иконок">Иконки</a></b> ·
  <b><a href="#-сборка-и-ci">Сборка и CI</a></b> ·
  <b><a href="#-локальная-разработка">Разработка</a></b> ·
  <b><a href="#-основа-проекта">Основа</a></b>
</p>

</div>

<img src="docs/assets/divider.svg" alt="" width="100%" />

## ✨ Возможности

<p align="center">
  <img src="docs/assets/features.svg" alt="Ключевые возможности morowGram" width="100%" />
</p>

Все параметры собраны в разделе **«Настройки morowGram»** внутри основных настроек клиента:

| Категория | Что внутри |
| :--- | :--- |
| 🎨 **Оформление** | 10 встроенных цветовых тем, редактор собственных тем, импорт и экспорт тем, компактный режим, квадратные аватарки, моноширинный шрифт, подчёркивание ссылок, размытие медиа |
| 🛡️ **Приватность** | **Нечитайка сообщений** (без автопометки «прочитано», задержка read receipts, ручная отметка непрочитанным), скрытие рекламы, очистка tracking-ссылок, блокировка трекерных доменов, подтверждение внешних ссылок |
| 🗂️ **Локальный архив** | Сохранение удалённых и изменённых сообщений локально в **IndexedDB** на устройстве |
| ⭐ **Локальный Premium** | Клиентские премиум-возможности без серверной подмены |
| 🧹 **Интерфейс** | Скрытие аватарок, статуса «онлайн», историй, бейджей и папок, автоочистка вставленного текста |
| 🧰 **Утилиты** | Очистка текста, проверка ссылок на фишинг, разбор прокси-ссылок, генератор паролей, Base64/URL-кодек, UUID, диагностика, экспорт/импорт и сброс настроек |
| ℹ️ **О приложении** | Экран с выбранной иконкой morowGram, ссылками на GitHub и Telegram-канал |

<img src="docs/assets/divider.svg" alt="" width="100%" />

## 🎨 Галерея иконок

Более **30 цветовых вариантов** логотипа — переключаются для **Android launcher** и **favicon** в веб-версии:

<div align="center">

<p>
  <img src="public/morow-icons/morow.svg" width="46" height="46" alt="morow" title="morow" />
  <img src="public/morow-icons/azure.svg" width="46" height="46" alt="azure" title="azure" />
  <img src="public/morow-icons/cobalt.svg" width="46" height="46" alt="cobalt" title="cobalt" />
  <img src="public/morow-icons/sky.svg" width="46" height="46" alt="sky" title="sky" />
  <img src="public/morow-icons/ice.svg" width="46" height="46" alt="ice" title="ice" />
  <img src="public/morow-icons/cyber.svg" width="46" height="46" alt="cyber" title="cyber" />
  <img src="public/morow-icons/ocean.svg" width="46" height="46" alt="ocean" title="ocean" />
  <img src="public/morow-icons/teal.svg" width="46" height="46" alt="teal" title="teal" />
  <img src="public/morow-icons/turquoise.svg" width="46" height="46" alt="turquoise" title="turquoise" />
  <img src="public/morow-icons/aurora.svg" width="46" height="46" alt="aurora" title="aurora" />
  <img src="public/morow-icons/emerald.svg" width="46" height="46" alt="emerald" title="emerald" />
  <img src="public/morow-icons/mint.svg" width="46" height="46" alt="mint" title="mint" />
  <img src="public/morow-icons/green.svg" width="46" height="46" alt="green" title="green" />
  <img src="public/morow-icons/lime.svg" width="46" height="46" alt="lime" title="lime" />
  <img src="public/morow-icons/gold.svg" width="46" height="46" alt="gold" title="gold" />
</p>

<p>
  <img src="public/morow-icons/amber.svg" width="46" height="46" alt="amber" title="amber" />
  <img src="public/morow-icons/orange.svg" width="46" height="46" alt="orange" title="orange" />
  <img src="public/morow-icons/fire.svg" width="46" height="46" alt="fire" title="fire" />
  <img src="public/morow-icons/sunset.svg" width="46" height="46" alt="sunset" title="sunset" />
  <img src="public/morow-icons/coral.svg" width="46" height="46" alt="coral" title="coral" />
  <img src="public/morow-icons/crimson.svg" width="46" height="46" alt="crimson" title="crimson" />
  <img src="public/morow-icons/rose.svg" width="46" height="46" alt="rose" title="rose" />
  <img src="public/morow-icons/magenta.svg" width="46" height="46" alt="magenta" title="magenta" />
  <img src="public/morow-icons/neon.svg" width="46" height="46" alt="neon" title="neon" />
  <img src="public/morow-icons/violet.svg" width="46" height="46" alt="violet" title="violet" />
  <img src="public/morow-icons/purple.svg" width="46" height="46" alt="purple" title="purple" />
  <img src="public/morow-icons/indigo.svg" width="46" height="46" alt="indigo" title="indigo" />
  <img src="public/morow-icons/midnight.svg" width="46" height="46" alt="midnight" title="midnight" />
  <img src="public/morow-icons/night.svg" width="46" height="46" alt="night" title="night" />
  <img src="public/morow-icons/graphite.svg" width="46" height="46" alt="graphite" title="graphite" />
  <img src="public/morow-icons/silver.svg" width="46" height="46" alt="silver" title="silver" />
</p>

<sub>Пересобрать иконки из исходного шаблона можно командой <code>npm run morow-icons:build</code></sub>

</div>

<img src="docs/assets/divider.svg" alt="" width="100%" />

## 🏗️ Сборка и CI

<p align="center">
  <img src="docs/assets/architecture.svg" alt="Архитектура сборки morowGram" width="100%" />
</p>

| Платформа | Workflow | Артефакты | Параметры |
| :--- | :--- | :--- | :--- |
| **Android** | `.github/workflows/android-build.yml` | `morowgram-arm64.apk` | `lol.morow.gram` · `minSdk 26` · `arm64-v8a` |
| **Windows (x64)** | `.github/workflows/desktop-build.yml` | `morowgram-<версия>-windows-x64-setup.exe` | NSIS-установщик, локальный `dist/` |
| **Linux (x64)** | `.github/workflows/desktop-build.yml` | `.AppImage` и `.deb` | `morowgram-<версия>-linux-x64.*` |
| **Версионирование** | `.github/workflows/version-bump.yml` | Автобамп на push в `main` | `152.6` → `152.7`, после `*.9` → `153.0` |
| **Обслуживание** | `.github/workflows/clear-caches.yml` | Ручная очистка кэша раннеров | Запуск из вкладки Actions |

> **Подсказка:** в репозитории также сохранён `.circleci/config.yml` как альтернативный конфиг для CircleCI. Чтобы пропустить автообновление версии для одного коммита, добавьте `[skip version]` в его сообщение.

<details>
<summary><b>🔑 Секреты репозитория (GitHub Actions)</b></summary>

<br />

Настраиваются в **Settings → Secrets and variables → Actions**:

- `TELEGRAM_API_ID`, `TELEGRAM_API_HASH` — **обязательные** (используются для Android и Desktop сборок);
- `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` — опциональные (если не заданы, Android APK подписывается временным ключом).

Build-номер вычисляется как `major * 10 + minor` (`152.7` → `1527`) и синхронно обновляется в Android `versionCode` / `versionName`, `package.json`, `package-lock.json`, `Cargo.toml`, Tauri-конфиге и `public/version.txt`.

</details>

<img src="docs/assets/divider.svg" alt="" width="100%" />

## 💻 Локальная разработка

```sh
cp .env.example .env
# заполните TELEGRAM_API_ID и TELEGRAM_API_HASH в .env
npm i
npm run dev
```

<details>
<summary><b>Полезные команды</b></summary>

<br />

| Команда | Описание |
| :--- | :--- |
| `npm run dev` | Запуск dev-сервера веб-версии |
| `npm run build:production` | Продакшн-сборка фронтенда в `dist/` |
| `npm run tauri:dev` | Запуск десктопной оболочки Tauri в режиме разработки |
| `npm run tauri:build` | Сборка нативного приложения через Tauri |
| `npm run check` | Проверка TypeScript, ESLint и Stylelint |
| `npm run morow-icons:build` | Генерация цветовых иконок morowGram |

</details>

> Файл `.env` добавлен в `.gitignore` и не должен попадать в репозиторий.

<img src="docs/assets/divider.svg" alt="" width="100%" />

## ⚖️ Основа проекта

Проект является форком [Telegram Web A](https://github.com/Ajaxy/telegram-tt) (**Teact**, **GramJS**, **Tiptap**, **TON** и др.). Оригинальные лицензии и уведомления сохранены в репозитории.

- **GitHub:** [morowSource/morowGram](https://github.com/morowSource/morowGram)
- **Telegram:** [t.me/morowgram](https://t.me/morowgram)
- **Лицензия:** [GPL-3.0-or-later](LICENSE)

<br />

<img src="docs/assets/footer.svg" alt="morowGram" width="100%" />
