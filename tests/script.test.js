const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const boardMarkup = html.match(/<div class="game-board">[\s\S]*?<\/div>\s*<script/)[0]
    .replace(/<script$/, '');

function loadGame() {
    document.body.innerHTML = boardMarkup;
    jest.resetModules();
    return require('../script.js');
}

function cells() {
    return Array.from(document.querySelectorAll('[data-cell]'));
}

function click(index) {
    cells()[index].dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}

function fill(marks) {
    cells().forEach((cell, i) => {
        cell.textContent = marks[i] === undefined ? '' : marks[i];
    });
}

let game;
let alertMock;

beforeEach(() => {
    alertMock = jest.fn();
    window.alert = alertMock;
    game = loadGame();
});

describe('board setup', () => {
    test('index.html provides nine cells', () => {
        expect(cells()).toHaveLength(9);
    });

    test('cells start empty', () => {
        expect(cells().every(cell => cell.textContent === '')).toBe(true);
    });
});

describe('checkWin', () => {
    const winningLines = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    test.each(winningLines)('detects a win on line [%i, %i, %i]', (a, b, c) => {
        const marks = Array(9).fill('');
        [a, b, c].forEach(i => {
            marks[i] = 'X';
        });
        fill(marks);
        expect(game.checkWin('X')).toBe(true);
        expect(game.checkWin('O')).toBe(false);
    });

    test('returns false for an empty board', () => {
        expect(game.checkWin('X')).toBe(false);
        expect(game.checkWin('O')).toBe(false);
    });

    test('returns false for a mixed line', () => {
        fill(['X', 'O', 'X', '', '', '', '', '', '']);
        expect(game.checkWin('X')).toBe(false);
        expect(game.checkWin('O')).toBe(false);
    });
});

describe('isDraw', () => {
    test('is false while cells remain empty', () => {
        fill(['X', 'O', 'X', 'O', '', '', '', '', '']);
        expect(game.isDraw()).toBe(false);
    });

    test('is true once every cell is marked', () => {
        fill(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']);
        expect(game.isDraw()).toBe(true);
    });

    test('ignores unexpected cell content', () => {
        fill(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', '?']);
        expect(game.isDraw()).toBe(false);
    });
});

describe('turn handling', () => {
    test('marks X first, then alternates to O', () => {
        click(0);
        expect(cells()[0].textContent).toBe('X');
        click(1);
        expect(cells()[1].textContent).toBe('O');
        click(2);
        expect(cells()[2].textContent).toBe('X');
    });

    test('a cell can only be clicked once', () => {
        click(0);
        click(0);
        expect(cells()[0].textContent).toBe('X');
        click(1);
        expect(cells()[1].textContent).toBe('O');
    });

    test('swapTurns flips the mark used on the next click', () => {
        game.swapTurns();
        click(0);
        expect(cells()[0].textContent).toBe('O');
    });
});

describe('game end', () => {
    test('announces the winner and clears the board', () => {
        // X: 0, 1, 2  O: 3, 4
        [0, 3, 1, 4, 2].forEach(click);
        expect(alertMock).toHaveBeenCalledWith('X wins!');
        expect(cells().every(cell => cell.textContent === '')).toBe(true);
    });

    test('starts the next game with X after a win', () => {
        [0, 3, 1, 4, 2].forEach(click);
        click(8);
        expect(cells()[8].textContent).toBe('X');
    });

    test('announces a draw when the board fills without a winner', () => {
        // X: 0, 1, 5, 6, 7  O: 2, 3, 4, 8
        [0, 2, 1, 3, 5, 4, 6, 8, 7].forEach(click);
        expect(alertMock).toHaveBeenCalledWith('Draw!');
        expect(alertMock).not.toHaveBeenCalledWith('X wins!');
        expect(alertMock).not.toHaveBeenCalledWith('O wins!');
        expect(cells().every(cell => cell.textContent === '')).toBe(true);
    });
});

describe('resetGame', () => {
    test('clears marks and keeps cells clickable', () => {
        fill(['X', 'O', 'X', '', '', '', '', '', '']);
        game.resetGame();
        expect(cells().every(cell => cell.textContent === '')).toBe(true);
        click(0);
        expect(cells()[0].textContent).toBe('X');
    });

    test('cells stay single-use after a reset', () => {
        game.resetGame();
        click(4);
        click(4);
        expect(cells()[4].textContent).toBe('X');
    });
});
