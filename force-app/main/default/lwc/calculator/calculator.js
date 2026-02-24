import { LightningElement, track } from 'lwc';
import performCalculation from '@salesforce/apex/CalculatorController.performCalculation';

const OPERATORS = new Set(['+', '-', '*', '/', '^']);
const MAX_DISPLAY_LENGTH = 16;

export default class Calculator extends LightningElement {
    // ─── Reactive State ────────────────────────────────────────
    @track displayValue = '0';
    @track expression = '';
    @track history = [];
    @track showHistory = false;

    // ─── Internal State ────────────────────────────────────────
    _operand1 = null;
    _operator = null;
    _waitingForOperand2 = false;
    _historyCounter = 0;

    // ─── Computed Properties ───────────────────────────────────

    get hasHistory() {
        return this.history.length > 0;
    }

    get historyToggleLabel() {
        return this.showHistory ? '▲' : '▼';
    }

    // ─── Event Handlers ────────────────────────────────────────

    handleButtonClick(event) {
        const value = event.currentTarget.dataset.value;

        if (value === 'C') {
            this.handleClear();
        } else if (value === 'CE') {
            this.handleClearEntry();
        } else if (value === '+/-') {
            this.handleNegate();
        } else if (value === '.') {
            this.handleDecimal();
        } else if (value === '=') {
            this.handleEquals();
        } else if (OPERATORS.has(value)) {
            this.handleOperator(value);
        } else {
            this.handleNumber(value);
        }
    }

    toggleHistory() {
        this.showHistory = !this.showHistory;
    }

    clearHistory() {
        this.history = [];
    }

    handleHistoryClick(event) {
        const entryId = parseInt(event.currentTarget.dataset.id, 10);
        const entry = this.history.find((h) => h.id === entryId);
        if (entry) {
            this.displayValue = String(entry.result);
            this._operand1 = null;
            this._operator = null;
            this._waitingForOperand2 = false;
            this.expression = '';
        }
    }

    // ─── Calculator Logic ──────────────────────────────────────

    handleNumber(num) {
        if (this._waitingForOperand2) {
            this.displayValue = num;
            this._waitingForOperand2 = false;
        } else {
            if (this.displayValue === '0' || this.displayValue === 'Error') {
                this.displayValue = num;
            } else if (this.displayValue.length < MAX_DISPLAY_LENGTH) {
                this.displayValue += num;
            }
        }
    }

    handleDecimal() {
        if (this._waitingForOperand2) {
            this.displayValue = '0.';
            this._waitingForOperand2 = false;
            return;
        }
        if (!this.displayValue.includes('.')) {
            this.displayValue += '.';
        }
    }

    handleNegate() {
        if (this.displayValue !== '0' && this.displayValue !== 'Error') {
            if (this.displayValue.startsWith('-')) {
                this.displayValue = this.displayValue.substring(1);
            } else {
                this.displayValue = '-' + this.displayValue;
            }
        }
    }

    handleOperator(op) {
        const currentValue = parseFloat(this.displayValue);

        if (this._operand1 !== null && !this._waitingForOperand2) {
            // Chain calculation: evaluate the pending operation first
            this._performCalculation(this._operand1, currentValue, this._operator);
        } else {
            this._operand1 = currentValue;
        }

        this._operator = op;
        this._waitingForOperand2 = true;
        this.expression = this._formatExpression(this._operand1, op);
    }

    handleEquals() {
        if (this._operator === null || this._operand1 === null) {
            return;
        }

        const operand2 = parseFloat(this.displayValue);
        const fullExpression = `${this._operand1} ${this._getOperatorSymbol(this._operator)} ${operand2}`;
        this.expression = fullExpression + ' =';

        this._performCalculation(this._operand1, operand2, this._operator, fullExpression);
    }

    handleClear() {
        this.displayValue = '0';
        this.expression = '';
        this._operand1 = null;
        this._operator = null;
        this._waitingForOperand2 = false;
    }

    handleClearEntry() {
        this.displayValue = '0';
    }

    // ─── Apex Integration ──────────────────────────────────────

    async _performCalculation(op1, op2, operator, expressionStr) {
        try {
            const result = await performCalculation({
                operand1: op1,
                operand2: op2,
                operator: operator
            });

            if (result.success) {
                const value = result.value;
                this.displayValue = this._formatResult(value);

                // Add to history if triggered by "="
                if (expressionStr) {
                    this._addToHistory(expressionStr, this.displayValue);
                }

                this._operand1 = value;
            } else {
                this.displayValue = 'Error';
                this.expression = result.errorMessage;
                this._operand1 = null;
            }
        } catch (error) {
            this.displayValue = 'Error';
            this.expression = error?.body?.message || 'Unexpected error';
            this._operand1 = null;
        }

        this._operator = null;
        this._waitingForOperand2 = false;
    }

    // ─── History Management ────────────────────────────────────

    _addToHistory(expressionStr, result) {
        this._historyCounter++;
        const entry = {
            id: this._historyCounter,
            expression: expressionStr,
            result: result
        };
        // Prepend (newest first), cap at 20
        this.history = [entry, ...this.history].slice(0, 20);
    }

    // ─── Formatting Helpers ────────────────────────────────────

    _formatResult(value) {
        if (value === null || value === undefined) {
            return '0';
        }
        const str = String(value);
        if (str.length > MAX_DISPLAY_LENGTH) {
            return parseFloat(value).toExponential(6);
        }
        return str;
    }

    _formatExpression(operand, operator) {
        return `${operand} ${this._getOperatorSymbol(operator)}`;
    }

    _getOperatorSymbol(op) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷',
            '^': '^'
        };
        return symbols[op] || op;
    }
}
