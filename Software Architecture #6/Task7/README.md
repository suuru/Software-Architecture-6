# React Testing Demo - Shopping Cart Feature

## 🎯 What This Demo Shows

Complete testing strategy for a shopping cart feature with:
- ✅ **Unit Tests** - Pure functions (utilities, formatters, validators)
- ✅ **Integration Tests** - Components + hooks working together
- ✅ **E2E Tests** - Complete user flows from browsing to checkout

## 📊 Testing Pyramid

```
     /\
    /E2E\      ← 2 tests (10%)
   /──────\
  /INTEGR.\   ← 4 tests (20%)
 /──────────\
/UNIT TESTS \ ← 14 tests (70%)
──────────────
```

## 🏗️ Project Structure

```
testing-demo/
├── package.json               # Test scripts and dependencies
├── jest.setup.js              # Jest configuration
├── playwright.config.js       # Playwright E2E config
│
└── src/
    └── features/
        └── cart/
            ├── __tests__/
            │   ├── unit/                    # Pure function tests
            │   │   ├── cartUtils.test.js
            │   │   ├── priceFormatters.test.js
            │   │   └── validators.test.js
            │   │
            │   ├── integration/             # Component + hook tests
            │   │   ├── CartItem.test.jsx
            │   │   ├── CartSummary.test.jsx
            │   │   ├── useCart.test.js
            │   │   └── AddToCartFlow.test.jsx
            │   │
            │   └── e2e/                     # End-to-end tests
            │       ├── checkout.spec.js
            │       └── shopping.spec.js
            │
            ├── utils/                       # Pure functions
            │   ├── cartUtils.js
            │   ├── priceFormatters.js
            │   └── validators.js
            │
            ├── hooks/                       # Custom hooks
            │   └── useCart.js
            │
            └── components/                  # React components
                ├── CartItem.jsx
                └── CartSummary.jsx
```

## 🚀 Quick Start

### Install Dependencies
```bash
npm install
```

### Run Tests
```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# E2E tests
npm run test:e2e

# E2E with UI
npm run test:e2e:ui
```

## 📝 Test Examples

### Unit Test Example

**What:** Testing pure `calculateSubtotal` function

**File:** `__tests__/unit/cartUtils.test.js`

```javascript
describe('calculateSubtotal', () => {
  it('returns 0 for empty cart', () => {
    expect(calculateSubtotal([])).toBe(0);
  });
  
  it('calculates subtotal for multiple items', () => {
    const items = [
      { price: 10, quantity: 2 },
      { price: 15, quantity: 1 }
    ];
    expect(calculateSubtotal(items)).toBe(35);
  });
});
```

**Why this is good:**
- ✅ Tests behavior (what it does), not implementation (how it does it)
- ✅ Descriptive test names
- ✅ Tests edge cases (empty cart)
- ✅ Fast and deterministic

---

### Integration Test Example

**What:** Testing `useCart` hook with state management

**File:** `__tests__/integration/useCart.test.js`

```javascript
describe('useCart Hook', () => {
  it('adds item to cart and calculates total', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem({ id: 1, price: 10 }, 2);
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.subtotal).toBe(20);
  });
});
```

**Why this is good:**
- ✅ Tests hook + state interaction
- ✅ Uses `act()` for state updates
- ✅ Verifies computed values
- ✅ No implementation details exposed

---

### E2E Test Example

**What:** Complete checkout flow from browsing to confirmation

**File:** `__tests__/e2e/checkout.spec.js`

```javascript
test('user completes purchase', async ({ page }) => {
  // Browse products
  await page.goto('/products');
  
  // Add to cart
  await page.click('button:has-text("Add to Cart")');
  
  // Go to checkout
  await page.click('[data-testid="cart-button"]');
  await page.click('button:has-text("Checkout")');
  
  // Fill form and submit
  await page.fill('[name="email"]', 'user@example.com');
  await page.click('button:has-text("Place Order")');
  
  // Verify confirmation
  await expect(page.locator('h1')).toContainText('Order Confirmed');
});
```

**Why this is good:**
- ✅ Tests complete user journey
- ✅ Real browser interactions
- ✅ Verifies critical business flow
- ✅ Tests across multiple pages

