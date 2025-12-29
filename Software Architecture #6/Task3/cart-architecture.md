# Shopping Cart Feature Architecture

## 📦 Feature Overview
A complete shopping cart system with product browsing, cart management, checkout flow, and order history.

---

## 🗂️ Folder Structure

```
src/
└── features/
    └── shopping-cart/
        │
        ├── index.js                      # Public API exports
        │
        ├── services/                     # API & Business Services
        │   ├── cartService.js           # Cart CRUD operations
        │   ├── productService.js        # Product fetching
        │   ├── checkoutService.js       # Payment & order processing
        │   └── inventoryService.js      # Stock checking
        │
        ├── hooks/                        # Custom Hooks (Business Logic)
        │   ├── useCart.js               # Main cart state & operations
        │   ├── useProducts.js           # Product catalog management
        │   ├── useCheckout.js           # Checkout flow logic
        │   ├── useCartPersistence.js    # LocalStorage sync
        │   └── useInventoryCheck.js     # Real-time stock validation
        │
        ├── components/                   # UI Components
        │   │
        │   ├── Cart/                     # Cart-related components
        │   │   ├── CartDrawer.jsx       # Sliding cart panel
        │   │   ├── CartIcon.jsx         # Header cart badge
        │   │   ├── CartItem.jsx         # Individual cart item
        │   │   ├── CartSummary.jsx      # Price breakdown
        │   │   └── EmptyCart.jsx        # Empty state
        │   │
        │   ├── Products/                 # Product-related components
        │   │   ├── ProductGrid.jsx      # Product listing
        │   │   ├── ProductCard.jsx      # Product item
        │   │   ├── ProductDetails.jsx   # Product modal/page
        │   │   ├── ProductFilters.jsx   # Category/price filters
        │   │   └── AddToCartButton.jsx  # Add button with loading
        │   │
        │   ├── Checkout/                 # Checkout components
        │   │   ├── CheckoutForm.jsx     # Main checkout container
        │   │   ├── ShippingForm.jsx     # Address input
        │   │   ├── PaymentForm.jsx      # Payment details
        │   │   ├── OrderReview.jsx      # Final review
        │   │   └── OrderConfirmation.jsx # Success screen
        │   │
        │   └── shared/                   # Shared components
        │       ├── PriceDisplay.jsx     # Formatted price
        │       ├── QuantitySelector.jsx # +/- quantity control
        │       ├── StockBadge.jsx       # In stock / Low stock
        │       └── LoadingSpinner.jsx   # Loading indicator
        │
        ├── types/                        # TypeScript types (if using TS)
        │   ├── cart.types.ts
        │   ├── product.types.ts
        │   └── order.types.ts
        │
        ├── utils/                        # Utility functions
        │   ├── cartCalculations.js      # Subtotal, tax, shipping
        │   ├── formatters.js            # Currency, dates
        │   └── validators.js            # Form validation
        │
        ├── constants/                    # Constants & config
        │   ├── cartConfig.js            # Max quantity, etc.
        │   └── checkoutConfig.js        # Payment options, shipping
        │
        └── context/                      # Optional: Context API
            └── CartContext.jsx          # Global cart state (alternative to hooks)
```

---

## 🎯 Main Components

### 1. **CartDrawer.jsx**
Sliding panel that shows cart contents
- Props: `isOpen`, `onClose`
- Uses: `useCart()` hook
- Children: `CartItem[]`, `CartSummary`, checkout button

### 2. **CartIcon.jsx**
Cart icon in header with item count badge
- Props: `onClick`
- Uses: `useCart()` hook for count
- Shows: Badge with item count

### 3. **ProductGrid.jsx**
Main product listing page
- Props: `categoryId`, `filters`
- Uses: `useProducts()` hook
- Children: `ProductCard[]`, `ProductFilters`

### 4. **ProductCard.jsx**
Individual product display
- Props: `product`, `onAddToCart`
- Shows: Image, name, price, add button
- Pure presentational component

### 5. **CheckoutForm.jsx**
Multi-step checkout flow
- Uses: `useCheckout()` hook
- Steps: Shipping → Payment → Review → Confirmation
- Manages: Form state, validation, submission

---

## 🪝 Custom Hooks

### **useCart.js**
**Purpose:** Main cart state and operations

```javascript
function useCart() {
  return {
    items,              // CartItem[]
    itemCount,          // number
    subtotal,           // number
    total,              // number
    addItem,            // (product, quantity) => void
    removeItem,         // (itemId) => void
    updateQuantity,     // (itemId, quantity) => void
    clearCart,          // () => void
    isLoading,          // boolean
    error               // Error | null
  };
}
```

**Responsibilities:**
- Manage cart items state
- Handle add/remove/update operations
- Calculate totals
- Sync with backend
- Trigger `useCartPersistence` for localStorage

