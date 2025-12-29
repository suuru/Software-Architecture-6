# State Management Diagrams

## 1. State Classification Overview

```mermaid
graph TB
    State[Application State]
    
    State --> Local[Local State<br/>useState]
    State --> Global[Global State<br/>Zustand]
    State --> Server[Server State<br/>React Query]
    
    Local --> LocalEx1[Form Inputs]
    Local --> LocalEx2[UI Toggles]
    Local --> LocalEx3[Temp Values]
    
    Global --> GlobalEx1[Shopping Cart]
    Global --> GlobalEx2[Authentication]
    Global --> GlobalEx3[Theme/Locale]
    Global --> GlobalEx4[Wishlist]
    
    Server --> ServerEx1[Products]
    Server --> ServerEx2[Orders]
    Server --> ServerEx3[User Profile]
    Server --> ServerEx4[Reviews]
    
    style Local fill:#e3f2fd
    style Global fill:#fff3e0
    style Server fill:#f3e5f5
```

---

## 2. Data Flow Architecture

```mermaid
graph LR
    subgraph "Frontend"
        Components[React Components]
        LocalState[Local State<br/>useState]
        GlobalState[Global State<br/>Zustand]
        QueryCache[React Query<br/>Cache]
    end
    
    subgraph "Backend"
        API[REST API]
        Database[(Database)]
    end
    
    Components <--> LocalState
    Components <--> GlobalState
    Components <--> QueryCache
    QueryCache <--> API
    API <--> Database
    
    style LocalState fill:#bbdefb
    style GlobalState fill:#ffe0b2
    style QueryCache fill:#e1bee7
    style API fill:#c8e6c9
```

---

## 3. Shopping Cart State Flow

```mermaid
sequenceDiagram
    participant User
    participant ProductCard
    participant CartStore
    participant Header
    participant CartPage
    participant LocalStorage
    
    User->>ProductCard: Click "Add to Cart"
    ProductCard->>CartStore: addItem(product, quantity)
    CartStore->>CartStore: Update items array
    CartStore->>LocalStorage: Persist cart
    CartStore->>Header: Notify subscribers
    Header->>Header: Update cart badge
    CartStore->>CartPage: Notify subscribers
    CartPage->>CartPage: Re-render cart items
    
    Note over CartStore: Single source of truth
    Note over Header,CartPage: Multiple components in sync
```

---

## 4. Product Data Flow (React Query)

```mermaid
sequenceDiagram
    participant Component
    participant ReactQuery
    participant Cache
    participant API
    
    Component->>ReactQuery: useProducts()
    ReactQuery->>Cache: Check cache
    
    alt Data in cache and fresh
        Cache-->>ReactQuery: Return cached data
        ReactQuery-->>Component: data (instant)
    else Data stale or not in cache
        ReactQuery-->>Component: loading (from cache if exists)
        ReactQuery->>API: Fetch products
        API-->>ReactQuery: Product data
        ReactQuery->>Cache: Update cache
        ReactQuery-->>Component: data (updated)
    end
    
    Note over Cache: Shared across all components
    Note over ReactQuery: Automatic caching & refetching
```

---

## 5. State Ownership Map

```mermaid
graph TD
    App[App Root]
    
    App --> Header[Header]
    App --> ProductList[Product List Page]
    App --> ProductDetail[Product Detail Page]
    App --> CartPage[Cart Page]
    App --> Checkout[Checkout Page]
    
    Header --> SearchBar[Search Bar]
    Header --> CartIcon[Cart Icon]
    Header --> ThemeToggle[Theme Toggle]
    
    ProductList --> Filters[Filter Panel]
    ProductList --> ProductCard[Product Card]
    
    ProductDetail --> Gallery[Image Gallery]
    ProductDetail --> AddToCart[Add to Cart Button]
    
    CartPage --> CartItem[Cart Item]
    
    Checkout --> CheckoutForm[Checkout Form]
    
    %% Local State
    SearchBar -.-> |Local State| SearchTerm[searchTerm<br/>isDropdownOpen]
    Filters -.-> |Local State| TempFilters[tempFilters]
    Gallery -.-> |Local State| CurrentSlide[currentSlide]
    CheckoutForm -.-> |Local State| FormData[formData<br/>errors]
    
    %% Global State (Zustand)
    CartIcon -.-> |Zustand| CartStore[Cart Store]
    AddToCart -.-> |Zustand| CartStore
    CartPage -.-> |Zustand| CartStore
    Checkout -.-> |Zustand| CartStore
    
    ThemeToggle -.-> |Zustand| ThemeStore[Theme Store]
    App -.-> |Zustand| ThemeStore
    
    Header -.-> |Zustand| AuthStore[Auth Store]
    Checkout -.-> |Zustand| AuthStore
    
    %% Server State (React Query)
    ProductList -.-> |React Query| ProductsQuery[useProducts]
    ProductCard -.-> |React Query| ProductsQuery
    ProductDetail -.-> |React Query| ProductQuery[useProduct]
    CartPage -.-> |React Query| ProductsQuery
    Checkout -.-> |React Query| CreateOrder[useCreateOrder]
    
    style SearchTerm fill:#bbdefb
    style TempFilters fill:#bbdefb
    style CurrentSlide fill:#bbdefb
    style FormData fill:#bbdefb
    
    style CartStore fill:#ffe0b2
    style ThemeStore fill:#ffe0b2
    style AuthStore fill:#ffe0b2
    
    style ProductsQuery fill:#e1bee7
    style ProductQuery fill:#e1bee7
    style CreateOrder fill:#e1bee7
```

