
// ---------- Configuration ----------
const FRUITS = [
    { emoji: '🍎', name: 'سیب' },
    { emoji: '🍌', name: 'موز' },
    { emoji: '🍇', name: 'انگور' },
    { emoji: '🍓', name: 'توت‌فرنگی' },
    { emoji: '🍉', name: 'هندوانه' },
    { emoji: '🍑', name: 'هلو' },
    { emoji: '🍋', name: 'لیمو' },
    { emoji: '🍒', name: 'گیلاس' }
];

const TOTAL_PAIRS = FRUITS.length;
const TOTAL_CARDS = TOTAL_PAIRS * 2;

// ---------- DOM refs ----------
const board = document.getElementById('board');
const attemptsEl = document.getElementById('attempts');
const matchesEl = document.getElementById('matches');
const timerEl = document.getElementById('timer');
const messageEl = document.getElementById('message');
const resetBtn = document.getElementById('resetBtn');
const winOverlay = document.getElementById('winOverlay');
const playAgainBtn = document.getElementById('playAgainBtn');
const winAttempts = document.getElementById('winAttempts');
const winAttemptsNum = document.getElementById('winAttemptsNum');
const winTime = document.getElementById('winTime');

// ---------- State ----------
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let attempts = 0;
let isLocked = false;
let timerInterval = null;
let seconds = 0;
let gameStarted = false;
let timeoutId = null;

// ---------- Helpers ----------
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function formatTime(sec) {
    return String(sec).padStart(2, '0');
}

// ---------- Create Card Data ----------
function buildCardData() {
    const deck = [];
    for (let i = 0; i < TOTAL_PAIRS; i++) {
        deck.push({ id: i, emoji: FRUITS[i].emoji, name: FRUITS[i].name, matched: false, flipped: false });
        deck.push({ id: i, emoji: FRUITS[i].emoji, name: FRUITS[i].name, matched: false, flipped: false });
    }
    return shuffle(deck);
}

// ---------- Render Board ----------
function renderBoard() {
    board.innerHTML = '';
    cards.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        cardEl.dataset.index = index;

        const inner = document.createElement('div');
        inner.className = 'card-inner';

        // Back face
        const back = document.createElement('div');
        back.className = 'card-face card-back';
        const pattern = document.createElement('div');
        pattern.className = 'pattern';
        back.appendChild(pattern);

        // Front face
        const front = document.createElement('div');
        front.className = 'card-face card-front';
        const emojiSpan = document.createElement('span');
        emojiSpan.className = 'emoji';
        emojiSpan.textContent = card.emoji;
        front.appendChild(emojiSpan);

        inner.appendChild(back);
        inner.appendChild(front);
        cardEl.appendChild(inner);

        cardEl.addEventListener('click', () => onCardClick(index));

        board.appendChild(cardEl);
        card.element = cardEl;
    });
}

// ---------- Update UI ----------
function updateStats() {
    attemptsEl.textContent = attempts;
    matchesEl.textContent = matchedPairs;
}

function updateTimer() {
    timerEl.textContent = formatTime(seconds);
}

function setMessage(text, isSuccess = false, isError = false) {
    messageEl.innerHTML = text;
    messageEl.style.borderColor = isSuccess ? 'rgba(34,197,94,0.3)' :
        isError ? 'rgba(244,67,54,0.2)' : 'rgba(255,255,255,0.04)';
    messageEl.style.background = isSuccess ? 'rgba(34,197,94,0.08)' :
        isError ? 'rgba(244,67,54,0.06)' : 'rgba(0,0,0,0.2)';
}

// ---------- Timer ----------
function startTimer() {
    if (gameStarted) return;
    gameStarted = true;
    timerInterval = setInterval(() => {
        seconds++;
        updateTimer();
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function resetTimer() {
    stopTimer();
    seconds = 0;
    gameStarted = false;
    updateTimer();
}

// ---------- Core Game Logic ----------
function onCardClick(index) {
    if (isLocked) return;
    const card = cards[index];
    const el = card.element;

    if (card.matched || card.flipped) return;

    if (!gameStarted && flippedCards.length === 0) {
        startTimer();
    }

    card.flipped = true;
    el.classList.add('flipped');
    flippedCards.push(index);

    if (flippedCards.length === 2) {
        isLocked = true;
        attempts++;
        updateStats();

        const idx1 = flippedCards[0];
        const idx2 = flippedCards[1];
        const card1 = cards[idx1];
        const card2 = cards[idx2];
        const el1 = card1.element;
        const el2 = card2.element;

        if (card1.id === card2.id && idx1 !== idx2) {
            card1.matched = true;
            card2.matched = true;
            card1.flipped = true;
            card2.flipped = true;
            matchedPairs++;
            updateStats();

            el1.classList.add('matched');
            el2.classList.add('matched');

            setMessage(` جفت پیدا شد! (${card1.emoji} ${card1.name})`, true);

            flippedCards = [];
            isLocked = false;

            if (matchedPairs === TOTAL_PAIRS) {
                handleWin();
            }
        } else {
            setMessage(` جفت نیست! دوباره تلاش کن`, false, true);

            el1.classList.add('wrong');
            el2.classList.add('wrong');

            timeoutId = setTimeout(() => {
                if (!card1.matched) {
                    card1.flipped = false;
                    el1.classList.remove('flipped', 'wrong');
                }
                if (!card2.matched) {
                    card2.flipped = false;
                    el2.classList.remove('flipped', 'wrong');
                }
                flippedCards = [];
                isLocked = false;
                setMessage(' کارت‌ها را برگردان و جفت‌های مشابه را پیدا کن');
                timeoutId = null;
            }, 700);
        }
    } else {
        setMessage(` کارت دوم را انتخاب کن ...`);
    }
}

// ---------- Win Handler ----------
function handleWin() {
    stopTimer();
    winAttempts.textContent = attempts;
    winAttemptsNum.textContent = attempts;
    winTime.textContent = seconds;
    setMessage(`🎉 تبریک! همه جفت‌ها رو پیدا کردی!`, true);

    setTimeout(() => {
        winOverlay.classList.add('show');
    }, 400);
}

// ---------- Reset Game ----------
function resetGame() {
    if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
    }

    stopTimer();
    resetTimer();

    cards = buildCardData();
    flippedCards = [];
    matchedPairs = 0;
    attempts = 0;
    isLocked = false;
    gameStarted = false;
    seconds = 0;

    renderBoard();
    updateStats();
    updateTimer();
    setMessage(' بازی جدید شروع شد! موفق باشی');
    winOverlay.classList.remove('show');
}

// ---------- Init ----------
function initGame() {
    cards = buildCardData();
    renderBoard();
    updateStats();
    updateTimer();
    setMessage(' کارت‌ها را برگردان و جفت‌های مشابه را پیدا کن');
    winOverlay.classList.remove('show');
    resetTimer();
    flippedCards = [];
    matchedPairs = 0;
    attempts = 0;
    isLocked = false;
    gameStarted = false;
}

// ---------- Event Listeners ----------
resetBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);

// ---------- Start ----------
initGame();


document.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            resetGame();
        }
    }
    if (e.key === 'Enter' && winOverlay.classList.contains('show')) {
        resetGame();
    }
});

console.log(' بازی حافظه میوه‌ای با ایموجی بارگذاری شد!');
console.log(' وقتی دو کارت هم‌خوانی داشته باشند، سبز می‌شوند و برنمی‌گردند.');
