# Shopping Cart Architecture - ASCII Diagrams

## 1. Layered Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                       PRESENTATION LAYER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ CartDrawer   │  │ ProductGrid  │  │ CheckoutForm │          │
│  │   .jsx       │  │   .jsx       │  │   .jsx       │   ...    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BUSINESS LOGIC LAYER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   useCart    │  │ useProducts  │  │ useCheckout  │          │
│  │   hook       │  │   hook       │  │   hook       │   ...    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          ▼                  ▼                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ cartService  │  │productService│  │checkoutSvc   │          │
│  │   .js        │  │   .js        │  │   .js        │   ...    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │   Backend API   │
                    │   /api/...      │
                    └─────────────────┘
```

---

## 2. Component Tree

```
App
├── Header
│   └── CartIcon ──────────────► useCart()
│       └── Badge (item count)
│
├── ShopPage
│   └── ProductGrid ───────────► useProducts()
│       ├── ProductFilters
│       └── ProductCard[] ─────► useCart()
│           └── AddToCartButton
│
├── CartDrawer ────────────────► useCart()
│   ├── CartItem[] ────────────► useCart()
│   │   └── QuantitySelector
│   ├── CartSummary
│   │   └── PriceDisplay
│   └── CheckoutButton
│
└── CheckoutPage
    └── CheckoutForm ──────────► useCheckout()
        ├── ShippingForm
        ├── PaymentForm
        ├── OrderReview
        └── OrderConfirmation
```

---

## 3. Data Flow: Add to Cart

```
  User                                                           Server
   │                                                               │
   │ 1. Click "Add to Cart"                                       │
   ├──────────────────────►                                       │
   │                       ProductCard.jsx                        │
   │                            │                                 │
   │                            │ 2. Call addItem()               │
   │                            ▼                                 │
   │                       useCart hook                           │
   │                            │                                 │
   │                            ├─────────┐                       │
   │                            │         │ 3. Optimistic Update  │
   │ 4. See badge update   ◄────┤         │    (local state)     │
   │                            │         ▼                       │
   │                            │    cartService.js               │
   │                            │         │                       │
   │                            │         │ 5. POST /api/cart     │
   │                            │         ├───────────────────────►
   │                            │         │                       │
   │                            │         │ 6. Return updated cart│
   │                            │         ◄───────────────────────┤
   │                            │         │                       │
   │                            ◄─────────┤                       │
   │                            │ 7. Update state with server data│
   │                            │                                 │
   │                            ├─────────┐                       │
   │                            │         │ 8. Save to localStorage
   │                            │         ▼                       │
   │                            │   useCartPersistence            │
   │                            │                                 │
   │ 9. Confirm added      ◄────┤                                 │
   │    (toast/animation)       │                                 │
   │                                                               │
