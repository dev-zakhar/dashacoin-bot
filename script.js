

// Налаштування Telegram Бота
const TELEGRAM_BOT_TOKEN = '8667951679:AAFkwzGY8TGpA6inHOuEmY9E2rdQXUX7q-I'; // Встав сюди ВЕСЬ токен зі скріншота
const TELEGRAM_CHAT_ID = '1401336601'; // Встав свій ID

// Функція відправки повідомлення
function sendToTelegram(message) {
    // encodeURIComponent робить текст безпечним для посилання (перетворює пробіли та емодзі)
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage?chat_id=${TELEGRAM_CHAT_ID}&text=${encodeURIComponent(message)}`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                console.error("Помилка відправки в Telegram");
            }
        })
        .catch(error => console.error("Помилка мережі:", error));
}

// --- 1. Побудова графіка (Chart.js) ---
const ctx = document.getElementById('loveChart').getContext('2d');
const loveChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['День знайомства', 'Перший місяць', 'Сьогодні', 'Завтра', 'Назавжди'],
        datasets: [{
            label: 'Курс DashaCoin (DSC)',
            data: [10, 50, 200, 500, 1000],
            borderColor: '#f0b90b',
            backgroundColor: 'rgba(240, 185, 11, 0.1)',
            fill: true,
            tension: 0.4,
            borderWidth: 3
        }]
    },
    options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
            y: { display: false },
            x: {
                grid: { color: '#333' },
                ticks: { color: '#848e9c' }
            }
        }
    }
});

// --- 2. Логіка Клікера та Апгрейдів ---

// Завантажуємо дані з пам'яті браузера або ставимо стандартні значення
let count = localStorage.getItem('minedKisses') ? parseInt(localStorage.getItem('minedKisses')) : 0;
let clickPower = localStorage.getItem('clickPower') ? parseInt(localStorage.getItem('clickPower')) : 1;
let upgradeCost = localStorage.getItem('upgradeCost') ? parseInt(localStorage.getItem('upgradeCost')) : 50;

// Отримуємо елементи DOM
const kissCountDisplay = document.getElementById('kiss-count');
const coin = document.getElementById('main-coin');
const costDisplay = document.getElementById('upgrade-cost');
const buyBtn = document.getElementById('buy-upgrade-btn');

// Ініціалізуємо екран актуальними даними
kissCountDisplay.innerText = count;
costDisplay.innerText = upgradeCost;

// ОБРОБНИК КЛІКУ ПО МОНЕТІ
coin.addEventListener('click', (e) => {
    // Збільшуємо баланс на силу кліку
    count += clickPower;
    
    // Оновлюємо екран та пам'ять
    kissCountDisplay.innerText = count;
    localStorage.setItem('minedKisses', count);

    // Створюємо анімацію вильоту +N у місці кліку
    createPlusOneAnim(e.clientX, e.clientY, clickPower);
    
    // Відправляємо сповіщення кожні 100 поцілунків
    // Оператор % (залишок від ділення) перевіряє, чи кратне число 100
    if (count > 0 && count % 100 === 0) {
        sendToTelegram(`🔔 Увага! Даша намайнила вже ${count} поцілунків!`);
    }
});

// ЛОГІКА КУПІВЛІ АПГРЕЙДУ
// Функція для красивого повідомлення
function showToast(message) {
    const toast = document.getElementById('custom-notification');
    toast.innerText = message;
    toast.classList.add('show');

    // Через 3 секунди приховуємо
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Оновлений обробник покупки
buyBtn.addEventListener('click', () => {
    if (count >= upgradeCost) {
        count -= upgradeCost;
        clickPower *= 2; 
        upgradeCost *= 3; 

        localStorage.setItem('minedKisses', count);
        localStorage.setItem('clickPower', clickPower);
        localStorage.setItem('upgradeCost', upgradeCost);

        kissCountDisplay.innerText = count;
        costDisplay.innerText = upgradeCost;

        // Показуємо повідомлення їй на екрані
        showToast("Ураааа, тепер у 2 рази більше поцілунків;)");

        // Відправляємо повідомлення тобі в Telegram
        sendToTelegram(`🚀 Даша щойно купила апгрейд! Її сила кліку тепер: ${clickPower}. Залишок на балансі: ${count} DSC.`);
        
    } else {
        showToast("Сонечко ще чуть!");
    }
});

// ФУНКЦІЯ АНІМАЦІЇ
function createPlusOneAnim(x, y, power) {
    const plusOne = document.createElement('div');
    plusOne.innerText = `+${power} 💋`;
    plusOne.className = 'floating-text';
    
    // Позиціювання точно під курсором/пальцем
    plusOne.style.left = (x - 20) + 'px';
    plusOne.style.top = (y - 20) + 'px';
    
    document.body.appendChild(plusOne);
    
    // Видалення через 1 сек (час анімації в CSS)
    setTimeout(() => {
        plusOne.remove();
    }, 1000);
}