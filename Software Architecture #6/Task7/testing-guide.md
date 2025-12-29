# React Testing Guide

## 📋 Overview

Complete testing strategy for a **Shopping Cart** feature covering:
- ✅ **Unit Tests** - Pure functions, utilities
- ✅ **Integration Tests** - Components + hooks
- ✅ **E2E Tests** - Full user flows

---

## 🎯 Feature: Shopping Cart

### User Stories
1. **Add to Cart**: User can add products to cart
2. **Update Quantity**: User can change item quantities
3. **Remove Items**: User can remove items from cart
4. **View Total**: User sees accurate cart total
5. **Apply Discount**: User can apply promo codes

---

## 🧪 Testing Pyramid

```
         /\
        /  \  E2E Tests (Few)
       /────\  - Complete user flows
      /      \ - Browser automation
     /────────\ Integration Tests (Some)
    /          \ - Components + hooks
   /────────────\ - React Testing Library
  /              \ Unit Tests (Many)
 /────────────────\ - Pure functions
/                  \ - Jest
──────────────────────
```

### Distribution:
- **70%** Unit Tests - Fast, focused, many
- **20%** Integration Tests - Component behavior
- **10%** E2E Tests - Critical user paths

---

## 📦 Test Structure

```
src/
├── features/
│   └── cart/
│       ├── __tests__/
│       │   ├── unit/
│       │   │   ├── cartUtils.test.js
│       │   │   ├── priceFormatters.test.js
│       │   │   └── validators.test.js
│       │   │
│       │   ├── integration/
│       │   │   ├── CartItem.test.jsx
│       │   │   ├── CartSummary.test.jsx
│       │   │   ├── useCart.test.js
│       │   │   └── AddToCartFlow.test.jsx
│       │   │
│       │   └── e2e/
│       │       ├── checkout.spec.js
│       │       └── shopping.spec.js
│       │
│       ├── utils/
│       │   ├── cartUtils.js
│       │   ├── priceFormatters.js
│       │   └── validators.js
│       │
│       ├── hooks/
│       │   └── useCart.js
│       │
│       └── components/
│           ├── CartItem.jsx
│           └── CartSummary.jsx
```

---

## 🔬 Unit Tests

### What to Test:
- Pure functions
- Data transformations
- Calculations
- Validation logic
- Formatters

### Principles:
- ✅ Fast (milliseconds)
- ✅ Isolated (no dependencies)
- ✅ Deterministic (same input = same output)
- ✅ Focused (one thing per test)

---

### Example 1: Cart Utilities

```javascript
// utils/cartUtils.js
export function calculateSubtotal(items) {
  return items.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
}

export function calculateTax(subtotal, taxRate = 0.08) {
  return subtotal * taxRate;
}

export function calculateTotal(subtotal, tax, discount = 0) {
  return Math.max(0, subtotal + tax - discount);
}

export function applyPromoCode(code, subtotal) {
  const codes = {
    'SAVE10': { type: 'percentage', value: 0.10 },
    'SAVE20': { type: 'percentage', value: 0.20 },
    'FLAT5': { type: 'fixed', value: 5 },
    'FLAT10': { type: 'fixed', value: 10 },
  };
  
  const promo = codes[code.toUpperCase()];
  if (!promo) return { valid: false, discount: 0 };
  
  const discount = promo.type === 'percentage' 
    ? subtotal * promo.value
    : promo.value;
  
  return { valid: true, discount };
}

export function groupItemsByCategory(items) {
  return items.reduce((acc, item) => {
    const category = item.category || 'Other';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(item);
    return acc;
  }, {});
}
```

