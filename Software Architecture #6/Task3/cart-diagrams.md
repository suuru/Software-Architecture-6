# Shopping Cart Architecture Diagrams

## 1. Overall Architecture Layers

```mermaid
graph TB
    subgraph "Presentation Layer"
        UI[React Components]
    end
    
    subgraph "Business Logic Layer"
        HOOKS[Custom Hooks]
        UTILS[Utilities]
    end
    
    subgraph "Data Layer"
        SERVICES[API Services]
        CACHE[Local Storage]
    end
    
    subgraph "External"
        API[Backend API]
    end
    
    UI --> HOOKS
    UI --> UTILS
    HOOKS --> SERVICES
    HOOKS --> UTILS
    HOOKS --> CACHE
    SERVICES --> API
    
    style UI fill:#e3f2fd
    style HOOKS fill:#fff3e0
    style SERVICES fill:#f3e5f5
    style API fill:#e8f5e9
```

---

## 2. Component Dependency Graph

```mermaid
graph TD
    subgraph "Components"
        CartDrawer[CartDrawer.jsx]
        CartIcon[CartIcon.jsx]
        CartItem[CartItem.jsx]
        CartSummary[CartSummary.jsx]
        ProductGrid[ProductGrid.jsx]
        ProductCard[ProductCard.jsx]
        CheckoutForm[CheckoutForm.jsx]
        ShippingForm[ShippingForm.jsx]
        PaymentForm[PaymentForm.jsx]
    end
    
    subgraph "Hooks"
        useCart[useCart]
        useProducts[useProducts]
        useCheckout[useCheckout]
        usePersistence[useCartPersistence]
        useInventory[useInventoryCheck]
    end
    
    subgraph "Services"
        cartService[cartService]
        productService[productService]
        checkoutService[checkoutService]
        inventoryService[inventoryService]
    end
    
    CartDrawer --> useCart
    CartDrawer --> CartItem
    CartDrawer --> CartSummary
    
    CartIcon --> useCart
    CartItem --> useCart
    
    ProductGrid --> useProducts
    ProductGrid --> ProductCard
    ProductCard --> useCart
    
    CheckoutForm --> useCheckout
    CheckoutForm --> ShippingForm
    CheckoutForm --> PaymentForm
    
    useCart --> cartService
    useCart --> usePersistence
    useProducts --> productService
    useProducts --> useInventory
    useCheckout --> checkoutService
    useCheckout --> useCart
    useInventory --> inventoryService
    
    style CartDrawer fill:#bbdefb
    style CartIcon fill:#bbdefb
    style ProductGrid fill:#c8e6c9
    style CheckoutForm fill:#f8bbd0
    style useCart fill:#ffe0b2
    style useProducts fill:#ffe0b2
    style useCheckout fill:#ffe0b2
    style cartService fill:#e1bee7
    style productService fill:#e1bee7
    style checkoutService fill:#e1bee7
```

---

## 3. Data Flow: Add to Cart

```mermaid
sequenceDiagram
    participant User
    participant ProductCard
    participant useCart
    participant cartService
    participant API
    participant usePersistence
    participant LocalStorage
    participant CartIcon
    
    User->>ProductCard: Click "Add to Cart"
    ProductCard->>useCart: addItem(product, quantity)
    
    Note over useCart: Optimistic Update
    useCart->>useCart: Update local state
    useCart->>CartIcon: Trigger re-render
    CartIcon-->>User: Show updated count
    
    useCart->>cartService: addItem(userId, item)
    cartService->>API: POST /api/cart/:userId/items
    API-->>cartService: Return updated cart
    cartService-->>useCart: Cart data
    
    Note over useCart: Confirm Update
    useCart->>useCart: Replace with server data
    
    useCart->>usePersistence: Trigger save
    usePersistence->>LocalStorage: Save cart
    
    useCart->>CartIcon: Trigger re-render
    CartIcon-->>User: Confirm addition ✓
```

---

## 4. Data Flow: Checkout Process

```mermaid
sequenceDiagram
    participant User
    participant CheckoutForm
    participant useCheckout
    participant checkoutService
    participant useCart
    participant API
    
    User->>CheckoutForm: Enter shipping info
    CheckoutForm->>useCheckout: setShippingData(data)
    useCheckout->>checkoutService: calculateShipping(address, items)
    checkoutService->>API: POST /api/checkout/shipping
    API-->>checkoutService: Shipping cost
    checkoutService-->>useCheckout: Update shipping
    
    User->>CheckoutForm: Enter payment info
    CheckoutForm->>useCheckout: setPaymentData(data)
    
    User->>CheckoutForm: Confirm order
    CheckoutForm->>useCheckout: submitOrder()
    
    useCheckout->>checkoutService: createOrder(orderData)
    checkoutService->>API: POST /api/orders
    API-->>checkoutService: Order created
    
    useCheckout->>checkoutService: processPayment(paymentData)
    checkoutService->>API: POST /api/checkout/payment
    API-->>checkoutService: Payment success
    
    checkoutService-->>useCheckout: Order complete
    useCheckout->>useCart: clearCart()
    useCart->>API: DELETE /api/cart/:userId
    
    useCheckout-->>CheckoutForm: Show confirmation
    CheckoutForm-->>User: Order success! 🎉
```