---

### **useProducts.js**
**Purpose:** Product catalog management

```javascript
function useProducts(options) {
  return {
    products,           // Product[]
    isLoading,          // boolean
    error,              // Error | null
    hasMore,            // boolean
    fetchMore,          // () => void
    refetch,            // () => void
    filters,            // FilterState
    setFilters          // (filters) => void
  };
}
```

**Responsibilities:**
- Fetch products from API
- Handle pagination
- Apply filters & sorting
- Cache product data

---

### **useCheckout.js**
**Purpose:** Checkout flow orchestration

```javascript
function useCheckout(cart) {
  return {
    currentStep,        // 'shipping' | 'payment' | 'review' | 'confirmation'
    shippingData,       // ShippingInfo
    paymentData,        // PaymentInfo
    orderData,          // Order | null
    setShippingData,    // (data) => void
    setPaymentData,     // (data) => void
    goToNextStep,       // () => void
    goToPrevStep,       // () => void
    submitOrder,        // () => Promise<Order>
    isProcessing,       // boolean
    error               // Error | null
  };
}
```

**Responsibilities:**
- Manage checkout steps
- Validate each step
- Submit order
- Handle payment processing
- Clear cart on success

---

### **useCartPersistence.js**
**Purpose:** Sync cart with localStorage

```javascript
function useCartPersistence(cart) {
  // Auto-saves cart to localStorage
  // Restores cart on mount
  // Handles merge with server cart
}
```

**Responsibilities:**
- Save cart to localStorage
- Load cart on app start
- Merge local & server carts for logged-in users

---

### **useInventoryCheck.js**
**Purpose:** Real-time stock validation

```javascript
function useInventoryCheck(productIds) {
  return {
    stockLevels,        // Map<productId, number>
    isChecking,         // boolean
    checkStock,         // (productId) => Promise<number>
    isInStock,          // (productId, quantity) => boolean
  };
}
```

**Responsibilities:**
- Check stock availability
- Prevent overselling
- Show low stock warnings

---

## 🌐 Services/API Clients

### **cartService.js**
```javascript
export const cartService = {
  // Get user's cart from server
  getCart: async (userId) => GET('/api/cart/:userId'),
  
  // Add item to cart
  addItem: async (userId, item) => POST('/api/cart/:userId/items', item),
  
  // Update item quantity
  updateItem: async (userId, itemId, quantity) => 
    PUT('/api/cart/:userId/items/:itemId', { quantity }),
  
  // Remove item from cart
  removeItem: async (userId, itemId) => 
    DELETE('/api/cart/:userId/items/:itemId'),
  
  // Clear entire cart
  clearCart: async (userId) => DELETE('/api/cart/:userId'),
  
  // Sync local cart with server (for login)
  syncCart: async (userId, localCart) => 
    POST('/api/cart/:userId/sync', localCart)
};
```

---

### **productService.js**
```javascript
export const productService = {
  // Get all products with filters
  getProducts: async (filters) => 
    GET('/api/products', { params: filters }),
  
  // Get single product details
  getProduct: async (productId) => 
    GET('/api/products/:productId'),
  
  // Get products by category
  getProductsByCategory: async (categoryId) => 
    GET('/api/categories/:categoryId/products'),
  
  // Search products
  searchProducts: async (query) => 
    GET('/api/products/search', { params: { q: query } }),
  
  // Get related products
  getRelatedProducts: async (productId) => 
    GET('/api/products/:productId/related')
};
```

---

### **checkoutService.js**
```javascript
export const checkoutService = {
  // Calculate shipping costs
  calculateShipping: async (address, items) => 
    POST('/api/checkout/shipping', { address, items }),
  
  // Calculate tax
  calculateTax: async (address, subtotal) => 
    POST('/api/checkout/tax', { address, subtotal }),
  
  // Validate promo code
  validatePromoCode: async (code, items) => 
    POST('/api/checkout/promo', { code, items }),
  
  // Process payment
  processPayment: async (paymentData) => 
    POST('/api/checkout/payment', paymentData),
  
  // Create order
  createOrder: async (orderData) => 
    POST('/api/orders', orderData),
  
  // Get order by ID
  getOrder: async (orderId) => 
    GET('/api/orders/:orderId')
};
```

---

### **inventoryService.js**
```javascript
export const inventoryService = {
  // Check stock for product
  checkStock: async (productId) => 
    GET('/api/inventory/:productId'),
  
  // Check stock for multiple products
  checkBulkStock: async (productIds) => 
    POST('/api/inventory/bulk', { productIds }),
  
  // Reserve stock (during checkout)
  reserveStock: async (items, orderId) => 
    POST('/api/inventory/reserve', { items, orderId }),
  
  // Release reserved stock (checkout cancelled)
  releaseStock: async (orderId) => 
    DELETE('/api/inventory/reserve/:orderId')
};
```