```javascript
// __tests__/unit/cartUtils.test.js
import {
  calculateSubtotal,
  calculateTax,
  calculateTotal,
  applyPromoCode,
  groupItemsByCategory
} from '../../utils/cartUtils';

describe('Cart Utilities', () => {
  describe('calculateSubtotal', () => {
    it('returns 0 for empty cart', () => {
      expect(calculateSubtotal([])).toBe(0);
    });
    
    it('calculates subtotal for single item', () => {
      const items = [{ price: 10, quantity: 2 }];
      expect(calculateSubtotal(items)).toBe(20);
    });
    
    it('calculates subtotal for multiple items', () => {
      const items = [
        { price: 10, quantity: 2 },
        { price: 15, quantity: 1 },
        { price: 5, quantity: 3 }
      ];
      expect(calculateSubtotal(items)).toBe(50);
    });
    
    it('handles decimal prices correctly', () => {
      const items = [
        { price: 10.99, quantity: 2 },
        { price: 5.50, quantity: 1 }
      ];
      expect(calculateSubtotal(items)).toBeCloseTo(27.48, 2);
    });
  });
  
  describe('calculateTax', () => {
    it('calculates tax with default rate', () => {
      expect(calculateTax(100)).toBe(8);
    });
    
    it('calculates tax with custom rate', () => {
      expect(calculateTax(100, 0.10)).toBe(10);
    });
    
    it('returns 0 tax for 0 subtotal', () => {
      expect(calculateTax(0)).toBe(0);
    });
  });
  
  describe('calculateTotal', () => {
    it('calculates total without discount', () => {
      expect(calculateTotal(100, 8, 0)).toBe(108);
    });
    
    it('calculates total with discount', () => {
      expect(calculateTotal(100, 8, 10)).toBe(98);
    });
    
    it('returns 0 if discount exceeds subtotal + tax', () => {
      expect(calculateTotal(100, 8, 200)).toBe(0);
    });
  });
  
  describe('applyPromoCode', () => {
    it('returns invalid for unknown code', () => {
      const result = applyPromoCode('INVALID', 100);
      expect(result).toEqual({ valid: false, discount: 0 });
    });
    
    it('applies percentage discount correctly', () => {
      const result = applyPromoCode('SAVE10', 100);
      expect(result).toEqual({ valid: true, discount: 10 });
    });
    
    it('applies fixed discount correctly', () => {
      const result = applyPromoCode('FLAT5', 100);
      expect(result).toEqual({ valid: true, discount: 5 });
    });
    
    it('is case-insensitive', () => {
      const result = applyPromoCode('save10', 100);
      expect(result.valid).toBe(true);
    });
  });
  
  describe('groupItemsByCategory', () => {
    it('groups items by category', () => {
      const items = [
        { id: 1, name: 'Laptop', category: 'Electronics' },
        { id: 2, name: 'Mouse', category: 'Electronics' },
        { id: 3, name: 'Desk', category: 'Furniture' }
      ];
      
      const result = groupItemsByCategory(items);
      
      expect(result.Electronics).toHaveLength(2);
      expect(result.Furniture).toHaveLength(1);
    });
    
    it('handles items without category', () => {
      const items = [
        { id: 1, name: 'Item' }
      ];
      
      const result = groupItemsByCategory(items);
      
      expect(result.Other).toHaveLength(1);
    });
    
    it('returns empty object for empty array', () => {
      expect(groupItemsByCategory([])).toEqual({});
    });
  });
});
```

**Key Points:**
- ✅ Each test is independent
- ✅ Clear test names describe behavior
- ✅ Tests edge cases (empty, zero, negative)
- ✅ Uses exact values, not implementation details

---

### Example 2: Price Formatters

```javascript
// utils/priceFormatters.js
export function formatPrice(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

export function formatDiscount(discount) {
  if (discount === 0) return 'No discount';
  return `-${formatPrice(discount)}`;
}

export function calculateSavings(originalPrice, discountedPrice) {
  const savings = originalPrice - discountedPrice;
  const percentage = (savings / originalPrice) * 100;
  
  return {
    amount: savings,
    percentage: Math.round(percentage),
    formatted: `Save ${formatPrice(savings)} (${Math.round(percentage)}%)`
  };
}
```