---

## 5. Hook Dependencies and Data Flow

```mermaid
graph LR
    subgraph "useCart Hook"
        CartState[Cart State]
        CartActions[Cart Actions]
        CartEffects[Side Effects]
    end
    
    subgraph "useProducts Hook"
        ProductState[Product State]
        ProductActions[Product Actions]
        ProductEffects[Side Effects]
    end
    
    subgraph "useCheckout Hook"
        CheckoutState[Checkout State]
        CheckoutActions[Checkout Actions]
        CheckoutEffects[Side Effects]
    end
    
    subgraph "Services"
        CS[cartService]
        PS[productService]
        CHS[checkoutService]
    end
    
    CartActions --> CS
    CartEffects --> usePersistence[useCartPersistence]
    usePersistence --> LocalStorage
    
    ProductActions --> PS
    ProductEffects --> useInventory[useInventoryCheck]
    useInventory --> IS[inventoryService]
    
    CheckoutActions --> CHS
    CheckoutEffects --> CartActions
    
    CS --> API[Backend API]
    PS --> API
    CHS --> API
    IS --> API
    
    style CartState fill:#fff9c4
    style ProductState fill:#c8e6c9
    style CheckoutState fill:#ffccbc
```

---

## 6. Complete Feature Flow

```mermaid
graph TD
    Start[User Opens Shop] --> Browse[Browse Products]
    
    Browse --> |useProducts| FetchProducts[Fetch Products from API]
    FetchProducts --> Display[Display ProductGrid]
    
    Display --> |Click Product| ViewDetails[View ProductCard]
    ViewDetails --> |Add to Cart| AddItem[useCart.addItem]
    
    AddItem --> |cartService| SaveToAPI[Save to Backend]
    AddItem --> |usePersistence| SaveLocal[Save to LocalStorage]
    
    SaveToAPI --> UpdateUI[Update CartIcon Badge]
    SaveLocal --> UpdateUI
    
    UpdateUI --> |User Continues| Browse
    UpdateUI --> |User Opens Cart| ViewCart[Open CartDrawer]
    
    ViewCart --> |Modify Items| UpdateCart[useCart.updateQuantity/removeItem]
    UpdateCart --> |cartService| SaveToAPI
    
    ViewCart --> |Click Checkout| StartCheckout[Navigate to Checkout]
    
    StartCheckout --> |useCheckout| EnterShipping[Enter Shipping Info]
    EnterShipping --> |checkoutService| CalcShipping[Calculate Shipping]
    
    CalcShipping --> EnterPayment[Enter Payment Info]
    EnterPayment --> Review[Review Order]
    
    Review --> |Submit| ProcessOrder[useCheckout.submitOrder]
    ProcessOrder --> |checkoutService| CreateOrder[Create Order in DB]
    CreateOrder --> ProcessPayment[Process Payment]
    
    ProcessPayment --> |Success| ClearCart[useCart.clearCart]
    ClearCart --> Confirmation[Show Order Confirmation]
    
    ProcessPayment --> |Failed| ShowError[Show Payment Error]
    ShowError --> EnterPayment
    
    Confirmation --> End[Order Complete ✓]
    
    style Start fill:#c8e6c9
    style End fill:#c8e6c9
    style AddItem fill:#ffe0b2
    style UpdateCart fill:#ffe0b2
    style ProcessOrder fill:#ffe0b2
    style SaveToAPI fill:#e1bee7
    style CreateOrder fill:#e1bee7
```

---

## 7. File Organization Visual

