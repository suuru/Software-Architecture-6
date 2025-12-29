# State Management Demo - E-Commerce App

## 🎯 What This Demo Shows

A complete state management implementation showing:
- ✅ **Local State** - Component-specific UI state
- ✅ **Global State** - Shared app state with Zustand
- ✅ **Server State** - API data with React Query
- ✅ **Clear separation** - Each type in the right place

## 🚀 Quick Start

### Option 1: Open HTML Demo (Easiest!)
Just open `demo.html` in your browser - no build tools needed!

### Option 2: Run in React Project
Copy the files into your React project and follow the setup below.

## 📊 State Classification in This App

### 🔵 LOCAL STATE (useState)

**What:** Component-specific state that doesn't need sharing

**In This App:**
- `ProductCard`: `isHovered` - Hover effect state
- `ProductList`: `selectedCategory` - Filter selection
- `SearchBar`: `searchTerm`, `isDropdownOpen`

**Why Local:**
- Only one component needs this data
- Resets when component unmounts
- No need for global access
- Fast and simple

```javascript
function ProductCard({ product }) {
  // LOCAL: Only this card needs hover state
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Component uses isHovered for styling */}
    </div>
  );
}
```

---

### 🟡 GLOBAL STATE (Zustand)

**What:** Client-side state shared across multiple components

**In This App:**
- **Cart Store**: Items, quantities, totals
- **Auth Store**: User, token, authentication status
- **Theme Store**: Dark/light mode
- **Wishlist Store**: Saved product IDs

**Why Global:**
- Multiple components need access (Header, Cart Page, Checkout)
- Persists across navigation
- Must stay synchronized everywhere
- Survives page refresh (with persistence)

```javascript
// stores/cartStore.js
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product) => { /* ... */ },
      removeItem: (id) => { /* ... */ },
      
      // Computed values
      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
      
      get total() {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity, 0
        );
      }
    }),
    { name: 'cart-storage' } // Persists to localStorage
  )
);

// Usage in ANY component
function Header() {
  const itemCount = useCartStore(state => state.itemCount); // Auto-updates!
  return <CartBadge count={itemCount} />;
}

function ProductCard({ product }) {
  const addItem = useCartStore(state => state.addItem);
  return <button onClick={() => addItem(product)}>Add to Cart</button>;
}
```

---

### 🟣 SERVER STATE (React Query)

**What:** Data from the API with caching and synchronization

**In This App:**
- **Products**: Product catalog, search results
- **Orders**: Order history
- **User Profile**: User data from backend
- **Reviews**: Product reviews
- **Categories**: Product categories

**Why Server State:**
- Data lives on the server
- Needs caching (avoid re-fetching)
- Needs background updates
- Needs loading/error states
- Multiple components may need same data

```javascript
// hooks/useProducts.js
export function useProducts(filters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Usage
function ProductList() {
  const { data: products, isLoading, error } = useProducts();
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage />;
  
  return products.map(p => <ProductCard product={p} />);
}

// Same data, different component - uses cache!
function ProductCount() {
  const { data: products } = useProducts(); // Instant! Uses cache
  return <span>{products?.length} products</span>;
}
```

---

## 🗺️ State Location Map

```
┌─────────────────────────────────────────────────────────┐
│                    APPLICATION STATE                    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  LOCAL STATE (useState)                                 │
│  ├─ ProductCard: isHovered                             │
│  ├─ ProductList: selectedCategory                      │
│  ├─ SearchBar: searchTerm, isDropdownOpen             │
│  └─ ImageGallery: currentSlide                         │
│                                                         │
│  Where: Inside component                                │
│  Owner: The component itself                            │
│  Updates: setState                                      │
│  Lifetime: While component is mounted                   │
│  Persisted: No                                          │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  GLOBAL STATE (Zustand)                                 │
│  ├─ Cart Store                                          │
│  │   ├─ items: CartItem[]                              │
│  │   ├─ addItem(product, qty)                          │
│  │   ├─ removeItem(id)                                 │
│  │   ├─ updateQuantity(id, qty)                        │
│  │   └─ clearCart()                                    │
│  │                                                      │
│  ├─ Auth Store                                          │
│  │   ├─ user: User | null                              │
│  │   ├─ token: string                                  │
│  │   ├─ login(credentials)                             │
│  │   └─ logout()                                       │
│  │                                                      │
│  └─ Theme Store                                         │
│      ├─ theme: 'light' | 'dark'                        │
│      └─ toggleTheme()                                  │
│                                                         │
│  Where: Zustand store (global)                         │
│  Owner: Store                                           │
│  Updates: Store actions                                 │
│  Accessed By: Multiple components                      │
│  Lifetime: Entire app session                          │
│  Persisted: Yes (localStorage)                         │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  SERVER STATE (React Query)                             │
│  ├─ Products                                            │
│  │   ├─ useProducts(filters)                           │
│  │   └─ useProduct(id)                                 │
│  │                                                      │
│  ├─ Orders                                              │
│  │   ├─ useOrders()                                    │
│  │   └─ useCreateOrder() (mutation)                    │
│  │                                                      │
│  └─ User                                                │
│      ├─ useUserProfile()                               │
│      └─ useUpdateProfile() (mutation)                  │
│                                                         │
│  Where: React Query cache (global)                     │
│  Owner: React Query                                     │
│  Updates: Automatic refetch, mutations                 │
│  Accessed By: Any component using hooks                │
│  Lifetime: Based on staleTime/cacheTime               │
│  Persisted: No (memory only)                           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🔄 State Update Patterns

### Local State Updates
```javascript
// Simple update
const [value, setValue] = useState(0);
setValue(5);

