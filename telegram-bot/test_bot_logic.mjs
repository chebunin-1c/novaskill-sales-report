import assert from 'node:assert/strict';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

function extractEmails(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = text.match(EMAIL_REGEX);
  if (!matches) return [];
  return Array.from(new Set(matches.map((item) => item.trim().toLowerCase())));
}

function simulateMessage(text) {
  const trimmed = (text || '').trim();
  if (trimmed === '/start' || trimmed.startsWith('/start ')) {
    return { action: 'help', emails: [] };
  }
  const emails = extractEmails(trimmed);
  if (emails.length === 0) {
    return { action: 'invalid', emails: [] };
  }
  return { action: 'append_rows', emails };
}

// 1. Один email
assert.deepEqual(simulateMessage('founder@novaskill.ru'), {
  action: 'append_rows',
  emails: ['founder@novaskill.ru']
});

// 2. Несколько email с дубликатом в разном регистре
assert.deepEqual(
  simulateMessage('Пишите на HR@Lenivins.ai и test.user+1@gmail.com, копия hr@lenivins.ai'),
  {
    action: 'append_rows',
    emails: ['hr@lenivins.ai', 'test.user+1@gmail.com']
  }
);

// 3. Кириллический текст с email внутри
assert.deepEqual(simulateMessage('Мой рабочий адрес: commercial.lead@edtech-company.io пожалуйста добавь'), {
  action: 'append_rows',
  emails: ['commercial.lead@edtech-company.io']
});

// 4. Сообщение без корректного email
assert.deepEqual(simulateMessage('Привет, запиши меня без почты @ivan'), {
  action: 'invalid',
  emails: []
});

// 5. Команда /start
assert.deepEqual(simulateMessage('/start'), {
  action: 'help',
  emails: []
});

console.log('All 5 Telegram bot parsing tests passed.');