```javascript
// __tests__/unit/priceFormatters.test.js
import {
  formatPrice,
  formatDiscount,
  calculateSavings
} from '../../utils/priceFormatters';

describe('Price Formatters', () => {
  describe('formatPrice', () => {
    it('formats USD by default', () => {
      expect(formatPrice(10)).toBe('$10.00');
    });
    
    it('formats with cents', () => {
      expect(formatPrice(10.50)).toBe('$10.50');
    });
    
    it('rounds to 2 decimal places', () => {
      expect(formatPrice(10.999)).toBe('$11.00');
    });
    
    it('handles zero', () => {
      expect(formatPrice(0)).toBe('$0.00');
    });
    
    it('formats large numbers with commas', () => {
      expect(formatPrice(1234.56)).toBe('$1,234.56');
    });
  });
  
  describe('formatDiscount', () => {
    it('shows no discount for zero', () => {
      expect(formatDiscount(0)).toBe('No discount');
    });
    
    it('formats discount with minus sign', () => {
      expect(formatDiscount(10)).toBe('-$10.00');
    });
  });
  
  describe('calculateSavings', () => {
    it('calculates savings correctly', () => {
      const result = calculateSavings(100, 80);
      
      expect(result.amount).toBe(20);
      expect(result.percentage).toBe(20);
      expect(result.formatted).toContain('$20.00');
      expect(result.formatted).toContain('20%');
    });
    
    it('rounds percentage', () => {
      const result = calculateSavings(100, 66.66);
      
      expect(result.percentage).toBe(33);
    });
    
    it('handles no savings', () => {
      const result = calculateSavings(100, 100);
      
      expect(result.amount).toBe(0);
      expect(result.percentage).toBe(0);
    });
  });
});
```

---

### Example 3: Validators

```javascript
// utils/validators.js
export function validateQuantity(quantity) {
  const num = Number(quantity);
  
  if (isNaN(num)) {
    return { valid: false, error: 'Quantity must be a number' };
  }
  
  if (num < 1) {
    return { valid: false, error: 'Quantity must be at least 1' };
  }
  
  if (num > 99) {
    return { valid: false, error: 'Maximum quantity is 99' };
  }
  
  if (!Number.isInteger(num)) {
    return { valid: false, error: 'Quantity must be a whole number' };
  }
  
  return { valid: true, value: num };
}

export function validatePromoCode(code) {
  if (!code || code.trim() === '') {
    return { valid: false, error: 'Promo code cannot be empty' };
  }
  
  if (code.length < 4 || code.length > 20) {
    return { valid: false, error: 'Promo code must be 4-20 characters' };
  }
  
  if (!/^[A-Z0-9]+$/i.test(code)) {
    return { valid: false, error: 'Promo code can only contain letters and numbers' };
  }
  
  return { valid: true, value: code.toUpperCase() };
}
```

```javascript
// __tests__/unit/validators.test.js
import {
  validateQuantity,
  validatePromoCode
} from '../../utils/validators';

describe('Validators', () => {
  describe('validateQuantity', () => {
    it('accepts valid quantity', () => {
      const result = validateQuantity(5);
      expect(result.valid).toBe(true);
      expect(result.value).toBe(5);
    });
    
    it('rejects non-numeric input', () => {
      const result = validateQuantity('abc');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('number');
    });
    
    it('rejects quantity less than 1', () => {
      const result = validateQuantity(0);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at least 1');
    });
    
    it('rejects quantity greater than 99', () => {
      const result = validateQuantity(100);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Maximum');
    });
    
    it('rejects decimal quantities', () => {
      const result = validateQuantity(1.5);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('whole number');
    });
    
    it('accepts string numbers', () => {
      const result = validateQuantity('5');
      expect(result.valid).toBe(true);
      expect(result.value).toBe(5);
    });
  });
  
  describe('validatePromoCode', () => {
    it('accepts valid promo code', () => {
      const result = validatePromoCode('SAVE10');
      expect(result.valid).toBe(true);
      expect(result.value).toBe('SAVE10');
    });
    
    it('converts to uppercase', () => {
      const result = validatePromoCode('save10');
      expect(result.value).toBe('SAVE10');
    });
    
    it('rejects empty code', () => {
      const result = validatePromoCode('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('empty');
    });
    
    it('rejects code with whitespace only', () => {
      const result = validatePromoCode('   ');
      expect(result.valid).toBe(false);
    });
    
    it('rejects code too short', () => {
      const result = validatePromoCode('ABC');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('4-20');
    });
    
    it('rejects code too long', () => {
      const result = validatePromoCode('A'.repeat(21));
      expect(result.valid).toBe(false);
    });
    
    it('rejects code with special characters', () => {
      const result = validatePromoCode('SAVE-10');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('letters and numbers');
    });
  });
});
```

**Key Points:**
- ✅ Tests all edge cases
- ✅ Clear error messages
- ✅ Tests both valid and invalid inputs
- ✅ Each test is self-contained

---

## 🔗 Integration Tests

### What to Test:
- Component + hook interaction
- User interactions
- State updates
- Side effects (API calls)

### Tools:
- React Testing Library
- Jest
- MSW (Mock Service Worker) for API mocking