## 🧪 Testing Principles

### 1. Test Behavior, Not Implementation

```javascript
// ❌ BAD: Tests implementation details
it('sets items state', () => {
  const hook = useCart();
  expect(hook.state.items).toEqual([]);
});

// ✅ GOOD: Tests behavior
it('starts with empty cart', () => {
  const { result } = renderHook(() => useCart());
  expect(result.current.items).toEqual([]);
});
```

### 2. Make Tests Readable

```javascript
// ❌ BAD: Unclear what's being tested
it('works', () => {
  const r = calc([{p:10,q:2}]);
  expect(r).toBe(20);
});

// ✅ GOOD: Clear and descriptive
it('calculates subtotal for multiple quantities', () => {
  const items = [{ price: 10, quantity: 2 }];
  expect(calculateSubtotal(items)).toBe(20);
});
```

### 3. Keep Tests Deterministic

```javascript
// ❌ BAD: Non-deterministic (uses random/date)
it('applies discount', () => {
  const discount = Math.random() * 100;
  expect(applyDiscount(discount)).toBeLessThan(100);
});

// ✅ GOOD: Always produces same result
it('applies 10% discount', () => {
  expect(applyDiscount(100, 0.10)).toBe(10);
});
```

### 4. Test One Thing

```javascript
// ❌ BAD: Tests multiple concepts
it('cart works', () => {
  cart.addItem(item);
  expect(cart.items).toHaveLength(1);
  cart.removeItem(item.id);
  expect(cart.items).toHaveLength(0);
  cart.clearCart();
  expect(cart.total).toBe(0);
});

// ✅ GOOD: One concept per test
it('adds item to cart', () => {
  cart.addItem(item);
  expect(cart.items).toHaveLength(1);
});

it('removes item from cart', () => {
  cart.addItem(item);
  cart.removeItem(item.id);
  expect(cart.items).toHaveLength(0);
});
```

## 📊 Coverage Goals

| Test Type | Coverage Goal | Purpose |
|-----------|---------------|---------|
| Unit | 90%+ | Pure functions, utilities |
| Integration | 80%+ | Components, hooks |
| E2E | Critical paths | User journeys |

### Coverage Report

```bash
npm run test:coverage
```

Expected output:
```
----------------------|---------|----------|---------|---------|
File                  | % Stmts | % Branch | % Funcs | % Lines |
----------------------|---------|----------|---------|---------|
All files             |   92.5  |   88.3   |   94.1  |   92.8  |
 utils/               |   95.2  |   91.7   |   100   |   95.6  |
 hooks/               |   91.3  |   87.5   |   90.0  |   91.7  |
 components/          |   89.7  |   85.2   |   92.0  |   90.1  |
----------------------|---------|----------|---------|---------|
```

## 🎯 What Each Test Type Covers

### Unit Tests (14 tests)

**cartUtils.test.js** (5 tests)
- `calculateSubtotal` - empty cart, single item, multiple items, decimals
- `calculateTax` - default rate, custom rate, zero subtotal
- `calculateTotal` - with/without discount, negative check
- `applyPromoCode` - invalid code, percentage, fixed, case-insensitive
- `groupItemsByCategory` - multiple categories, no category, empty

**priceFormatters.test.js** (5 tests)
- `formatPrice` - USD default, cents, rounding, zero, large numbers
- `formatDiscount` - zero, positive amount
- `calculateSavings` - amount, percentage, rounding

**validators.test.js** (4 tests)
- `validateQuantity` - valid, non-numeric, min/max, decimals, strings
- `validatePromoCode` - valid, uppercase, empty, length, special chars

### Integration Tests (4 tests)

**useCart.test.js** (1 test)
- Complete hook behavior: add, remove, update, promo, clear

**CartItem.test.jsx** (1 test)
- Component rendering and user interactions

**CartSummary.test.jsx** (1 test)
- Summary calculations and display

**AddToCartFlow.test.jsx** (1 test)
- Multiple components working together

### E2E Tests (2 tests)

**checkout.spec.js** (1 test)
- Complete purchase flow (10 steps)

**shopping.spec.js** (1 test)
- Search, filter, add, update, remove (7 steps)

## 🔧 Test Configuration

