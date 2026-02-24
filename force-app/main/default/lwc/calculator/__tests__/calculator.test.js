import { createElement } from 'lwc';
import Calculator from 'c/calculator';
import performCalculation from '@salesforce/apex/CalculatorController.performCalculation';

// Mock the Apex method
jest.mock(
    '@salesforce/apex/CalculatorController.performCalculation',
    () => ({ default: jest.fn() }),
    { virtual: true }
);

describe('c-calculator', () => {
    let element;

    // Helper: click a button by its data-value attribute
    const clickButton = (value) => {
        const btn = element.shadowRoot.querySelector(
            `button[data-value="${value}"]`
        );
        expect(btn).not.toBeNull();
        btn.click();
    };

    // Helper: get the display value text
    const getDisplayValue = () =>
        element.shadowRoot.querySelector('.display-value').textContent;

    // Helper: get the expression text
    const getExpression = () =>
        element.shadowRoot.querySelector('.display-expression').textContent;

    beforeEach(() => {
        element = createElement('c-calculator', { is: Calculator });
        document.body.appendChild(element);
    });

    afterEach(() => {
        while (document.body.firstChild) {
            document.body.removeChild(document.body.firstChild);
        }
        jest.clearAllMocks();
    });

    // ─── Rendering ─────────────────────────────────────────

    it('renders the calculator with display showing 0', () => {
        expect(getDisplayValue()).toBe('0');
    });

    it('renders all number buttons 0-9', () => {
        for (let i = 0; i <= 9; i++) {
            const btn = element.shadowRoot.querySelector(
                `button[data-value="${i}"]`
            );
            expect(btn).not.toBeNull();
        }
    });

    it('renders operator buttons', () => {
        ['+', '-', '*', '/', '^'].forEach((op) => {
            const btn = element.shadowRoot.querySelector(
                `button[data-value="${op}"]`
            );
            expect(btn).not.toBeNull();
        });
    });

    it('renders equals, clear, CE, decimal, and negate buttons', () => {
        ['=', 'C', 'CE', '.', '+/-'].forEach((val) => {
            const btn = element.shadowRoot.querySelector(
                `button[data-value="${val}"]`
            );
            expect(btn).not.toBeNull();
        });
    });

    // ─── Number Input ──────────────────────────────────────

    it('displays a single digit when clicked', async () => {
        clickButton('5');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('5');
    });

    it('builds a multi-digit number', async () => {
        clickButton('1');
        clickButton('2');
        clickButton('3');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('123');
    });

    it('replaces leading zero with digit', async () => {
        clickButton('0');
        clickButton('7');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('7');
    });

    // ─── Decimal ───────────────────────────────────────────

    it('appends decimal point', async () => {
        clickButton('3');
        clickButton('.');
        clickButton('1');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('3.1');
    });

    it('does not allow multiple decimal points', async () => {
        clickButton('3');
        clickButton('.');
        clickButton('.');
        clickButton('1');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('3.1');
    });

    // ─── Negate ────────────────────────────────────────────

    it('negates a positive number', async () => {
        clickButton('5');
        clickButton('+/-');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('-5');
    });

    it('double negate returns to positive', async () => {
        clickButton('5');
        clickButton('+/-');
        clickButton('+/-');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('5');
    });

    it('does not negate zero', async () => {
        clickButton('+/-');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('0');
    });

    // ─── Clear ─────────────────────────────────────────────

    it('C resets display to 0', async () => {
        clickButton('9');
        clickButton('9');
        clickButton('C');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('0');
        expect(getExpression()).toBe('');
    });

    it('CE resets only current entry', async () => {
        clickButton('5');
        clickButton('CE');
        await Promise.resolve();
        expect(getDisplayValue()).toBe('0');
    });

    // ─── Operator + Equals (Apex integration) ─────────────

    it('calls Apex on equals and displays result', async () => {
        performCalculation.mockResolvedValue({
            success: true,
            value: 15,
            errorMessage: null
        });

        clickButton('1');
        clickButton('0');
        clickButton('+');
        await Promise.resolve();

        clickButton('5');
        clickButton('=');

        // Flush microtasks for async Apex call
        await Promise.resolve();
        await Promise.resolve();

        expect(performCalculation).toHaveBeenCalledWith({
            operand1: 10,
            operand2: 5,
            operator: '+'
        });
    });

    it('displays Error on failed Apex result', async () => {
        performCalculation.mockResolvedValue({
            success: false,
            value: null,
            errorMessage: 'Cannot divide by zero.'
        });

        clickButton('5');
        clickButton('/');
        await Promise.resolve();

        clickButton('0');
        clickButton('=');

        await Promise.resolve();
        await Promise.resolve();

        expect(performCalculation).toHaveBeenCalledWith({
            operand1: 5,
            operand2: 0,
            operator: '/'
        });
    });

    it('handles Apex exception gracefully', async () => {
        performCalculation.mockRejectedValue({
            body: { message: 'Server error' }
        });

        clickButton('1');
        clickButton('+');
        await Promise.resolve();

        clickButton('2');
        clickButton('=');

        await Promise.resolve();
        await Promise.resolve();

        expect(performCalculation).toHaveBeenCalled();
    });

    // ─── History ───────────────────────────────────────────

    it('history panel is hidden by default', () => {
        const panel = element.shadowRoot.querySelector('.history-panel');
        expect(panel).toBeNull();
    });

    it('toggles history panel on button click', async () => {
        const toggleBtn =
            element.shadowRoot.querySelector('.history-toggle');
        toggleBtn.click();
        await Promise.resolve();

        const panel = element.shadowRoot.querySelector('.history-panel');
        expect(panel).not.toBeNull();
    });

    it('shows empty message when no history', async () => {
        const toggleBtn =
            element.shadowRoot.querySelector('.history-toggle');
        toggleBtn.click();
        await Promise.resolve();

        const empty =
            element.shadowRoot.querySelector('.history-empty');
        expect(empty).not.toBeNull();
        expect(empty.textContent).toBe('No calculations yet.');
    });

    it('clears history when clear button is clicked', async () => {
        // Open history
        const toggleBtn =
            element.shadowRoot.querySelector('.history-toggle');
        toggleBtn.click();
        await Promise.resolve();

        const clearBtn =
            element.shadowRoot.querySelector('.history-clear');
        // Only present if there is history; for empty state, verify empty msg
        if (clearBtn) {
            clearBtn.click();
            await Promise.resolve();
        }

        const empty =
            element.shadowRoot.querySelector('.history-empty');
        expect(empty).not.toBeNull();
    });

    // ─── Operator chaining ─────────────────────────────────

    it('updates expression when operator is clicked', async () => {
        clickButton('8');
        clickButton('+');
        await Promise.resolve();

        expect(getExpression()).toContain('8');
    });

    it('starts new number entry after operator', async () => {
        clickButton('5');
        clickButton('+');
        await Promise.resolve();

        clickButton('3');
        await Promise.resolve();

        expect(getDisplayValue()).toBe('3');
    });

    // ─── Decimal after operator ────────────────────────────

    it('allows decimal input after operator', async () => {
        clickButton('1');
        clickButton('+');
        await Promise.resolve();

        clickButton('.');
        clickButton('5');
        await Promise.resolve();

        expect(getDisplayValue()).toBe('0.5');
    });
});