### Principles:
- ✅ Test behavior, not implementation
- ✅ Query by user-visible elements
- ✅ Interact like a user would
- ✅ Assert on visible changes

---

### Example 1: useCart Hook

```javascript
// hooks/useCart.js
import { useState, useCallback } from 'react';
import { calculateSubtotal, calculateTax, calculateTotal } from '../utils/cartUtils';

export function useCart() {
  const [items, setItems] = useState([]);
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);
  
  const addItem = useCallback((product, quantity = 1) => {
    setItems(prevItems => {
      const existing = prevItems.find(item => item.id === product.id);
      
      if (existing) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...prevItems, { ...product, quantity }];
    });
  }, []);
  
  const removeItem = useCallback((productId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
  }, []);
  
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) {
      removeItem(productId);
      return;
    }
    
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeItem]);
  
  const applyPromo = useCallback((code) => {
    const subtotal = calculateSubtotal(items);
    const result = applyPromoCode(code, subtotal);
    
    if (result.valid) {
      setPromoCode(code);
      setDiscount(result.discount);
    }
    
    return result;
  }, [items]);
  
  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode('');
    setDiscount(0);
  }, []);
  
  const subtotal = calculateSubtotal(items);
  const tax = calculateTax(subtotal);
  const total = calculateTotal(subtotal, tax, discount);
  
  return {
    items,
    subtotal,
    tax,
    discount,
    total,
    promoCode,
    addItem,
    removeItem,
    updateQuantity,
    applyPromo,
    clearCart
  };
}
```

```javascript
// __tests__/integration/useCart.test.js
import { renderHook, act } from '@testing-library/react';
import { useCart } from '../../hooks/useCart';

describe('useCart Hook', () => {
  const mockProduct = {
    id: 1,
    name: 'Test Product',
    price: 10.00
  };
  
  it('starts with empty cart', () => {
    const { result } = renderHook(() => useCart());
    
    expect(result.current.items).toEqual([]);
    expect(result.current.subtotal).toBe(0);
    expect(result.current.total).toBe(0);
  });
  
  it('adds item to cart', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 2);
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(2);
    expect(result.current.subtotal).toBe(20);
  });
  
  it('increments quantity for existing item', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 1);
      result.current.addItem(mockProduct, 2);
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.items[0].quantity).toBe(3);
  });
  
  it('removes item from cart', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 1);
    });
    
    expect(result.current.items).toHaveLength(1);
    
    act(() => {
      result.current.removeItem(mockProduct.id);
    });
    
    expect(result.current.items).toHaveLength(0);
  });
  
  it('updates item quantity', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 1);
      result.current.updateQuantity(mockProduct.id, 5);
    });
    
    expect(result.current.items[0].quantity).toBe(5);
    expect(result.current.subtotal).toBe(50);
  });
  
  it('removes item when quantity updated to 0', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 1);
      result.current.updateQuantity(mockProduct.id, 0);
    });
    
    expect(result.current.items).toHaveLength(0);
  });
  
  it('calculates tax correctly', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 10); // $100 subtotal
    });
    
    expect(result.current.tax).toBe(8); // 8% tax
  });
  
  it('applies valid promo code', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 10); // $100 subtotal
    });
    
    let promoResult;
    act(() => {
      promoResult = result.current.applyPromo('SAVE10');
    });
    
    expect(promoResult.valid).toBe(true);
    expect(result.current.discount).toBe(10);
    expect(result.current.total).toBe(98); // 100 + 8 - 10
  });
  
  it('rejects invalid promo code', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 10);
    });
    
    let promoResult;
    act(() => {
      promoResult = result.current.applyPromo('INVALID');
    });
    
    expect(promoResult.valid).toBe(false);
    expect(result.current.discount).toBe(0);
  });
  
  it('clears cart completely', () => {
    const { result } = renderHook(() => useCart());
    
    act(() => {
      result.current.addItem(mockProduct, 5);
      result.current.applyPromo('SAVE10');
    });
    
    expect(result.current.items).toHaveLength(1);
    expect(result.current.discount).toBeGreaterThan(0);
    
    act(() => {
      result.current.clearCart();
    });
    
    expect(result.current.items).toHaveLength(0);
    expect(result.current.discount).toBe(0);
    expect(result.current.promoCode).toBe('');
  });
});
```