### Jest Configuration (package.json)

```json
{
  "jest": {
    "testEnvironment": "jsdom",
    "setupFilesAfterEnv": ["<rootDir>/jest.setup.js"],
    "collectCoverageFrom": [
      "src/**/*.{js,jsx}",
      "!src/**/*.test.{js,jsx}"
    ],
    "coverageThresholds": {
      "global": {
        "branches": 80,
        "functions": 80,
        "lines": 80,
        "statements": 80
      }
    }
  }
}
```

### Playwright Configuration

```javascript
// playwright.config.js
export default {
  testDir: './src/features/cart/__tests__/e2e',
  timeout: 30000,
  retries: 2,
  use: {
    baseURL: 'http://localhost:3000',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  }
};
```

## 🎓 Best Practices Applied

### 1. Arrange-Act-Assert Pattern

```javascript
test('adds item to cart', () => {
  // Arrange
  const { result } = renderHook(() => useCart());
  const product = { id: 1, price: 10 };
  
  // Act
  act(() => {
    result.current.addItem(product, 2);
  });
  
  // Assert
  expect(result.current.items).toHaveLength(1);
  expect(result.current.subtotal).toBe(20);
});
```

### 2. Query by Accessible Elements

```javascript
// ✅ GOOD: User-visible queries
screen.getByRole('button', { name: /add to cart/i })
screen.getByLabelText(/quantity/i)
screen.getByText(/\$29\.99/)

// ❌ BAD: Implementation details
screen.getByTestId('add-button')
screen.getByClassName('quantity-input')
```

### 3. Test Helpers

```javascript
// testHelpers.js
export function createMockProduct(overrides = {}) {
  return {
    id: 1,
    name: 'Test Product',
    price: 10.00,
    ...overrides
  };
}

// In tests
const product = createMockProduct({ price: 25.99 });
```

### 4. Avoid Test Interdependence

```javascript
// ✅ GOOD: Each test independent
describe('Cart', () => {
  beforeEach(() => {
    // Fresh setup for each test
  });
  
  it('test 1', () => { /* ... */ });
  it('test 2', () => { /* ... */ });
});
```

## 📚 Running Specific Tests

```bash
# Run specific file
npm test -- cartUtils.test.js

# Run tests matching pattern
npm test -- --testNamePattern="calculates"

# Run in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Run E2E in headed mode
npm run test:e2e:ui
```

## 🐛 Debugging Tests

### Jest

```javascript
// Add console.log
test('debugging', () => {
  const result = calculateSubtotal(items);
  console.log('Result:', result);
  expect(result).toBe(20);
});

// Use .only to run single test
test.only('this test only', () => {
  // ...
});
```

### Playwright

```javascript
// Add page.pause() to debug
test('debugging e2e', async ({ page }) => {
  await page.goto('/products');
  await page.pause(); // Opens inspector
  await page.click('button');
});

// Run with --debug flag
// npm run test:e2e -- --debug
```

## ✅ Checklist for Writing Tests

### Before Writing Tests
- [ ] Understand what behavior to test
- [ ] Identify edge cases
- [ ] Plan test scenarios
- [ ] Choose appropriate test type

### While Writing Tests
- [ ] Use descriptive test names
- [ ] Follow Arrange-Act-Assert
- [ ] Test one thing per test
- [ ] Make tests deterministic
- [ ] Keep tests independent

### After Writing Tests
- [ ] Run tests and verify they pass
- [ ] Check coverage report
- [ ] Review test readability
- [ ] Ensure tests are maintainable

## 🎯 Summary

### Test Distribution
- **70% Unit Tests** - Fast, focused, many tests
- **20% Integration Tests** - Component behavior
- **10% E2E Tests** - Critical user paths

### Key Principles
- ✅ Test behavior, not implementation
- ✅ Make tests readable and focused
- ✅ Ensure deterministic results
- ✅ Keep tests independent
- ✅ Use meaningful assertions

### Success Criteria
- 90%+ unit test coverage
- 80%+ integration test coverage
- All critical paths have E2E tests
- Tests run fast (<5s for unit/integration)
- Tests provide confidence to refactor

**Remember:** Good tests are an investment that pays off every time you refactor or add features!