---

## 6. State Decision Flowchart

```mermaid
graph TD
    Start[Need to store data?]
    
    Start --> API{Data from API?}
    
    API -->|Yes| UseQuery[Use React Query]
    UseQuery --> QueryType{Type of operation?}
    QueryType -->|Fetch| Read[useQuery]
    QueryType -->|Create/Update| Write[useMutation]
    
    API -->|No| Multiple{Multiple components<br/>need this?}
    
    Multiple -->|No| Persist{Persist across<br/>unmounts?}
    Persist -->|Yes| ZustandSingle[Zustand with persist]
    Persist -->|No| LocalState[useState]
    
    Multiple -->|Yes| GlobalType{Type of data?}
    GlobalType -->|User prefs<br/>Cart, Auth| ZustandGlobal[Zustand]
    GlobalType -->|Derived from props| Props[Props/Context]
    
    style UseQuery fill:#e1bee7
    style Read fill:#e1bee7
    style Write fill:#e1bee7
    style ZustandGlobal fill:#ffe0b2
    style ZustandSingle fill:#ffe0b2
    style LocalState fill:#bbdefb
    style Props fill:#c8e6c9
```

---

## 7. Component State Dependencies

```mermaid
graph TB
    subgraph "Product List Page"
        PL[ProductListPage]
        PF[ProductFilters]
        PG[ProductGrid]
        PC[ProductCard]
    end
    
    subgraph "Local State"
        TF[tempFilters<br/>useState]
        H[isHovered<br/>useState]
    end
    
    subgraph "Server State"
        UP[useProducts<br/>React Query]
    end
    
    subgraph "Global State"
        CS[Cart Store<br/>Zustand]
    end
    
    PL --> PF
    PL --> PG
    PG --> PC
    
    PF -.-> TF
    PC -.-> H
    
    PL -.-> UP
    PC -.-> UP
    
    PC -.-> CS
    
    style TF fill:#bbdefb
    style H fill:#bbdefb
    style UP fill:#e1bee7
    style CS fill:#ffe0b2
```

---

## 8. State Update Patterns

```mermaid
graph LR
    subgraph "Local State Update"
        C1[Component]
        LS[Local State]
        C1 -->|setState| LS
        LS -->|re-render| C1
    end
    
    subgraph "Global State Update"
        C2[Component A]
        C3[Component B]
        GS[Global Store]
        C2 -->|action| GS
        GS -->|notify| C2
        GS -->|notify| C3
    end
    
    subgraph "Server State Update"
        C4[Component]
        RQ[React Query]
        API[API]
        C4 -->|mutate| RQ
        RQ -->|HTTP| API
        API -->|response| RQ
        RQ -->|update cache| RQ
        RQ -->|re-render| C4
    end
    
    style LS fill:#bbdefb
    style GS fill:#ffe0b2
    style RQ fill:#e1bee7
```

---

## 9. E-Commerce App State Map

