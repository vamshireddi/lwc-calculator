/**
 * @description Backend controller for the Next-Gen Modern Calculator LWC.
 * Provides server-side arithmetic operations with robust error handling.
 *
 * Supported operators: +, -, *, /, ^ (power/exponentiation)
 *
 * @author Copilot
 * @since 2026-02-24
 */
public with sharing class CalculatorController {

    /** @description Maximum allowed exponent to prevent governor limit issues. */
    private static final Integer MAX_EXPONENT = 1000;

    /**
     * @description Result wrapper returned to the LWC client.
     * Contains either the computed value or an error message.
     */
    public class CalculationResult {
        @AuraEnabled public Decimal value;
        @AuraEnabled public Boolean success;
        @AuraEnabled public String errorMessage;

        /**
         * @description Construct a successful result.
         * @param value The computed value.
         */
        public CalculationResult(Decimal value) {
            this.value = value;
            this.success = true;
            this.errorMessage = null;
        }

        /**
         * @description Construct an error result.
         * @param errorMessage Human-readable error description.
         */
        public CalculationResult(String errorMessage) {
            this.value = null;
            this.success = false;
            this.errorMessage = errorMessage;
        }
    }

    /**
     * @description Perform an arithmetic calculation on two operands.
     * @param operand1 The first operand.
     * @param operand2 The second operand.
     * @param operator The arithmetic operator (+, -, *, /, ^).
     * @return CalculationResult containing the value or error details.
     */
    @AuraEnabled(cacheable=false)
    public static CalculationResult performCalculation(Decimal operand1, Decimal operand2, String operator) {
        // Validate inputs
        if (operand1 == null || operand2 == null) {
            return new CalculationResult('Operands cannot be null.');
        }
        if (String.isBlank(operator)) {
            return new CalculationResult('Operator cannot be blank.');
        }

        String op = operator.trim();

        switch on op {
            when '+' {
                return new CalculationResult(operand1 + operand2);
            }
            when '-' {
                return new CalculationResult(operand1 - operand2);
            }
            when '*', 'x', 'X' {
                return new CalculationResult(operand1 * operand2);
            }
            when '/' {
                if (operand2 == 0) {
                    return new CalculationResult('Cannot divide by zero.');
                }
                return new CalculationResult(operand1.divide(operand2, 10, RoundingMode.HALF_UP));
            }
            when '^' {
                return handlePower(operand1, operand2);
            }
            when else {
                return new CalculationResult('Unsupported operator: ' + op);
            }
        }
    }

    /**
     * @description Handle exponentiation with safety checks.
     * @param base The base number.
     * @param exponent The exponent.
     * @return CalculationResult with the power value or error.
     */
    private static CalculationResult handlePower(Decimal base, Decimal exponent) {
        // Reject non-integer exponents for simplicity
        if (exponent.scale() > 0 && exponent != exponent.setScale(0, RoundingMode.DOWN)) {
            return new CalculationResult('Fractional exponents are not supported.');
        }

        Integer exp = exponent.intValue();

        // Guard against unreasonably large exponents
        if (Math.abs(exp) > MAX_EXPONENT) {
            return new CalculationResult('Exponent magnitude cannot exceed ' + MAX_EXPONENT + '.');
        }

        // 0^0 is conventionally 1
        if (base == 0 && exp == 0) {
            return new CalculationResult(Decimal.valueOf(1));
        }

        // 0 raised to a negative power is undefined (1/0)
        if (base == 0 && exp < 0) {
            return new CalculationResult('Cannot raise zero to a negative power.');
        }

        try {
            Decimal result;
            if (exp >= 0) {
                result = base.pow(exp);
            } else {
                // Negative exponent: base^(-n) = 1 / base^n
                result = Decimal.valueOf(1).divide(base.pow(Math.abs(exp)), 10, RoundingMode.HALF_UP);
            }
            return new CalculationResult(result);
        } catch (Exception e) {
            return new CalculationResult('Power calculation error: ' + e.getMessage());
        }
    }
}
