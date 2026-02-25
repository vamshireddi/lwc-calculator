# Salesforce LWC Calculator

A **Next-Gen Modern Calculator** built on the Salesforce Platform with a glassmorphism UI.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Lightning Web Components (LWC) |
| UI/UX | SLDS + Custom Glassmorphism CSS |
| Backend | Apex Controller (@AuraEnabled) |
| Testing | Jest (LWC) + Apex Unit Tests |

## Features
<img width="1853" height="1081" alt="image" src="https://github.com/user-attachments/assets/45ecc389-35a2-4281-9cef-60935c1b4e45" />


- **Arithmetic**: Add, Subtract, Multiply, Divide, Power (Exponentiation)
- **Glassmorphism UI**: Frosted glass effect, gradient backgrounds, vibrant hover states
- **Calculation History**: Toggle history panel, click to recall previous results
- **Error Handling**: Division by zero, null inputs, unsupported operators
- **Responsive**: Works on desktop and mobile viewports

## Project Structure

```
force-app/main/default/
  classes/
    CalculatorController.cls          # Apex backend logic
    CalculatorControllerTest.cls      # 31 Apex unit tests
  lwc/calculator/
    calculator.html                   # LWC template
    calculator.js                     # LWC controller
    calculator.css                    # Glassmorphism styles
    calculator.js-meta.xml            # Component config
    __tests__/calculator.test.js      # 24 Jest tests
```

## Test Coverage

| Layer | Tests | Status |
|---|---|---|
| Apex (CalculatorControllerTest) | 31 | All pass |
| Jest (calculator.test.js) | 24 | All pass |
| **Total** | **55** | **All green** |

## Setup

### Prerequisites

- Salesforce CLI (sf)
- Node.js 18+
- A Salesforce org (scratch org or developer edition)

### Install and Deploy

```bash
git clone https://github.com/vamshireddi/lwc-calculator.git
cd lwc-calculator
npm install
sf org login web --alias myOrg
sf deploy metadata --source-dir force-app --target-org myOrg --wait 20
sf apex run test --tests CalculatorControllerTest --result-format human --wait 20
```

### Run Jest Tests

```bash
npm run test:unit
```

## Usage

1. Go to Setup > Tabs > Lightning Component Tabs > New
2. Select the calculator component
3. Add the tab to your Lightning App navigation
4. Or drag it onto any page via Lightning App Builder

## License

MIT