```mermaid
graph TD
    Root[shopping-cart/]
    
    Root --> Index[index.js<br/>Public API]
    Root --> Services[services/]
    Root --> Hooks[hooks/]
    Root --> Components[components/]
    Root --> Utils[utils/]
    Root --> Types[types/]
    Root --> Constants[constants/]
    
    Services --> CartSvc[cartService.js]
    Services --> ProductSvc[productService.js]
    Services --> CheckoutSvc[checkoutService.js]
    Services --> InventorySvc[inventoryService.js]
    
    Hooks --> UseCart[useCart.js]
    Hooks --> UseProducts[useProducts.js]
    Hooks --> UseCheckout[useCheckout.js]
    Hooks --> UsePersistence[useCartPersistence.js]
    Hooks --> UseInventory[useInventoryCheck.js]
    
    Components --> Cart[Cart/]
    Components --> Products[Products/]
    Components --> Checkout[Checkout/]
    Components --> Shared[shared/]
    
    Cart --> CartDrawer[CartDrawer.jsx]
    Cart --> CartIcon[CartIcon.jsx]
    Cart --> CartItem[CartItem.jsx]
    Cart --> CartSummary[CartSummary.jsx]
    
    Products --> ProductGrid[ProductGrid.jsx]
    Products --> ProductCard[ProductCard.jsx]
    Products --> ProductDetails[ProductDetails.jsx]
    Products --> AddToCartBtn[AddToCartButton.jsx]
    
    Checkout --> CheckoutForm[CheckoutForm.jsx]
    Checkout --> ShippingForm[ShippingForm.jsx]
    Checkout --> PaymentForm[PaymentForm.jsx]
    Checkout --> OrderReview[OrderReview.jsx]
    
    Shared --> PriceDisplay[PriceDisplay.jsx]
    Shared --> QuantitySelector[QuantitySelector.jsx]
    Shared --> StockBadge[StockBadge.jsx]
    
    Utils --> Calculations[cartCalculations.js]
    Utils --> Formatters[formatters.js]
    Utils --> Validators[validators.js]
    
    style Root fill:#e3f2fd
    style Services fill:#f3e5f5
    style Hooks fill:#fff3e0
    style Components fill:#e8f5e9
    style Utils fill:#fce4ec
```

---

## 8. State Management Flow

```mermaid
stateDiagram-v2
    [*] --> Empty: App Start
    
    Empty --> Loading: Fetch Cart
    Loading --> Empty: No Items
    Loading --> Active: Has Items
    
    Active --> Active: Add Item
    Active --> Active: Update Quantity
    Active --> Active: Remove Item
    Active --> Empty: Clear Cart
    
    Active --> CheckingOut: Start Checkout
    CheckingOut --> EnteringShipping: Next Step
    EnteringShipping --> EnteringPayment: Next Step
    EnteringPayment --> ReviewingOrder: Next Step
    ReviewingOrder --> ProcessingPayment: Submit
    
    ProcessingPayment --> OrderComplete: Success
    ProcessingPayment --> PaymentFailed: Failed
    
    PaymentFailed --> EnteringPayment: Retry
    
    OrderComplete --> Empty: Cart Cleared
    OrderComplete --> [*]: Done
    
    note right of Active
        Cart Items
        Subtotal
        Item Count
    end note
    
    note right of ProcessingPayment
        Create Order
        Process Payment
        Update Inventory
    end note
```

---

## 9. API Request Flow

```mermaid
graph LR
    subgraph "Frontend"
        Component[React Component]
        Hook[Custom Hook]
        Service[API Service]
    end
    
    subgraph "Network"
        HTTP[HTTP Request]
    end
    
    subgraph "Backend"
        Endpoint[API Endpoint]
        Controller[Controller]
        Database[(Database)]
    end
    
    Component -->|calls| Hook
    Hook -->|calls| Service
    Service -->|fetch| HTTP
    HTTP -->|POST/GET/PUT/DELETE| Endpoint
    Endpoint --> Controller
    Controller -->|query| Database
    Database -->|data| Controller
    Controller -->|response| Endpoint
    Endpoint -->|JSON| HTTP
    HTTP -->|data| Service
    Service -->|data| Hook
    Hook -->|state update| Component
    Component -->|re-render| User[User sees update]
    
    style Component fill:#bbdefb
    style Hook fill:#ffe0b2
    style Service fill:#e1bee7
    style Database fill:#c8e6c9
```

---

## 10. Testing Pyramid

```mermaid
graph TD
    subgraph "Testing Strategy"
        E2E[E2E Tests<br/>Full User Flows<br/>Cypress/Playwright]
        Integration[Integration Tests<br/>Hook + Service<br/>Component + Hook<br/>React Testing Library]
        Unit[Unit Tests<br/>Services<br/>Hooks<br/>Utils<br/>Components<br/>Jest/Vitest]
    end
    
    E2E --> Integration
    Integration --> Unit
    
    style E2E fill:#ffccbc
    style Integration fill:#fff9c4
    style Unit fill:#c8e6c9
```

---

## Key Takeaways from Diagrams

### 1. **Clear Layering**
- Components → Hooks → Services → API
- No component directly calls API
- Each layer has single responsibility

### 2. **Unidirectional Data Flow**
- Data flows down through props
- Events bubble up through callbacks
- State managed in hooks
- Side effects isolated

### 3. **Separation of Concerns**
- UI (Components) separated from logic (Hooks)
- Business logic separated from API calls (Services)
- Pure utilities for calculations

### 4. **Testability**
- Each layer can be tested independently
- Easy to mock dependencies
- Clear test boundaries

### 5. **Scalability**
- Easy to add new components
- Easy to add new hooks
- Easy to add new API endpoints
- Feature is self-contained

### 6. **Maintainability**
- Clear dependencies
- Single source of truth
- Easy to trace data flow
- Well-organized file structure