**Key Points:**
- ✅ Tests complete hook behavior
- ✅ Uses `act()` for state updates
- ✅ Tests interactions between methods
- ✅ Validates calculated values

---

### Example 2: CartItem Component

```javascript
// components/CartItem.jsx
import React from 'react';
import { formatPrice } from '../utils/priceFormatters';

export function CartItem({ item, onUpdateQuantity, onRemove }) {
  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value)) {
      onUpdateQuantity(item.id, value);
    }
  };
  
  return (
    <div data-testid={`cart-item-${item.id}`}>
      <img src={item.image} alt={item.name} />
      <div>
        <h3>{item.name}</h3>
        <p>{formatPrice(item.price)}</p>
      </div>
      
      <div>
        <label htmlFor={`quantity-${item.id}`}>Quantity:</label>
        <input
          id={`quantity-${item.id}`}
          type="number"
          value={item.quantity}
          onChange={handleQuantityChange}
          min="1"
          max="99"
        />
      </div>
      
      <div>
        <p>Subtotal: {formatPrice(item.price * item.quantity)}</p>
      </div>
      
      <button
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.name} from cart`}
      >
        Remove
      </button>
    </div>
  );
}
```

```javascript
// __tests__/integration/CartItem.test.jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartItem } from '../../components/CartItem';

describe('CartItem Component', () => {
  const mockItem = {
    id: 1,
    name: 'Test Product',
    price: 25.99,
    quantity: 2,
    image: 'test.jpg'
  };
  
  const mockOnUpdateQuantity = jest.fn();
  const mockOnRemove = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('renders item details', () => {
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('$25.99')).toBeInTheDocument();
    expect(screen.getByDisplayValue('2')).toBeInTheDocument();
  });
  
  it('displays correct subtotal', () => {
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    // 25.99 * 2 = 51.98
    expect(screen.getByText(/\$51\.98/)).toBeInTheDocument();
  });
  
  it('calls onUpdateQuantity when quantity changes', async () => {
    const user = userEvent.setup();
    
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    const quantityInput = screen.getByLabelText(/quantity/i);
    
    await user.clear(quantityInput);
    await user.type(quantityInput, '5');
    
    expect(mockOnUpdateQuantity).toHaveBeenCalledWith(1, 5);
  });
  
  it('calls onRemove when remove button clicked', async () => {
    const user = userEvent.setup();
    
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    const removeButton = screen.getByRole('button', { name: /remove test product/i });
    await user.click(removeButton);
    
    expect(mockOnRemove).toHaveBeenCalledWith(1);
  });
  
  it('has accessible quantity input', () => {
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    const input = screen.getByLabelText(/quantity/i);
    expect(input).toHaveAttribute('type', 'number');
    expect(input).toHaveAttribute('min', '1');
    expect(input).toHaveAttribute('max', '99');
  });
  
  it('displays product image with alt text', () => {
    render(
      <CartItem
        item={mockItem}
        onUpdateQuantity={mockOnUpdateQuantity}
        onRemove={mockOnRemove}
      />
    );
    
    const image = screen.getByAltText('Test Product');
    expect(image).toHaveAttribute('src', 'test.jpg');
  });
});
```

**Key Points:**
- ✅ Queries by accessible labels/roles
- ✅ Uses userEvent for realistic interactions
- ✅ Tests user-visible behavior
- ✅ Verifies callback invocations

---

### Example 3: Full Cart Flow

```javascript
// __tests__/integration/AddToCartFlow.test.jsx
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartProvider } from '../../context/CartContext';
import { ProductCard } from '../../components/ProductCard';
import { CartDrawer } from '../../components/CartDrawer';

// Mock product data
const mockProduct = {
  id: 1,
  name: 'Wireless Mouse',
  price: 29.99,
  image: 'mouse.jpg'
};

function TestApp() {
  const [cartOpen, setCartOpen] = React.useState(false);
  
  return (
    <CartProvider>
      <ProductCard product={mockProduct} />
      <button onClick={() => setCartOpen(true)}>
        Open Cart
      </button>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </CartProvider>
  );
}