```

---

## 4. Hook Dependencies

```
┌───────────────────────────────────────────────────────────────────┐
│                           useCart                                 │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │ State: items, subtotal, total, isLoading, error             │ │
│  │ Actions: addItem, removeItem, updateQuantity, clearCart     │ │
│  └─────────────────────────────────────────────────────────────┘ │
│         │                                    │                    │
│         │ Uses                               │ Uses               │
│         ▼                                    ▼                    │
│  ┌──────────────────┐              ┌─────────────────────────┐   │
│  │  cartService     │              │  useCartPersistence     │   │
│  │  ├─ getCart()    │              │  ├─ save()             │   │
│  │  ├─ addItem()    │              │  └─ load()             │   │
│  │  ├─ updateItem() │              └─────────────────────────┘   │
│  │  ├─ removeItem() │                        │                   │
│  │  └─ clearCart()  │                        ▼                   │
│  └──────────────────┘              ┌─────────────────────────┐   │
│         │                           │    localStorage         │   │
│         │                           └─────────────────────────┘   │
│         ▼                                                         │
│  ┌──────────────────┐                                            │
│  │  Backend API     │                                            │
│  └──────────────────┘                                            │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│                         useProducts                               │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │ State: products, isLoading, error, filters                  │ │
│  │ Actions: fetchProducts, setFilters, fetchMore               │ │
│  └─────────────────────────────────────────────────────────────┘ │
│         │                                    │                    │
│         │ Uses                               │ Uses               │
│         ▼                                    ▼                    │
│  ┌──────────────────┐              ┌─────────────────────────┐   │
│  │ productService   │              │  useInventoryCheck      │   │
│  │ ├─ getProducts() │              │  └─ checkStock()        │   │
│  │ └─ getProduct()  │              └─────────────────────────┘   │
│  └──────────────────┘                        │                   │
│         │                                    │                   │
│         │                                    ▼                   │
│         │                           ┌─────────────────────────┐   │
│         │                           │  inventoryService       │   │
│         │                           └─────────────────────────┘   │
│         │                                    │                   │
│         └────────────────────────────────────┘                   │
│                              │                                    │
│                              ▼                                    │
│                     ┌──────────────────┐                          │
│                     │  Backend API     │                          │
│                     └──────────────────┘                          │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│                         useCheckout                               │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │ State: currentStep, shipping, payment, order                │ │
│  │ Actions: setShipping, setPayment, submitOrder, goToNext     │ │
│  └─────────────────────────────────────────────────────────────┘ │
│         │                         │                               │
│         │ Uses                    │ Uses                          │
│         ▼                         ▼                               │
│  ┌──────────────────┐      ┌──────────────────┐                  │
│  │ checkoutService  │      │     useCart      │                  │
│  │ ├─ calcShipping()│      │  └─ clearCart()  │                  │
│  │ ├─ calcTax()     │      └──────────────────┘                  │
│  │ ├─ processPayment│                                            │
│  │ └─ createOrder() │                                            │
│  └──────────────────┘                                            │
│         │                                                         │
│         ▼                                                         │
│  ┌──────────────────┐                                            │
│  │  Backend API     │                                            │
│  └──────────────────┘                                            │
└───────────────────────────────────────────────────────────────────┘
```

---

## 5. File Structure Tree

```
shopping-cart/
│
├── 📄 index.js                    (Public API exports)
│
├── 📁 services/
│   ├── 🔧 cartService.js
│   ├── 🔧 productService.js
│   ├── 🔧 checkoutService.js
│   └── 🔧 inventoryService.js
│
├── 📁 hooks/
│   ├── 🪝 useCart.js              ┐
│   ├── 🪝 useProducts.js          │ Core Logic
│   ├── 🪝 useCheckout.js          ┘
│   ├── 🪝 useCartPersistence.js   ┐
│   └── 🪝 useInventoryCheck.js    ┘ Supporting
│
├── 📁 components/
│   ├── 📁 Cart/
│   │   ├── 🎨 CartDrawer.jsx
│   │   ├── 🎨 CartIcon.jsx
│   │   ├── 🎨 CartItem.jsx
│   │   ├── 🎨 CartSummary.jsx
│   │   └── 🎨 EmptyCart.jsx
│   │
│   ├── 📁 Products/
│   │   ├── 🎨 ProductGrid.jsx
│   │   ├── 🎨 ProductCard.jsx
│   │   ├── 🎨 ProductDetails.jsx
│   │   ├── 🎨 ProductFilters.jsx
│   │   └── 🎨 AddToCartButton.jsx
│   │
│   ├── 📁 Checkout/
│   │   ├── 🎨 CheckoutForm.jsx
│   │   ├── 🎨 ShippingForm.jsx
│   │   ├── 🎨 PaymentForm.jsx
│   │   ├── 🎨 OrderReview.jsx
│   │   └── 🎨 OrderConfirmation.jsx
│   │
│   └── 📁 shared/
│       ├── 🎨 PriceDisplay.jsx
│       ├── 🎨 QuantitySelector.jsx
│       ├── 🎨 StockBadge.jsx
│       └── 🎨 LoadingSpinner.jsx
│
├── 📁 utils/
│   ├── 🛠️  cartCalculations.js
│   ├── 🛠️  formatters.js
│   └── 🛠️  validators.js
│
├── 📁 types/
│   ├── 📝 cart.types.ts
│   ├── 📝 product.types.ts
│   └── 📝 order.types.ts
│
└── 📁 constants/
    ├── ⚙️  cartConfig.js
    └── ⚙️  checkoutConfig.js
```

---

## 6. Request/Response Flow

```
Component Request:
┌─────────────┐
│ Component   │
│  onClick()  │
└──────┬──────┘
       │
       │ addItem(product, qty)
       ▼
┌─────────────┐
│   useCart   │ ← Business Logic Layer
│    hook     │   (state management, validation)
└──────┬──────┘
       │
       │ cartService.addItem(userId, item)
       ▼
┌─────────────┐
│ cartService │ ← Data Layer
│     .js     │   (API abstraction)
└──────┬──────┘
       │
       │ POST /api/cart/:userId/items
       ▼
┌─────────────┐
│ Backend API │
│             │
└──────┬──────┘
       │
       │ { success: true, cart: {...} }
       ▼
┌─────────────┐
│ cartService │
│   return    │
└──────┬──────┘
       │
       │ cart data
       ▼
┌─────────────┐
│   useCart   │
│ setState()  │
└──────┬──────┘
       │
       │ trigger re-render
       ▼
┌─────────────┐
│ Component   │
│  updates    │
└─────────────┘
```

---

## 7. Shopping Flow Diagram

```
START
  │
  ▼
┌─────────────────────┐
│   Browse Products   │ ← useProducts()
│  (ProductGrid)      │   - Fetch from API
└──────────┬──────────┘   - Apply filters
           │
           │ Click product
           ▼
┌─────────────────────┐
│  View Product       │
│  (ProductDetails)   │
└──────────┬──────────┘
           │
           │ Add to cart
           ▼
