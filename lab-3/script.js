// DOM: select the display and keypad elements.
const display = document.getElementById('display');
const calculation = document.getElementById('calculation');
const buttons = document.querySelectorAll('.buttons button');

// State: remember the first number, operator, and whether a new number starts next.
let firstNumber = null;
let operator = null;
let startNewNumber = true;
const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function clearCalculator() {
    display.textContent = '0';
    calculation.textContent = 'Ready to calculate';
    firstNumber = null;
    operator = null;
    startNewNumber = true;
}

function enterNumber(number) {
    if (display.textContent === 'Error') clearCalculator();
    if (startNewNumber) {
        display.textContent = number === '.' ? '0.' : number;
        startNewNumber = false;
        if (operator === null) calculation.textContent = 'Ready to calculate';
    } else if (number === '.') {
        if (!display.textContent.includes('.')) display.textContent += '.';
    } else if (display.textContent === '0') {
        display.textContent = number;
    } else if (display.textContent.replace(/[-.]/g, '').length < 12) {
        display.textContent += number;
    }
}

// Logic: use ordinary arithmetic, rather than evaluating a string of code.
function calculate(a, b, operation) {
    if (operation === '+') return a + b;
    if (operation === '-') return a - b;
    if (operation === '*') return a * b;
    if (operation === '/') return b === 0 ? NaN : a / b;
}

function showResult(result) {
    if (!Number.isFinite(result)) {
        display.textContent = 'Error';
        calculation.textContent = 'Cannot calculate this. Press Clear to restart.';
        firstNumber = null;
        operator = null;
        startNewNumber = true;
        return false;
    }
    // Round small floating-point inaccuracies, such as 0.1 + 0.2.
    display.textContent = String(Number(result.toPrecision(12)));
    return true;
}

function chooseOperator(nextOperator) {
    if (display.textContent === 'Error') return;
    const currentNumber = Number(display.textContent);
    if (operator !== null && !startNewNumber) {
        if (!showResult(calculate(firstNumber, currentNumber, operator))) return;
    }
    firstNumber = Number(display.textContent);
    operator = nextOperator;
    calculation.textContent = `${firstNumber} ${symbols[operator]}`;
    startNewNumber = true;
}

function showAnswer() {
    if (operator === null || startNewNumber) return;
    const secondNumber = Number(display.textContent);
    const expression = `${firstNumber} ${symbols[operator]} ${secondNumber} =`;
    if (!showResult(calculate(firstNumber, secondNumber, operator))) return;
    calculation.textContent = expression;
    firstNumber = null;
    operator = null;
    startNewNumber = true;
}

function handleAction(action) {
    if (action === 'clear') clearCalculator();
    if (action === 'equals') showAnswer();
    if (action === 'delete' && !startNewNumber) {
        display.textContent = display.textContent.slice(0, -1);
        if (display.textContent === '' || display.textContent === '-') display.textContent = '0';
    }
    if (action === 'sign' && display.textContent !== 'Error' && (!startNewNumber || operator === null)) {
        display.textContent = String(-Number(display.textContent));
    }
}

// Events: buttons call the same small functions used by the keyboard.
buttons.forEach((button) => {
    button.addEventListener('click', () => {
        if (button.dataset.number !== undefined) enterNumber(button.dataset.number);
        else if (button.dataset.operator) chooseOperator(button.dataset.operator);
        else handleAction(button.dataset.action);
    });
});

document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^[0-9.]$/.test(event.key)) enterNumber(event.key);
    else if (['+', '-', '*', '/'].includes(event.key)) chooseOperator(event.key);
    else if (event.key === '=' || event.key === 'Enter') {
        // Keep native Enter activation working when a button has keyboard focus.
        if (event.key === 'Enter' && event.target.tagName === 'BUTTON') return;
        showAnswer();
    } else if (event.key === 'Escape') clearCalculator();
    else if (event.key === 'Backspace') handleAction('delete');
    else return;
    event.preventDefault();
});