---

## 📊 Data Flow Example

### Scenario: User adds product to cart

```
1. User clicks "Add to Cart" button
   ↓
2. AddToCartButton.jsx
   - Calls onClick handler
   ↓
3. ProductCard.jsx
   - Passes product data to parent
   ↓
4. ProductGrid.jsx
   - Calls addItem from useCart()
   ↓
5. useCart hook
   - Optimistically updates local state
   - Calls cartService.addItem()
   ↓
6. cartService.js
   - Makes POST /api/cart/:userId/items
   - Returns updated cart
   ↓
7. useCart hook
   - Updates state with server response
   - Triggers useCartPersistence
   ↓
8. useCartPersistence hook
   - Saves cart to localStorage
   ↓
9. CartIcon.jsx
   - Re-renders with new item count
   ↓
10. User sees updated cart badge ✅
```

---

## 🔄 Component Dependencies

### High-Level Dependencies

```
Services Layer (Bottom)
    ↑
Hooks Layer (Middle)
    ↑
Components Layer (Top)
```

### Specific Dependencies

**CartDrawer.jsx** depends on:
- `useCart()` hook
- `CartItem.jsx` component
- `CartSummary.jsx` component

**useCart.js** depends on:
- `cartService.js`
- `useCartPersistence.js`
- `cartCalculations.js` (utils)

**CheckoutForm.jsx** depends on:
- `useCheckout()` hook
- `ShippingForm.jsx`
- `PaymentForm.jsx`
- `OrderReview.jsx`

**useCheckout.js** depends on:
- `checkoutService.js`
- `useCart()` hook
- `validators.js` (utils)

---

## 📁 Public API (index.js)

```javascript
// Main components
export { default as CartDrawer } from './components/Cart/CartDrawer';
export { default as CartIcon } from './components/Cart/CartIcon';
export { default as ProductGrid } from './components/Products/ProductGrid';
export { default as CheckoutForm } from './components/Checkout/CheckoutForm';

// Main hooks
export { useCart } from './hooks/useCart';
export { useProducts } from './hooks/useProducts';
export { useCheckout } from './hooks/useCheckout';

// Services (for advanced use)
export { cartService } from './services/cartService';
export { productService } from './services/productService';

// Types (if using TypeScript)
export * from './types/cart.types';
export * from './types/product.types';
```

---

## 🎨 Usage Examples

### Basic Cart Implementation

```javascript
import { CartDrawer, CartIcon, useCart } from '@/features/shopping-cart';

function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { itemCount } = useCart();

  return (
    <div>
      <Header>
        <CartIcon 
          itemCount={itemCount}
          onClick={() => setIsCartOpen(true)} 
        />
      </Header>
      
      <CartDrawer 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
}
```

### Product Listing

```javascript
import { ProductGrid, useProducts, useCart } from '@/features/shopping-cart';

function ShopPage() {
  const { products, isLoading } = useProducts({ category: 'electronics' });
  const { addItem } = useCart();

  return (
    <ProductGrid 
      products={products}
      isLoading={isLoading}
      onAddToCart={addItem}
    />
  );
}
```

### Checkout Flow

```javascript
import { CheckoutForm, useCheckout, useCart } from '@/features/shopping-cart';

function CheckoutPage() {
  const { items, total } = useCart();
  const checkout = useCheckout(items);

  return (
    <CheckoutForm 
      checkout={checkout}
      total={total}
    />
  );
}
```

---

## 🔐 Best Practices Applied

1. **Separation of Concerns**
   - Services: API communication
   - Hooks: Business logic
   - Components: UI rendering

2. **Single Responsibility**
   - Each file has one clear purpose

3. **Dependency Injection**
   - Components receive data via props/hooks
   - Easy to test and mock

4. **Encapsulation**
   - Feature is self-contained
   - Public API through index.js

5. **Reusability**
   - Hooks can be used in any component
   - Components are composable

6. **Testability**
   - Services can be mocked
   - Hooks can be tested with @testing-library/react-hooks
   - Components can be tested in isolation

---

## 🧪 Testing Strategy

### Unit Tests
- **Services**: Mock fetch, test API calls
- **Hooks**: Test state changes and side effects
- **Utils**: Test calculations and formatters
- **Components**: Test rendering and user interactions

### Integration Tests
- Test complete flows (add to cart → checkout → order)
- Test hook + service interactions
- Test component + hook interactions

### E2E Tests
- Test full user journey
- Test across multiple pages
- Test payment processing

---

This architecture provides:
✅ Clear separation of concerns
✅ Easy testing and maintenance
✅ Scalable structure
✅ Reusable components and logic
✅ Type-safe (with TypeScript)
✅ Performance optimized