┌─────────────────────┐
│   Update Cart       │ ← useCart()
│  (CartIcon badge)   │   - Add item
└──────────┬──────────┘   - Save to API
           │               - Save locally
           │
    ┌──────┴──────┐
    │             │
    │ Continue    │ View Cart
    │ Shopping    │
    │             ▼
    │      ┌─────────────────────┐
    │      │   Cart Drawer       │ ← useCart()
    │      │  (CartDrawer)       │   - Show items
    │      └──────────┬──────────┘   - Edit quantities
    │                 │
    │                 │ Checkout
    └─────────────────┘
                      │
                      ▼
           ┌─────────────────────┐
           │  Checkout Flow      │ ← useCheckout()
           │  (CheckoutForm)     │
           └──────────┬──────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
    Shipping      Payment       Review
     Form          Form          Order
        │             │             │
        └─────────────┴─────────────┘
                      │
                      │ Submit
                      ▼
           ┌─────────────────────┐
           │  Process Order      │
           │  - Create order     │
           │  - Process payment  │
           │  - Clear cart       │
           └──────────┬──────────┘
                      │
                      ▼
           ┌─────────────────────┐
           │   Confirmation      │
           │   Order #12345      │
           └─────────────────────┘
                      │
                      ▼
                     END
```

---

## 8. Testing Strategy Pyramid

```
                    ▲
                   ╱ ╲
                  ╱   ╲
                 ╱ E2E ╲          Few tests
                ╱ Tests ╲         Slow, expensive
               ╱─────────╲        Full user flows
              ╱           ╲       Cypress/Playwright
             ╱─────────────╲
            ╱               ╲
           ╱  Integration    ╲   Medium number
          ╱      Tests        ╲  Medium speed
         ╱   Hook + Service    ╲ Component + Hook
        ╱  React Testing Lib    ╲
       ╱─────────────────────────╲
      ╱                           ╲
     ╱         Unit Tests          ╲  Many tests
    ╱   Services, Hooks, Utils     ╲ Fast, cheap
   ╱      Components (isolated)     ╲ Jest/Vitest
  ╱___________________________________╲
  
  Examples:
  
  Unit:        ✓ cartService.addItem() calls correct endpoint
               ✓ useCart.addItem() updates state correctly
               ✓ CartItem renders product name
  
  Integration: ✓ useCart + cartService work together
               ✓ CartDrawer + useCart update on actions
  
  E2E:         ✓ Complete purchase flow from browse to confirmation
```

---

## 9. State Management Flow

```
Initial State (Empty Cart)
    │
    │ User adds item
    ▼
┌─────────────────────┐
│  Optimistic Update  │ ← Immediate UI feedback
│  items: [item1]     │
└──────────┬──────────┘
           │
           │ API call in progress
           ▼
    ┌──────────┐
    │ Loading  │
    │ state    │
    └─────┬────┘
          │
    ┌─────┴─────┐
    │           │
    ▼           ▼
 Success      Error
    │           │
    │           │ Revert optimistic update
    │           ▼
    │     ┌──────────┐
    │     │  Error   │
    │     │  state   │
    │     └──────────┘
    │
    │ Confirm with server data
    ▼
┌─────────────────────┐
│  Confirmed State    │
│  items: [item1]     │
│  + server metadata  │
└──────────┬──────────┘
           │
           │ Save to localStorage
           ▼
┌─────────────────────┐
│   Persisted State   │
└─────────────────────┘
```

---

## Key Architecture Principles

```
╔═══════════════════════════════════════════════════════════════╗
║  1. SEPARATION OF CONCERNS                                    ║
║     Components → UI only                                      ║
║     Hooks → Business logic                                    ║
║     Services → API communication                              ║
╠═══════════════════════════════════════════════════════════════╣
║  2. SINGLE RESPONSIBILITY                                     ║
║     Each file has ONE clear purpose                           ║
║     Easy to locate and modify                                 ║
╠═══════════════════════════════════════════════════════════════╣
║  3. DEPENDENCY INJECTION                                      ║
║     Components don't create dependencies                      ║
║     Dependencies passed via props/hooks                       ║
╠═══════════════════════════════════════════════════════════════╣
║  4. UNIDIRECTIONAL DATA FLOW                                  ║
║     Data flows down (props)                                   ║
║     Events flow up (callbacks)                                ║
║     Predictable state changes                                 ║
╠═══════════════════════════════════════════════════════════════╣
║  5. COMPOSITION OVER INHERITANCE                              ║
║     Small, focused components                                 ║
║     Composed into larger features                             ║
╠═══════════════════════════════════════════════════════════════╣
║  6. TESTABILITY                                               ║
║     Pure functions                                            ║
║     Mockable dependencies                                     ║
║     Clear test boundaries                                     ║
╚═══════════════════════════════════════════════════════════════╝
```