// Functional update (uses previous state)
setValue(prev => prev + 1);

// Object update
const [form, setForm] = useState({ name: '', email: '' });
setForm(prev => ({ ...prev, name: 'John' }));
```

### Global State Updates (Zustand)
```javascript
// Get action from store
const addItem = useCartStore(state => state.addItem);

// Call action
addItem(product, 1);

// Zustand automatically:
// 1. Updates the store
// 2. Persists to localStorage (if configured)
// 3. Notifies all subscribed components
// 4. Components re-render with new data
```

### Server State Updates (React Query)
```javascript
// Fetch (useQuery)
const { data, isLoading, refetch } = useProducts();

// Manual refetch
refetch();

// Mutation (create/update/delete)
const { mutate } = useCreateOrder();
mutate(orderData); // Automatically invalidates related queries
```

---

## 📂 File Structure

```
state-demo/
├── stores/
│   ├── cartStore.js           # Cart global state
│   ├── authStore.js           # Auth global state
│   └── themeStore.js          # Theme global state
│
├── hooks/
│   └── useProducts.js         # React Query hooks for products
│
├── components/
│   ├── Header.jsx             # Uses: cart, auth, theme stores
│   ├── ProductCard.jsx        # Uses: local (hover) + cart store
│   ├── ProductList.jsx        # Uses: local (filter) + server state
│   └── CartDrawer.jsx         # Uses: cart store
│
└── demo.html                  # Standalone demo
```

---

## 🎓 Key Decisions Made

### Why Zustand over Redux?
- ✅ 90% less boilerplate
- ✅ No actions/reducers/types needed
- ✅ Built-in persistence middleware
- ✅ Simpler API
- ✅ Same functionality

### Why React Query for Server Data?
- ✅ Automatic caching
- ✅ Background refetching
- ✅ Request deduplication
- ✅ Built-in loading/error states
- ✅ No need to store API data in global state

### Why Not Context for Everything?
- ❌ Context causes unnecessary re-renders
- ❌ No built-in persistence
- ❌ No caching for server data
- ✅ Use Context for theme (if not using Zustand)

---

## 🔍 Real-World Example: Adding to Cart

```
User clicks "Add to Cart" on Product #123
│
├─ ProductCard Component
│   const addItem = useCartStore(state => state.addItem);
│   addItem(product, 1);
│
├─ Zustand Cart Store
│   1. Receives addItem call
│   2. Updates items array
│   3. Recalculates itemCount and total (computed)
│   4. Persists to localStorage
│   5. Notifies all subscribers
│
├─ Components Re-render
│   ├─ Header: Shows new cart count badge
│   ├─ CartDrawer: Shows new item (if open)
│   └─ ProductCard: Could show "In Cart" badge
│
└─ User sees instant feedback everywhere!
```

---

## 📊 State Decision Tree

```
Need to store data?
│
├─ From API? 
│  └─ YES → Use React Query
│     ├─ Fetching → useQuery
│     └─ Mutating → useMutation
│
├─ Shared across components?
│  ├─ YES → Use Zustand
│  │   └─ Examples: cart, auth, theme
│  │
│  └─ NO → Does it persist?
│      ├─ YES → Use Zustand with persist
│      └─ NO → Use useState
│
└─ Just UI state?
   └─ Use useState
```

---

## ⚙️ Setup Instructions

### Install Dependencies
```bash
npm install @tanstack/react-query zustand
npm install @tanstack/react-query-devtools --save-dev
```

### Setup React Query
```javascript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
    </QueryClientProvider>
  );
}
```

### Create Stores
```javascript
// stores/cartStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product) => { /* ... */ }
    }),
    { name: 'cart-storage' }
  )
);
```

---

## 🎯 Best Practices

### DO ✅
1. Start with local state (useState)
2. Use React Query for ALL server data
3. Use Zustand for true global state (cart, auth, theme)
4. Keep computed values in stores (itemCount, total)
5. Persist important state (cart, auth, preferences)

### DON'T ❌
1. Don't store server data in Zustand
2. Don't lift state too early
3. Don't duplicate state across stores
4. Don't use global state for UI-only state
5. Don't fetch then store in global state

---

## 🧪 Test the Demo

Open `demo.html` and try:

1. **Local State**: Hover over product cards (only that card changes)
2. **Global State**: Add items to cart (badge updates in header)
3. **Server State**: Products load from API (cached automatically)
4. **Theme**: Toggle theme (affects entire app)
5. **Persistence**: Refresh page (cart persists!)

---

## 📚 Summary

| State Type | Tool | Example | Shared | Persisted |
|------------|------|---------|--------|-----------|
| **Local** | useState | Hover state, form inputs | No | No |
| **Global** | Zustand | Cart, auth, theme | Yes | Yes |
| **Server** | React Query | Products, orders | Yes | No |

**Key Principle:** Server data ≠ Global state

Use React Query for API data, Zustand for client state, useState for component state.