```
┌─────────────────────────────────────────────────────────────────┐
│                        E-Commerce App                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📱 LOCAL STATE (Component-level)                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                           │   │
│  │  SearchBar                                                │   │
│  │  ├─ searchTerm: string                                   │   │
│  │  └─ isDropdownOpen: boolean                              │   │
│  │                                                           │   │
│  │  ProductFilters                                           │   │
│  │  ├─ tempFilters: FilterState                             │   │
│  │  └─ isExpanded: boolean                                  │   │
│  │                                                           │   │
│  │  ProductImageGallery                                      │   │
│  │  ├─ currentSlide: number                                 │   │
│  │  └─ isZoomed: boolean                                    │   │
│  │                                                           │   │
│  │  CheckoutForm                                             │   │
│  │  ├─ formData: FormState                                  │   │
│  │  └─ validationErrors: ErrorState                         │   │
│  │                                                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  🌍 GLOBAL STATE (Zustand)                                      │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                           │   │
│  │  Cart Store (Persisted)                                  │   │
│  │  ├─ items: CartItem[]                                    │   │
│  │  ├─ itemCount: number (computed)                         │   │
│  │  ├─ total: number (computed)                             │   │
│  │  ├─ addItem(product, qty)                                │   │
│  │  ├─ removeItem(id)                                       │   │
│  │  ├─ updateQuantity(id, qty)                              │   │
│  │  └─ clearCart()                                          │   │
│  │                                                           │   │
│  │  Auth Store (Persisted)                                  │   │
│  │  ├─ user: User | null                                    │   │
│  │  ├─ token: string | null                                 │   │
│  │  ├─ isAuthenticated: boolean (computed)                  │   │
│  │  ├─ setAuth(user, token)                                 │   │
│  │  ├─ logout()                                             │   │
│  │  └─ updateUser(data)                                     │   │
│  │                                                           │   │
│  │  Wishlist Store (Persisted)                              │   │
│  │  ├─ items: string[]                                      │   │
│  │  ├─ addToWishlist(productId)                             │   │
│  │  ├─ removeFromWishlist(productId)                        │   │
│  │  └─ isInWishlist(productId)                              │   │
│  │                                                           │   │
│  │  Theme Store (Persisted)                                 │   │
│  │  ├─ theme: 'light' | 'dark'                              │   │
│  │  ├─ setTheme(theme)                                      │   │
│  │  └─ toggleTheme()                                        │   │
│  │                                                           │   │
│  │  UI Store                                                │   │
│  │  ├─ notifications: Notification[]                        │   │
│  │  ├─ showNotification(message, type)                     │   │
│  │  └─ removeNotification(id)                              │   │
│  │                                                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ☁️  SERVER STATE (React Query)                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                                                           │   │
│  │  Products                                                │   │
│  │  ├─ useProducts(filters)                                 │   │
│  │  │   ├─ Key: ['products', filters]                       │   │
│  │  │   ├─ Stale: 5 minutes                                 │   │
│  │  │   └─ Cache: 10 minutes                                │   │
│  │  ├─ useProduct(id)                                       │   │
│  │  │   ├─ Key: ['product', id]                             │   │
│  │  │   ├─ Stale: 10 minutes                                │   │
│  │  │   └─ Cache: 30 minutes                                │   │
│  │  ├─ useInfiniteProducts()                                │   │
│  │  │   └─ For pagination/infinite scroll                   │   │
│  │  └─ useSearchProducts(query)                             │   │
│  │      ├─ Key: ['products', 'search', query]               │   │
│  │      └─ Stale: 2 minutes                                 │   │
│  │                                                           │   │
│  │  Orders                                                  │   │
│  │  ├─ useOrders()                                          │   │
│  │  │   ├─ Key: ['orders']                                  │   │
│  │  │   └─ Stale: 1 minute                                  │   │
│  │  ├─ useOrder(id)                                         │   │
│  │  │   └─ Key: ['order', id]                               │   │
│  │  └─ useCreateOrder() (mutation)                          │   │
│  │      └─ Invalidates: ['orders']                          │   │
│  │                                                           │   │
│  │  User                                                    │   │
│  │  ├─ useUserProfile()                                     │   │
│  │  │   └─ Key: ['user', 'profile']                         │   │
│  │  └─ useUpdateProfile() (mutation)                        │   │
│  │      └─ Updates: ['user', 'profile']                     │   │
│  │                                                           │   │
│  │  Reviews                                                 │   │
│  │  ├─ useReviews(productId)                                │   │
│  │  │   └─ Key: ['reviews', productId]                      │   │
│  │  └─ useCreateReview() (mutation)                         │   │
│  │      └─ Invalidates: ['reviews', productId]              │   │
│  │                                                           │   │
│  │  Categories                                              │   │
│  │  └─ useCategories()                                      │   │
│  │      ├─ Key: ['categories']                              │   │
│  │      ├─ Stale: 30 minutes                                │   │
│  │      └─ Cache: 1 hour                                    │   │
│  │                                                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Real-World Example: Adding Product to Cart

```
User Action: Click "Add to Cart" on Product #123
│
├─ Step 1: Component calls action
│   ProductCard.jsx
│   const addItem = useCartStore(state => state.addItem);
│   addItem(product, 1);
│
├─ Step 2: Zustand store updates
│   cartStore.js
│   - Check if item exists
│   - If yes: increment quantity
│   - If no: add new item
│   - Calculate new itemCount
│   - Calculate new total
│
├─ Step 3: Persist to localStorage
│   Zustand persist middleware
│   localStorage.setItem('cart-storage', JSON.stringify(state))
│
├─ Step 4: Notify all subscribers
│   Zustand notifies components using cart data:
│   ├─ Header (shows new count badge)
│   ├─ CartPage (shows new item if open)
│   ├─ Checkout (shows updated total)
│   └─ ProductCard (could show "In cart" indicator)
│
└─ Step 5: UI updates everywhere
    All subscribed components re-render with new data
    User sees instant feedback across entire app
```

---

## Key Takeaways

1. **Local State** = Component-only, temporary, resets on unmount
2. **Global State** = Shared across app, persisted, synchronized
3. **Server State** = From API, cached, automatically refetched

4. **React Query** handles:
   - Caching
   - Refetching
   - Loading/error states
   - Request deduplication

5. **Zustand** handles:
   - Cart, auth, theme
   - Persistence
   - Global synchronization

6. **useState** handles:
   - Form inputs
   - UI toggles
   - Temporary values
