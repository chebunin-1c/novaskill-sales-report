# Тестовое задание LENIVINS.AI — NovaSkill & Telegram-бот

Полная реализация Задачи №1 (интерактивный лендинг-отчёт для коммерческого директора NovaSkill) и Задачи №2 (Telegram-бот `@iloyou###` с сохранением email в Google Таблицу на лист `Задача 2`).

## Структура проекта

- `index.html`, `styles.css`, `app.js`, `favicon.svg` — интерактивный одностраничный отчёт (Задача №1). Работает без сборки, адаптивен до 360 px.
- `telegram-bot/Code.gs` — Google Apps Script Web App для приёма сообщений от Telegram и записи email на лист `Задача 2`.
- `telegram-bot/setup_webhook.py` — вспомогательный скрипт для привязки Telegram Webhook одной командой.
- `telegram-bot/test_bot_logic.mjs` — модульные тесты логики извлечения email.
- `sheet-template/assignment1_summary.tsv` — готовые ячейки для листа `Задание №1` в Google Таблице.

---

## Публикация Задачи №1 (GitHub Pages)

- Опубликованная страница: `https://chebunin-1c.github.io/novaskill-sales-report/`
- Репозиторий: `https://github.com/chebunin-1c/novaskill-sales-report`

Развёртывание идёт напрямую из ветки `main` (папка `/ (root)`).

---

## Настройка Задачи №2 (Telegram-бот + Google Таблица)

1. Создайте новую Google Таблицу и откройте доступ по ссылке («Все, у кого есть ссылка — Читатель»).
2. Переименуйте первый лист в **`Задание №1`** и вставьте содержимое `sheet-template/assignment1_summary.tsv` (заполнив URL опубликованной страницы и репозитория).
3. В Telegram через `@BotFather` создайте бота (`/newbot`) с именем вида **`@iloyou...`** (например, `@iloyou742_bot`) и скопируйте токен.
4. В Google Таблице откройте **Расширения → Apps Script**, вставьте код из `telegram-bot/Code.gs`.
5. Укажите `BOT_TOKEN` в коде (или в **Настройки проекта → Свойства скрипта** как `BOT_TOKEN`).
6. Нажмите **Развернуть → Новое развертывание → Веб-приложение**:
   - Запуск от имени: **Меня**
   - У кого есть доступ: **Все** (Anyone)
   Скопируйте полученный URL вида `https://script.google.com/macros/s/.../exec`.
7. Привяжите webhook либо через функцию `setWebhook()` внутри Apps Script (предварительно указав `WEBHOOK_URL`), либо локально:
   ```bash
   python telegram-bot/setup_webhook.py --token "<BOT_TOKEN>" --url "<WEB_APP_URL>"
   ```
8. Отправьте боту любой email в Telegram — в таблице автоматически создастся лист **`Задача 2`** (если его ещё не было) и появится строка с датой, email, username, chat_id и исходным текстом.

---

## Финальная сдача

Вставьте ссылки на Google Таблицу и Telegram-бота в анкету:
`https://forms.yandex.ru/cloud/6b227b78aeb3521c78550982`
