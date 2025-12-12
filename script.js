const cells = document.querySelectorAll('.cell');
const marqueeText = document.getElementById('marqueeText');
const restartBtn = document.getElementById('restartBtn');
const xWinsElement = document.getElementById('xWins');
const oWinsElement = document.getElementById('oWins');
const drawsElement = document.getElementById('draws');
const xLabel = document.getElementById('xLabel');
const oLabel = document.getElementById('oLabel');
const pvpBtn = document.getElementById('pvpBtn');
const aiBtn = document.getElementById('aiBtn');

let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let isAIMode = false;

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
    pvpBtn.addEventListener('click', () => setGameMode(false));
    aiBtn.addEventListener('click', () => setGameMode(true));
    loadStats();
    updateStats();
    updateLabels();
    updateStatus();
}

function setGameMode(aiMode) {
    isAIMode = aiMode;
    pvpBtn.classList.toggle('active', !aiMode);
    aiBtn.classList.toggle('active', aiMode);

    // 更新計分板標籤
    updateLabels();

    // 切換模式時將計數歸零
    stats.xWins = 0;
    stats.oWins = 0;
    stats.draws = 0;
    updateStats();
    saveStats();

    restartGame();
}

function updateLabels() {
    if (isAIMode) {
        xLabel.textContent = '玩家';
        oLabel.textContent = '電腦';
    } else {
        xLabel.textContent = '玩家 X';
        oLabel.textContent = '玩家 O';
    }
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

    // 在 AI 模式下，玩家只能下 X
    if (isAIMode && currentPlayer === 'O') {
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

    // 如果是 AI 模式且輪到 O，讓 AI 下棋
    if (isAIMode && currentPlayer === 'O') {
        makeAIMove();
    }
}

function updateStatus() {
    if (gameActive) {
        marqueeText.textContent = `輪到 ${currentPlayer} 囉！`;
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
        marqueeText.textContent = `${currentPlayer} 贏了！🎉`;
        gameActive = false;
        highlightWinningCells(winningCombination);

        if (currentPlayer === 'X') {
            stats.xWins++;
        } else {
            stats.oWins++;
        }
        updateStats();
        saveStats();
        return;
    }

    if (!gameBoard.includes('')) {
        marqueeText.textContent = '平手囉！😊';
        gameActive = false;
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

// AI 相關函數
function makeAIMove() {
    if (!gameActive || currentPlayer !== 'O' || !isAIMode) return;

    // 延遲一點讓玩家看到變化
    setTimeout(() => {
        const move = getAIMove();
        if (move !== -1) {
            updateCell(cells[move], move);
            checkResult();
        }
    }, 500);
}

function getAIMove() {
    // 100% 使用策略
    // 1. 先檢查是否能贏
    const winMove = findWinningMove('O');
    if (winMove !== -1) return winMove;

    // 2. 再檢查是否需要防守
    const blockMove = findWinningMove('X');
    if (blockMove !== -1) return blockMove;

    // 3. 使用位置優先級策略
    const strategicMove = getStrategicMove();
    if (strategicMove !== -1) return strategicMove;

    // 4. 如果以上都不適用，隨機選擇
    return getRandomMove();
}

function findWinningMove(player) {
    for (let condition of winningConditions) {
        const [a, b, c] = condition;
        const values = [gameBoard[a], gameBoard[b], gameBoard[c]];

        // 如果有兩個是該玩家的棋子，且有一個空位
        if (values.filter(v => v === player).length === 2 && values.includes('')) {
            if (gameBoard[a] === '') return a;
            if (gameBoard[b] === '') return b;
            if (gameBoard[c] === '') return c;
        }
    }
    return -1;
}

function getStrategicMove() {
    // 位置優先級：中心 > 角落 > 邊緣
    const center = 4;
    const corners = [0, 2, 6, 8];
    const edges = [1, 3, 5, 7];

    // 優先占中心
    if (gameBoard[center] === '') return center;

    // 其次占角落
    const availableCorners = corners.filter(pos => gameBoard[pos] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // 最後占邊緣
    const availableEdges = edges.filter(pos => gameBoard[pos] === '');
    if (availableEdges.length > 0) {
        return availableEdges[Math.floor(Math.random() * availableEdges.length)];
    }

    return -1;
}

function getRandomMove() {
    const availableMoves = [];
    gameBoard.forEach((cell, index) => {
        if (cell === '') availableMoves.push(index);
    });

    if (availableMoves.length === 0) return -1;
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function restartGame() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('taken', 'x', 'o', 'winning');
    });

    updateStatus();
}

initializeGame();
