/**
 * Telegram-бот для Задачи №2 (LENIVINS.AI)
 * Принимает сообщения из Telegram через Webhook и сохраняет email-адреса
 * в лист "Задача 2" привязанной Google Таблицы.
 *
 * Настройка:
 * 1. Откройте вашу Google Таблицу -> Расширения -> Apps Script.
 * 2. Вставьте этот код в Code.gs.
 * 3. Вставьте токен бота от @BotFather в BOT_TOKEN (или сохраните в Script Properties).
 * 4. Разверните как Веб-приложение (Доступ: Все / Anyone).
 * 5. Вставьте URL веб-приложения в WEBHOOK_URL и один раз запустите функцию setWebhook().
 */

const SHEET_NAME = 'Задача 2';
const BOT_TOKEN = PropertiesService.getScriptProperties().getProperty('BOT_TOKEN') || 'PASTE_YOUR_BOT_TOKEN_HERE';
const WEBHOOK_URL = PropertiesService.getScriptProperties().getProperty('WEBHOOK_URL') || 'PASTE_YOUR_WEB_APP_URL_HERE';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

function extractEmails(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = text.match(EMAIL_REGEX);
  if (!matches) return [];
  // Убираем дубликаты в рамках одного сообщения, сохраняя порядок
  return Array.from(new Set(matches.map((item) => item.trim().toLowerCase())));
}

function getOrCreateTargetSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Дата и время', 'Email', 'Username / Имя', 'Chat ID', 'Исходное сообщение']);
    sheet.getRange(1, 1, 1, 5).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sendTelegramMessage(chatId, text) {
  const url = 'https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage';
  const payload = {
    chat_id: chatId,
    text: text
  };
  UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput('ok');
    }

    const update = JSON.parse(e.postData.contents);
    const message = update.message || update.edited_message;
    if (!message || !message.chat || !message.text) {
      return ContentService.createTextOutput('ok');
    }

    const chatId = message.chat.id;
    const text = message.text.trim();
    const sender = message.from || {};
    const senderName = sender.username
      ? '@' + sender.username
      : [sender.first_name, sender.last_name].filter(Boolean).join(' ') || 'unknown';

    if (text === '/start' || text.startsWith('/start ')) {
      sendTelegramMessage(
        chatId,
        'Отправьте любой email-адрес (или текст с email), и он сразу появится на листе «Задача 2» в Google Таблице.'
      );
      return ContentService.createTextOutput('ok');
    }

    const emails = extractEmails(text);
    if (emails.length === 0) {
      sendTelegramMessage(
        chatId,
        'Не удалось найти корректный email в сообщении. Пример: name@company.ru'
      );
      return ContentService.createTextOutput('ok');
    }

    const sheet = getOrCreateTargetSheet();
    const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Europe/Moscow', 'yyyy-MM-dd HH:mm:ss');

    emails.forEach((email) => {
      sheet.appendRow([timestamp, email, senderName, String(chatId), text]);
    });

    const reply = emails.length === 1
      ? 'Сохранено в лист «Задача 2»: ' + emails[0]
      : 'Сохранено в лист «Задача 2» (' + emails.length + '): ' + emails.join(', ');

    sendTelegramMessage(chatId, reply);
  } catch (err) {
    Logger.log('doPost error: ' + err);
  }

  return ContentService.createTextOutput('ok');
}

function doGet() {
  return ContentService.createTextOutput('Telegram bot webhook for Задача 2 is active.');
}

function setWebhook() {
  if (!BOT_TOKEN || BOT_TOKEN === 'PASTE_YOUR_BOT_TOKEN_HERE') {
    throw new Error('Укажите BOT_TOKEN перед запуском setWebhook().');
  }
  if (!WEBHOOK_URL || WEBHOOK_URL === 'PASTE_YOUR_WEB_APP_URL_HERE') {
    throw new Error('Укажите WEBHOOK_URL (URL развёрнутого веб-приложения) перед запуском setWebhook().');
  }

  const url = 'https://api.telegram.org/bot' + BOT_TOKEN + '/setWebhook?url=' + encodeURIComponent(WEBHOOK_URL);
  const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  Logger.log(response.getContentText());
}
