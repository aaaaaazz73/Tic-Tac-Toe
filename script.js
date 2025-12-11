const cells = document.querySelectorAll('.cell');
const marqueeText = document.getElementById('marqueeText');
const statusText = document.getElementById('status');
const gameResult = document.getElementById('gameResult');
const restartBtn = document.getElementById('restartBtn');
const xWinsElement = document.getElementById('xWins');
const oWinsElement = document.getElementById('oWins');
const drawsElement = document.getElementById('draws');

let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;

let stats = {
    xWins: 0,
    oWins: 0,
    draws: 0
};

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function initializeGame() {
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    restartBtn.addEventListener('click', restartGame);
    loadStats();
    updateStats();
    gameResult.style.display = 'none';
    updateStatus();
}

function loadStats() {
    const savedStats = localStorage.getItem('ticTacToeStats');
    if (savedStats) {
        stats = JSON.parse(savedStats);
    }
}

function saveStats() {
    localStorage.setItem('ticTacToeStats', JSON.stringify(stats));
}

function updateStats() {
    xWinsElement.textContent = stats.xWins;
    oWinsElement.textContent = stats.oWins;
    drawsElement.textContent = stats.draws;
}

function handleCellClick(event) {
    const cell = event.target;
    const index = parseInt(cell.getAttribute('data-index'));

    if (gameBoard[index] !== '' || !gameActive) {
        return;
    }

    updateCell(cell, index);
    checkResult();
}

function updateCell(cell, index) {
    gameBoard[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add('taken');
    cell.classList.add(currentPlayer.toLowerCase());
}

function changePlayer() {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
}

function updateStatus() {
    if (gameActive) {
        marqueeText.textContent = `輪到 ${currentPlayer} 囉！`;
        gameResult.style.display = 'none';
    }
}

function checkResult() {
    let roundWon = false;
    let winningCombination = null;

    for (let i = 0; i < winningConditions.length; i++) {
        const condition = winningConditions[i];
        const a = gameBoard[condition[0]];
        const b = gameBoard[condition[1]];
        const c = gameBoard[condition[2]];

        if (a === '' || b === '' || c === '') {
            continue;
        }

        if (a === b && b === c) {
            roundWon = true;
            winningCombination = condition;
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = `${currentPlayer} 贏了！🎉`;
        marqueeText.textContent = `${currentPlayer} 贏了！🎉`;
        gameActive = false;
        gameResult.style.display = 'flex';
        highlightWinningCells(winningCombination);

        if (currentPlayer === 'X') {
            stats.xWins++;
            gameResult.classList.add('winner-x');
        } else {
            stats.oWins++;
            gameResult.classList.add('winner-o');
        }
        updateStats();
        saveStats();
        return;
    }

    if (!gameBoard.includes('')) {
        statusText.textContent = '平手囉！😊';
        marqueeText.textContent = '平手囉！😊';
        gameActive = false;
        gameResult.style.display = 'flex';
        gameResult.classList.add('draw');
        stats.draws++;
        updateStats();
        saveStats();
        return;
    }

    changePlayer();
}

function highlightWinningCells(combination) {
    combination.forEach(index => {
        cells[index].classList.add('winning');
    });
}

function restartGame() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'x', 'o', 'winning');
    });

    gameResult.classList.remove('winner-x', 'winner-o', 'draw');
    gameResult.style.display = 'none';
    updateStatus();
}

initializeGame();