describe('Add to Cart Flow', () => {
  it('completes full add to cart workflow', async () => {
    const user = userEvent.setup();
    render(<TestApp />);
    
    // Step 1: Add product to cart
    const addButton = screen.getByRole('button', { name: /add to cart/i });
    await user.click(addButton);
    
    // Step 2: Open cart drawer
    const openCartButton = screen.getByRole('button', { name: /open cart/i });
    await user.click(openCartButton);
    
    // Step 3: Verify product appears in cart
    const cartDrawer = screen.getByRole('dialog');
    expect(within(cartDrawer).getByText('Wireless Mouse')).toBeInTheDocument();
    expect(within(cartDrawer).getByText('$29.99')).toBeInTheDocument();
    
    // Step 4: Update quantity
    const quantityInput = within(cartDrawer).getByLabelText(/quantity/i);
    await user.clear(quantityInput);
    await user.type(quantityInput, '3');
    
    // Step 5: Verify total updated
    // 29.99 * 3 = 89.97
    expect(within(cartDrawer).getByText(/\$89\.97/)).toBeInTheDocument();
    
    // Step 6: Remove item
    const removeButton = within(cartDrawer).getByRole('button', { name: /remove/i });
    await user.click(removeButton);
    
    // Step 7: Verify cart is empty
    expect(within(cartDrawer).getByText(/cart is empty/i)).toBeInTheDocument();
  });
  
  it('applies promo code correctly', async () => {
    const user = userEvent.setup();
    render(<TestApp />);
    
    // Add product
    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    
    // Open cart
    await user.click(screen.getByRole('button', { name: /open cart/i }));
    
    const cartDrawer = screen.getByRole('dialog');
    
    // Enter promo code
    const promoInput = within(cartDrawer).getByPlaceholderText(/promo code/i);
    await user.type(promoInput, 'SAVE10');
    
    const applyButton = within(cartDrawer).getByRole('button', { name: /apply/i });
    await user.click(applyButton);
    
    // Verify discount applied
    expect(within(cartDrawer).getByText(/discount.*\$2\.99/i)).toBeInTheDocument();
  });
});
```

**Key Points:**
- ✅ Tests complete user journey
- ✅ Multiple components working together
- ✅ Real user interactions
- ✅ Verifies final state

---

## 🌐 E2E Tests

### What to Test:
- Critical user paths
- Multi-page flows
- Real backend interaction
- Complete features

### Tools:
- Playwright (recommended)
- Cypress
- Puppeteer

### Principles:
- ✅ Test happy paths
- ✅ Test critical business flows
- ✅ Use real data
- ✅ Run against staging environment

---

### Example 1: Complete Checkout Flow

```javascript
// __tests__/e2e/checkout.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Checkout Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
  });
  
  test('user can complete purchase from browsing to order confirmation', async ({ page }) => {
    // Step 1: Browse products
    await page.goto('/products');
    await expect(page.locator('h1')).toContainText('Products');
    
    // Step 2: Select a product
    await page.locator('[data-testid="product-1"]').click();
    await expect(page).toHaveURL(/\/products\/1/);
    
    // Step 3: Add to cart
    await page.locator('button:has-text("Add to Cart")').click();
    
    // Verify cart badge updated
    const cartBadge = page.locator('[data-testid="cart-badge"]');
    await expect(cartBadge).toContainText('1');
    
    // Step 4: Go to cart
    await page.locator('button:has-text("Cart")').click();
    await expect(page.locator('[data-testid="cart-drawer"]')).toBeVisible();
    
    // Verify item in cart
    await expect(page.locator('[data-testid="cart-item"]')).toBeVisible();
    
    // Step 5: Proceed to checkout
    await page.locator('button:has-text("Checkout")').click();
    await expect(page).toHaveURL(/\/checkout/);
    
    // Step 6: Fill shipping information
    await page.fill('[name="fullName"]', 'John Doe');
    await page.fill('[name="email"]', 'john@example.com');
    await page.fill('[name="address"]', '123 Main St');
    await page.fill('[name="city"]', 'New York');
    await page.selectOption('[name="state"]', 'NY');
    await page.fill('[name="zip"]', '10001');
    
    await page.locator('button:has-text("Continue to Payment")').click();
    
    // Step 7: Fill payment information
    await page.fill('[name="cardNumber"]', '4242424242424242');
    await page.fill('[name="expiry"]', '12/25');
    await page.fill('[name="cvc"]', '123');
    
    // Step 8: Apply promo code
    await page.fill('[name="promoCode"]', 'SAVE10');
    await page.locator('button:has-text("Apply")').click();
    
    // Verify discount applied
    await expect(page.locator('[data-testid="discount"]')).toContainText('-$');
    
    // Step 9: Complete purchase
    await page.locator('button:has-text("Place Order")').click();
    
    // Step 10: Verify order confirmation
    await expect(page).toHaveURL(/\/order-confirmation/);
    await expect(page.locator('h1')).toContainText('Order Confirmed');
    
    // Verify order number displayed
    const orderNumber = await page.locator('[data-testid="order-number"]').textContent();
    expect(orderNumber).toMatch(/^#\d{6}$/);
    
    // Verify cart is empty
    await page.locator('button:has-text("Cart")').click();
    await expect(page.locator('[data-testid="empty-cart"]')).toBeVisible();
  });
  
  test('shows validation errors for invalid checkout data', async ({ page }) => {
    // Add item to cart (simplified)
    await page.goto('/cart?item=1');
    
    // Go to checkout
    await page.locator('button:has-text("Checkout")').click();
    
    // Try to submit without filling form
    await page.locator('button:has-text("Continue to Payment")').click();
    
    // Verify validation errors
    await expect(page.locator('text=Name is required')).toBeVisible();
    await expect(page.locator('text=Email is required')).toBeVisible();
    await expect(page.locator('text=Address is required')).toBeVisible();
  });
});
```

---

### Example 2: Shopping Journey

```javascript
// __tests__/e2e/shopping.spec.js
const { test, expect } = require('@playwright/test');

