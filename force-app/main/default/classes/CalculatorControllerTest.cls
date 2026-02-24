/**
 * @description Comprehensive test class for CalculatorController.
 * Covers all operators, edge cases, error paths, and bulk scenarios.
 * Target: 100% code coverage.
 */
@IsTest
private class CalculatorControllerTest {

    // ─── ADDITION ──────────────────────────────────────────────

    @IsTest
    static void testAddPositiveNumbers() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(10, 5, '+');
        System.assertEquals(true, result.success, 'Addition should succeed');
        System.assertEquals(15, result.value, '10 + 5 = 15');
    }

    @IsTest
    static void testAddNegativeNumbers() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(-3, -7, '+');
        System.assertEquals(true, result.success);
        System.assertEquals(-10, result.value, '-3 + -7 = -10');
    }

    @IsTest
    static void testAddWithZero() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(0, 42, '+');
        System.assertEquals(42, result.value, '0 + 42 = 42');
    }

    @IsTest
    static void testAddDecimals() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(1.5, 2.3, '+');
        System.assertEquals(3.8, result.value, '1.5 + 2.3 = 3.8');
    }

    // ─── SUBTRACTION ───────────────────────────────────────────

    @IsTest
    static void testSubtractPositiveNumbers() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(20, 8, '-');
        System.assertEquals(true, result.success);
        System.assertEquals(12, result.value, '20 - 8 = 12');
    }

    @IsTest
    static void testSubtractResultingNegative() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(3, 10, '-');
        System.assertEquals(-7, result.value, '3 - 10 = -7');
    }

    // ─── MULTIPLICATION ────────────────────────────────────────

    @IsTest
    static void testMultiplyPositiveNumbers() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(6, 7, '*');
        System.assertEquals(true, result.success);
        System.assertEquals(42, result.value, '6 * 7 = 42');
    }

    @IsTest
    static void testMultiplyByZero() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(999, 0, '*');
        System.assertEquals(0, result.value, '999 * 0 = 0');
    }

    @IsTest
    static void testMultiplyWithLowercaseX() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(3, 4, 'x');
        System.assertEquals(true, result.success);
        System.assertEquals(12, result.value, '3 x 4 = 12');
    }

    @IsTest
    static void testMultiplyWithUppercaseX() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, 5, 'X');
        System.assertEquals(true, result.success);
        System.assertEquals(25, result.value, '5 X 5 = 25');
    }

    @IsTest
    static void testMultiplyNegatives() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(-4, -5, '*');
        System.assertEquals(20, result.value, '-4 * -5 = 20');
    }

    // ─── DIVISION ──────────────────────────────────────────────

    @IsTest
    static void testDivideEven() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(100, 4, '/');
        System.assertEquals(true, result.success);
        System.assertEquals(25, result.value, '100 / 4 = 25');
    }

    @IsTest
    static void testDivideWithRemainder() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(10, 3, '/');
        System.assertEquals(true, result.success);
        System.assertEquals(3.3333333333, result.value, '10 / 3 ≈ 3.3333333333');
    }

    @IsTest
    static void testDivideByZero() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(10, 0, '/');
        System.assertEquals(false, result.success, 'Division by zero should fail');
        System.assertEquals('Cannot divide by zero.', result.errorMessage);
    }

    @IsTest
    static void testDivideZeroByNumber() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(0, 5, '/');
        System.assertEquals(true, result.success);
        System.assertEquals(0, result.value, '0 / 5 = 0');
    }

    // ─── POWER / EXPONENTIATION ────────────────────────────────

    @IsTest
    static void testPowerPositive() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(2, 10, '^');
        System.assertEquals(true, result.success);
        System.assertEquals(1024, result.value, '2^10 = 1024');
    }

    @IsTest
    static void testPowerOfZero() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, 0, '^');
        System.assertEquals(true, result.success);
        System.assertEquals(1, result.value, '5^0 = 1');
    }

    @IsTest
    static void testZeroToZero() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(0, 0, '^');
        System.assertEquals(true, result.success);
        System.assertEquals(1, result.value, '0^0 = 1 by convention');
    }

    @IsTest
    static void testPowerNegativeExponent() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(2, -3, '^');
        System.assertEquals(true, result.success);
        System.assertEquals(0.125, result.value.setScale(3, RoundingMode.HALF_UP), '2^-3 = 0.125');
    }

    @IsTest
    static void testZeroToNegativePower() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(0, -2, '^');
        System.assertEquals(false, result.success);
        System.assertEquals('Cannot raise zero to a negative power.', result.errorMessage);
    }

    @IsTest
    static void testFractionalExponent() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(4, 0.5, '^');
        System.assertEquals(false, result.success);
        System.assertEquals('Fractional exponents are not supported.', result.errorMessage);
    }

    @IsTest
    static void testExponentExceedsMax() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(2, 1001, '^');
        System.assertEquals(false, result.success);
        System.assert(result.errorMessage.contains('cannot exceed 1000'), 'Should reject large exponents');
    }

    // ─── ERROR HANDLING ────────────────────────────────────────

    @IsTest
    static void testNullOperand1() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(null, 5, '+');
        System.assertEquals(false, result.success);
        System.assertEquals('Operands cannot be null.', result.errorMessage);
    }

    @IsTest
    static void testNullOperand2() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, null, '+');
        System.assertEquals(false, result.success);
        System.assertEquals('Operands cannot be null.', result.errorMessage);
    }

    @IsTest
    static void testBlankOperator() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, 5, '');
        System.assertEquals(false, result.success);
        System.assertEquals('Operator cannot be blank.', result.errorMessage);
    }

    @IsTest
    static void testNullOperator() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, 5, null);
        System.assertEquals(false, result.success);
        System.assertEquals('Operator cannot be blank.', result.errorMessage);
    }

    @IsTest
    static void testUnsupportedOperator() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(5, 5, '%');
        System.assertEquals(false, result.success);
        System.assert(result.errorMessage.contains('Unsupported operator'), 'Should reject unknown operators');
    }

    @IsTest
    static void testOperatorWithWhitespace() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(10, 5, ' + ');
        System.assertEquals(true, result.success, 'Should trim whitespace from operator');
        System.assertEquals(15, result.value);
    }

    // ─── BULK / STRESS ─────────────────────────────────────────

    @IsTest
    static void testBulkCalculations() {
        // Verify the controller handles many sequential calls without issues
        List<String> operators = new List<String>{ '+', '-', '*', '/', '^' };
        for (String op : operators) {
            CalculatorController.CalculationResult result =
                CalculatorController.performCalculation(10, 2, op);
            System.assertEquals(true, result.success, 'Operator ' + op + ' should succeed');
            System.assertNotEquals(null, result.value, 'Result for ' + op + ' should not be null');
        }
    }

    @IsTest
    static void testLargeNumbers() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(999999999, 999999999, '+');
        System.assertEquals(true, result.success);
        System.assertEquals(1999999998, result.value);
    }

    @IsTest
    static void testVerySmallDecimals() {
        CalculatorController.CalculationResult result =
            CalculatorController.performCalculation(0.000001, 0.000002, '+');
        System.assertEquals(true, result.success);
        System.assertEquals(0.000003, result.value);
    }
}
