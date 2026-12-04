const WINNING_COMBINATIONS = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

const cells = document.querySelectorAll('[data-cell]');
let currentTurn = 'X';

bindCells();

function bindCells() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleClick, { once: true });
    });
}

function handleClick(e) {
    const cell = e.target;
    cell.textContent = currentTurn;
    if (checkWin(currentTurn)) {
        endRound(`${currentTurn} wins!`);
    } else if (isDraw()) {
        endRound('Draw!');
    } else {
        swapTurns();
    }
}

function endRound(message) {
    alert(message);
    resetGame();
}

function swapTurns() {
    currentTurn = currentTurn === 'X' ? 'O' : 'X';
}

function checkWin(turn) {
    return WINNING_COMBINATIONS.some(combination => {
        return combination.every(index => cells[index].textContent === turn);
    });
}

function isDraw() {
    return [...cells].every(cell => {
        return cell.textContent === 'X' || cell.textContent === 'O';
    });
}

function resetGame() {
    cells.forEach(cell => {
        cell.textContent = '';
        cell.removeEventListener('click', handleClick);
    });
    bindCells();
    currentTurn = 'X';
}