test.describe('Shopping Journey', () => {
  test('user can search, filter, and purchase products', async ({ page }) => {
    await page.goto('http://localhost:3000');
    
    // Step 1: Search for products
    await page.fill('[placeholder="Search products..."]', 'wireless');
    await page.keyboard.press('Enter');
    
    // Verify search results
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(3);
    
    // Step 2: Filter by category
    await page.selectOption('[name="category"]', 'Electronics');
    
    // Verify filtered results
    await expect(page.locator('[data-testid="product-card"]')).toHaveCount(2);
    
    // Step 3: Sort by price
    await page.selectOption('[name="sort"]', 'price-asc');
    
    // Verify sorted order (first product should be cheapest)
    const firstPrice = await page.locator('[data-testid="product-card"]').first()
      .locator('[data-testid="price"]').textContent();
    expect(firstPrice).toContain('$19.99');
    
    // Step 4: Add multiple items to cart
    await page.locator('[data-testid="product-card"]').first()
      .locator('button:has-text("Add to Cart")').click();
    
    await page.locator('[data-testid="product-card"]').nth(1)
      .locator('button:has-text("Add to Cart")').click();
    
    // Verify cart badge
    await expect(page.locator('[data-testid="cart-badge"]')).toContainText('2');
    
    // Step 5: View cart
    await page.locator('[data-testid="cart-button"]').click();
    
    // Verify cart contents
    const cartItems = page.locator('[data-testid="cart-item"]');
    await expect(cartItems).toHaveCount(2);
    
    // Step 6: Update quantity
    await page.locator('[data-testid="cart-item"]').first()
      .locator('[aria-label="Increase quantity"]').click();
    
    // Verify total updated
    const total = await page.locator('[data-testid="cart-total"]').textContent();
    expect(parseFloat(total.replace(/[^0-9.]/g, ''))).toBeGreaterThan(40);
    
    // Step 7: Remove an item
    await page.locator('[data-testid="cart-item"]').last()
      .locator('button:has-text("Remove")').click();
    
    // Verify item removed
    await expect(cartItems).toHaveCount(1);
    
    // Step 8: Proceed to checkout
    await page.locator('button:has-text("Checkout")').click();
    await expect(page).toHaveURL(/\/checkout/);
  });
  
  test('persists cart across page reloads', async ({ page }) => {
    // Add item to cart
    await page.goto('/products/1');
    await page.locator('button:has-text("Add to Cart")').click();
    
    // Reload page
    await page.reload();
    
    // Verify cart still has item
    await page.locator('[data-testid="cart-button"]').click();
    await expect(page.locator('[data-testid="cart-item"]')).toBeVisible();
  });
});
```

**Key Points:**
- ✅ Tests complete user journeys
- ✅ Uses real browser interactions
- ✅ Tests across multiple pages
- ✅ Verifies data persistence

---

## 📋 Test Coverage Goals

### Unit Tests: 90%+
- All utility functions
- All validators
- All formatters
- All calculations

### Integration Tests: 80%+
- All hooks
- All components
- Component interactions
- State management

### E2E Tests: Critical Paths
- Checkout flow
- User registration
- Search and purchase
- Account management

---

## 🎯 Best Practices

### 1. Naming Conventions

```javascript
// ✅ GOOD: Describes behavior
test('calculates total with discount applied', () => {});

