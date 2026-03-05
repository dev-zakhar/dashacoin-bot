const TelegramBot = require('node-telegram-bot-api');
const WebSocket = require('ws');

// 1. Налаштування Telegram Бота
const token = 'ТВІЙ_ТОКЕН_БОТА';
const bot = new TelegramBot(token, { polling: true });

// Render автоматично підставить свій порт через process.env.PORT
const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

console.log(`WebSocket сервер запущено на порту ${PORT}`);

let siteSocket = null; // Змінна для зберігання підключеного сайту

// Коли сайт відкривається, він підключається сюди
wss.on('connection', (ws) => {
  console.log('✅ Сайт успішно підключився до бота!');
  siteSocket = ws;

  ws.on('close', () => {
    console.log('❌ Сайт закрито або зв\'язок втрачено.');
    siteSocket = null;
  });
});

// Функція для прямої передачі команд на сайт
function sendCommandToSite(commandData) {
  if (siteSocket && siteSocket.readyState === WebSocket.OPEN) {
    siteSocket.send(JSON.stringify(commandData));
    return true;
  }
  return false;
}

// --- КОМАНДИ З ТЕЛЕГРАМУ ---

bot.onText(/\/bonus (\d+)/, (msg, match) => {
  const amount = parseInt(match[1]);
  const success = sendCommandToSite({ type: 'bonus', value: amount });
  
  if (success) {
    bot.sendMessage(msg.chat.id, `✅ ${amount} DSC відправлено Даші на екран! 💋`);
  } else {
    bot.sendMessage(msg.chat.id, `⚠️ Даша зараз не на сайті (або вкладка закрита).`);
  }
});

bot.onText(/\/msg (.+)/, (msg, match) => {
  const text = match[1];
  const success = sendCommandToSite({ type: 'message', value: text });
  
  if (success) {
    bot.sendMessage(msg.chat.id, `✅ Повідомлення відправлено!`);
  } else {
    bot.sendMessage(msg.chat.id, `⚠️ Сайт не відкрито.`);
  }
});

bot.onText(/\/party/, (msg) => {
  sendCommandToSite({ type: 'animation', value: 'confetti' });
  bot.sendMessage(msg.chat.id, `✅ Запущено конфетті! 🎉`);
});

bot.onText(/\/lock/, (msg) => {
  sendCommandToSite({ type: 'lock', value: true });
  bot.sendMessage(msg.chat.id, `✅ Екран заблоковано! 🔒`);
});

bot.onText(/\/unlock/, (msg) => {
  sendCommandToSite({ type: 'lock', value: false });
  bot.sendMessage(msg.chat.id, `✅ Екран розблоковано! 🔓`);
});

console.log('Бот та WebSocket сервер запущені!');