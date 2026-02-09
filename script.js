// Game State
let currentState = {
    score: 0,
    highScore: 0,
    leftItem: null,
    rightItem: null,
    isAnimating: false,
    gameOver: false
};

// DOM Elements
const dom = {
    score: document.getElementById('current-score'),
    highScore: document.getElementById('high-score'),
    cardLeft: document.getElementById('card-left'),
    cardRight: document.getElementById('card-right'),
    nameLeft: document.getElementById('name-left'),
    typeLeft: document.getElementById('type-left'),
    scoreLeft: document.getElementById('score-left'),
    nameRight: document.getElementById('name-right'),
    typeRight: document.getElementById('type-right'),
    scoreRight: document.getElementById('score-right'),
    statRightContainer: document.getElementById('stat-right-container'),
    actionsRight: document.getElementById('actions-right'),
    modal: document.getElementById('game-over-modal'),
    finalScore: document.getElementById('final-score'),
    // Inner BG elements for color updates
    bgLeft: document.querySelector('#card-left .card-bg'),
    bgRight: document.querySelector('#card-right .card-bg')
};

// Formatting
const formatNumber = (num) => {
    return new Intl.NumberFormat('en-US').format(num);
};

// Initialize Game
function initGame() {
    // Load high score from local storage if available
    const savedHigh = localStorage.getItem('famousHighScore');
    if (savedHigh) currentState.highScore = parseInt(savedHigh);
    updateScoreUI();

    currentState.score = 0;
    currentState.gameOver = false;
    dom.modal.classList.add('hidden');

    // Pick initial items
    currentState.leftItem = getRandomItem();
    currentState.rightItem = getRandomItem(currentState.leftItem.id);

    renderGame();
}

function getRandomItem(excludeId = null) {
    let item;
    do {
        item = gameData[Math.floor(Math.random() * gameData.length)];
    } while (item.id === excludeId);
    return item;
}

function renderGame() {
    // Update DOM for Left Card
    dom.nameLeft.textContent = currentState.leftItem.name;
    dom.typeLeft.textContent = currentState.leftItem.type;
    dom.scoreLeft.textContent = formatNumber(currentState.leftItem.fameScore);
    dom.bgLeft.style.background = currentState.leftItem.color;

    // Update DOM for Right Card
    dom.nameRight.textContent = currentState.rightItem.name;
    dom.typeRight.textContent = currentState.rightItem.type;
    dom.scoreRight.textContent = formatNumber(currentState.rightItem.fameScore);
    dom.bgRight.style.background = currentState.rightItem.color;

    // Reset Right Side State
    dom.statRightContainer.classList.add('hidden');
    dom.actionsRight.style.display = 'flex';

    // Reset animations/classes
    dom.cardRight.classList.remove('shake');
}

function handleGuess(isHigher, event) {
    if (currentState.isAnimating || currentState.gameOver) return;
    if (event) event.stopPropagation();

    currentState.isAnimating = true;

    // Show the score
    dom.actionsRight.style.display = 'none';
    dom.statRightContainer.classList.remove('hidden');

    const leftScore = currentState.leftItem.fameScore;
    const rightScore = currentState.rightItem.fameScore;

    // Determine correctness
    // isHigher means User thinks Right > Left
    const correct = (isHigher && rightScore >= leftScore) || (!isHigher && rightScore <= leftScore);

    if (correct) {
        // Success Animation delay then next round
        currentState.score++;
        if (currentState.score > currentState.highScore) {
            currentState.highScore = currentState.score;
            localStorage.setItem('famousHighScore', currentState.highScore);
        }
        updateScoreUI();

        setTimeout(() => {
            advanceRound();
        }, 1500);
    } else {
        // Fail
        dom.cardRight.classList.add('shake');
        setTimeout(() => {
            triggerGameOver();
        }, 1500);
    }
}

function advanceRound() {
    // The winner (right item) moves to the left. 
    // Wait... if they guessed Lower and were right, the Right item is smaller. 
    // Standard game logic: The item you just guessed on moves to the left to become the base for the next question.
    // So rightItem becomes leftItem.

    currentState.leftItem = currentState.rightItem;
    currentState.rightItem = getRandomItem(currentState.leftItem.id);

    // For visual consistency, we could animate the card moving, 
    // but for this MVP simplicity, we'll just re-render.
    renderGame();
    currentState.isAnimating = false;
}

function triggerGameOver() {
    currentState.gameOver = true;
    dom.finalScore.textContent = currentState.score;
    dom.modal.classList.remove('hidden');
    currentState.isAnimating = false;
}

function restartGame() {
    initGame();
}

function updateScoreUI() {
    dom.score.textContent = currentState.score;
    dom.highScore.textContent = currentState.highScore;
}

// Start
initGame();