// ❌ BAD: Describes implementation
test('runs calculateTotal function', () => {});
```

---

### 2. Arrange-Act-Assert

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

---

### 3. One Assertion Per Concept

```javascript
// ✅ GOOD: Tests one concept
test('formats price with dollar sign', () => {
  expect(formatPrice(10)).toBe('$10.00');
});

test('formats price with commas for large numbers', () => {
  expect(formatPrice(1000)).toBe('$1,000.00');
});

// ❌ BAD: Tests multiple concepts
test('formats prices', () => {
  expect(formatPrice(10)).toBe('$10.00');
  expect(formatPrice(1000)).toBe('$1,000.00');
  expect(formatPrice(0.5)).toBe('$0.50');
});
```

---

### 4. Avoid Test Interdependence

```javascript
// ❌ BAD: Tests depend on order
let cart;
test('creates cart', () => {
  cart = new Cart();
});
test('adds item', () => {
  cart.addItem(product); // Depends on previous test!
});

// ✅ GOOD: Each test is independent
test('adds item to cart', () => {
  const cart = new Cart();
  cart.addItem(product);
  expect(cart.items).toHaveLength(1);
});
```

---

### 5. Use Test Helpers

```javascript
// helpers/testHelpers.js
export function createMockProduct(overrides = {}) {
  return {
    id: 1,
    name: 'Test Product',
    price: 10.00,
    category: 'Electronics',
    ...overrides
  };
}

export function renderWithProviders(ui, options = {}) {
  return render(
    <CartProvider>
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    </CartProvider>,
    options
  );
}

// In tests
const product = createMockProduct({ price: 25.99 });
renderWithProviders(<CartItem item={product} />);
```

---

## 🚀 Running Tests

### Package.json Scripts

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:unit": "jest __tests__/unit",
    "test:integration": "jest __tests__/integration",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

### CI/CD Pipeline

```yaml
# .github/workflows/test.yml
name: Test

on: [push, pull_request]

jobs:
  unit-and-integration:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3
  
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build
      - run: npx playwright install
      - run: npm run test:e2e
```

---

## 📊 Coverage Report Example

```
---------------------------|---------|----------|---------|---------|
File                       | % Stmts | % Branch | % Funcs | % Lines |
---------------------------|---------|----------|---------|---------|
All files                  |   92.5  |   88.3   |   94.1  |   92.8  |
 utils/                    |   95.2  |   91.7   |   100   |   95.6  |
  cartUtils.js             |   96.5  |   93.2   |   100   |   96.8  |
  priceFormatters.js       |   94.1  |   90.0   |   100   |   94.4  |
  validators.js            |   95.0  |   92.0   |   100   |   95.3  |
 hooks/                    |   91.3  |   87.5   |   90.0  |   91.7  |
  useCart.js               |   91.3  |   87.5   |   90.0  |   91.7  |
 components/               |   89.7  |   85.2   |   92.0  |   90.1  |
  CartItem.jsx             |   90.5  |   86.4   |   93.3  |   91.2  |
  CartSummary.jsx          |   88.9  |   84.0   |   90.7  |   89.0  |
---------------------------|---------|----------|---------|---------|
```

---

## 🎓 Summary

### Testing Strategy:
1. **Unit Tests** (70%) - Pure functions, fast, many
2. **Integration Tests** (20%) - Components + hooks
3. **E2E Tests** (10%) - Critical user flows

### Key Principles:
- ✅ Test behavior, not implementation
- ✅ Make tests readable and focused
- ✅ Ensure tests are deterministic
- ✅ Keep tests independent
- ✅ Use helpers to reduce duplication

### What NOT to Test:
- ❌ Implementation details (state variables, private methods)
- ❌ Third-party library code
- ❌ Trivial code (getters/setters)
- ❌ Generated code

### Success Metrics:
- 90%+ code coverage (unit + integration)
- All critical paths covered by E2E
- Tests run in CI/CD
- Tests are maintainable
- Tests provide confidence

**Remember:** Good tests give you confidence to refactor and deploy!
