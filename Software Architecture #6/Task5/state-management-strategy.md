# State Management Strategy: E-Commerce Application

## 📋 Table of Contents
1. [State Classification](#state-classification)
2. [Tool Selection](#tool-selection)
3. [State Architecture](#state-architecture)
4. [Implementation Guide](#implementation-guide)
5. [State Flow Diagrams](#state-flow-diagrams)

---

## 🎯 Application Overview

**Sample App:** E-Commerce Store
- Product browsing and search
- Shopping cart
- User authentication
- Order history
- Wishlist
- User preferences

---

## 📊 State Classification

### 1. LOCAL STATE (Component-level)

**Definition:** State that only affects a single component and doesn't need to be shared.

**Examples in E-Commerce:**
- ✅ Form input values (search box, checkout forms)
- ✅ UI toggles (dropdown open/closed, modal visibility)
- ✅ Hover states, focus states
- ✅ Temporary filters before applying
- ✅ Pagination current page
- ✅ Accordion expand/collapse
- ✅ Image carousel current slide

**Tool:** React `useState`, `useReducer`

**Why Local:**
- No other component needs this data
- Doesn't persist across navigation
- Resets when component unmounts
- Simple and fast

**Example:**
```javascript
function SearchBar() {
  const [searchTerm, setSearchTerm] = useState(''); // LOCAL
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // LOCAL
  
  return (
    <input 
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  );
}
```

---

### 2. GLOBAL STATE (Client-side shared state)

**Definition:** State that needs to be accessed by multiple components across the app.

**Examples in E-Commerce:**
- ✅ Shopping cart items and count
- ✅ User authentication status
- ✅ Current user profile
- ✅ App theme (dark/light mode)
- ✅ Selected language/locale
- ✅ Toast notifications
- ✅ Modal state (when controlled globally)
- ✅ Wishlist items
- ✅ Recently viewed products

**Tool:** Zustand (chosen for simplicity)

**Why Global:**
- Multiple components need access
- Persists across navigation
- Needs to be in sync everywhere
- User actions affect multiple views

**Example:**
```javascript
// Cart visible in: Header, Cart Page, Checkout
// Theme affects: Every component
// Auth status affects: Header, Protected Routes, Profile
```

---

### 3. SERVER STATE (Data from API)

**Definition:** State that represents data from the backend, with caching, refetching, and synchronization concerns.

**Examples in E-Commerce:**
- ✅ Product catalog
- ✅ Product details
- ✅ Order history
- ✅ User profile data
- ✅ Reviews and ratings
- ✅ Inventory status
- ✅ Shipping options
- ✅ Payment methods

**Tool:** TanStack Query (React Query)

**Why Server State:**
- Data lives on server
- Needs caching
- Needs automatic refetching
- Needs loading/error states
- Can become stale
- Multiple components may request same data

**Example:**
```javascript
// Product data fetched from API
// Cached for 5 minutes
// Automatically refetched when stale
// Shared across components
```

---

## 🛠️ Tool Selection

### React Query (TanStack Query) - Server State
**Use for:** All API data

**Reasons:**
- ✅ Automatic caching
- ✅ Background refetching
- ✅ Request deduplication
- ✅ Optimistic updates
- ✅ Infinite scroll / pagination
- ✅ Loading and error states
- ✅ Stale-while-revalidate
- ✅ Prefetching

**Benefits:**
- Eliminates need for Redux for server data
- Reduces boilerplate by 90%
- Better UX with smart caching
- Automatic retry and error handling

---

### Zustand - Global Client State
**Use for:** Cart, auth, theme, wishlist

**Reasons:**
- ✅ Simple API (minimal boilerplate)
- ✅ No Provider needed
- ✅ TypeScript friendly
- ✅ Middleware support (persist, devtools)
- ✅ Small bundle size (1kb)
- ✅ React hooks based

**Why not Redux:**
- Too much boilerplate for our needs
- Actions, reducers, types = complexity
- Zustand does same job with less code

**Why not Context:**
- Context causes re-renders
- No built-in persistence
- No middleware ecosystem
- Zustand is optimized

---

### React useState/useReducer - Local State
**Use for:** Component-specific UI state

**Reasons:**
- ✅ Built into React
- ✅ No extra dependencies
- ✅ Perfect for local concerns
- ✅ Simple to understand
- ✅ Fast and lightweight

---

## 🏗️ State Architecture

### State Ownership Map

```
┌─────────────────────────────────────────────────────────────┐
│                     Application State                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  LOCAL STATE (useState)                                     │
│  ├─ SearchBar: searchTerm, isDropdownOpen                  │
│  ├─ ProductCard: isHovered                                 │
│  ├─ ImageGallery: currentSlide                             │
│  ├─ FilterPanel: tempFilters (before apply)                │
│  ├─ CheckoutForm: formData, validationErrors               │
│  └─ Modal: isOpen (if component-controlled)                │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  GLOBAL STATE (Zustand)                                     │
│  ├─ Cart Store                                              │
│  │   ├─ items: CartItem[]                                  │
│  │   ├─ addItem(product, quantity)                         │
│  │   ├─ removeItem(productId)                              │
│  │   ├─ updateQuantity(productId, quantity)                │
│  │   └─ clearCart()                                        │
│  │                                                          │
│  ├─ Auth Store                                              │
│  │   ├─ user: User | null                                  │
│  │   ├─ isAuthenticated: boolean                           │
│  │   ├─ login(credentials)                                 │
│  │   ├─ logout()                                           │
│  │   └─ setUser(user)                                      │
│  │                                                          │
│  ├─ Wishlist Store                                          │
│  │   ├─ items: ProductId[]                                 │
│  │   ├─ addToWishlist(productId)                           │
│  │   └─ removeFromWishlist(productId)                      │
│  │                                                          │
│  ├─ Theme Store                                             │
│  │   ├─ theme: 'light' | 'dark'                            │
│  │   └─ toggleTheme()                                      │
│  │                                                          │
│  └─ UI Store                                                │
│      ├─ notifications: Notification[]                       │
│      ├─ showNotification(message, type)                    │
│      └─ removeNotification(id)                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  SERVER STATE (React Query)                                 │
│  ├─ Products                                                │
│  │   ├─ useProducts(filters) - Product list                │
│  │   ├─ useProduct(id) - Single product                    │
│  │   ├─ useInfiniteProducts() - Pagination                 │
│  │   └─ useSearchProducts(query) - Search                  │
│  │                                                          │
│  ├─ Orders                                                  │
│  │   ├─ useOrders() - Order history                        │
│  │   ├─ useOrder(id) - Single order                        │
│  │   └─ useCreateOrder() - Place order                     │
│  │                                                          │
│  ├─ User                                                    │
│  │   ├─ useUserProfile() - Current user                    │
│  │   └─ useUpdateProfile() - Update user                   │
│  │                                                          │
│  ├─ Reviews                                                 │
│  │   ├─ useReviews(productId) - Product reviews            │
│  │   └─ useCreateReview() - Add review                     │
│  │                                                          │
│  └─ Categories                                              │
│      └─ useCategories() - Product categories               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📝 Detailed State Documentation

### LOCAL STATE Examples

#### 1. SearchBar Component
```javascript
function SearchBar() {
  // LOCAL: Only SearchBar needs this
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  // SERVER STATE: Search results
  const { data: results } = useSearchProducts(searchTerm);
  
  return (
    <div>
      <input 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        onFocus={() => setIsDropdownOpen(true)}
      />
      {isDropdownOpen && <SearchDropdown results={results} />}
    </div>
  );
}
```

**State Location:** Component
**Owner:** SearchBar
**Update Method:** setState
**Lifetime:** While component is mounted
**Persisted:** No

---

#### 2. ProductImageGallery Component
```javascript
function ProductImageGallery({ images }) {
  // LOCAL: Only this gallery needs current slide
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  
  return (
    <div>
      <img src={images[currentSlide]} />
      <button onClick={() => setCurrentSlide(prev => prev + 1)}>
        Next
      </button>
    </div>
  );
}
```

**State Location:** Component
**Owner:** ProductImageGallery
**Update Method:** setState
**Lifetime:** While viewing product
**Persisted:** No

---

### GLOBAL STATE Examples

#### 1. Cart Store (Zustand)
```javascript
// stores/cartStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      addItem: (product, quantity = 1) => set((state) => {
        const existingItem = state.items.find(item => item.id === product.id);
        
        if (existingItem) {
          return {
            items: state.items.map(item =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            )
          };
        }
        
        return {
          items: [...state.items, { ...product, quantity }]
        };
      }),
      
      removeItem: (productId) => set((state) => ({
        items: state.items.filter(item => item.id !== productId)
      })),
      
      updateQuantity: (productId, quantity) => set((state) => ({
        items: state.items.map(item =>
          item.id === productId ? { ...item, quantity } : item
        )
      })),
      
      clearCart: () => set({ items: [] }),
      
      // Computed values
      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
      
      get total() {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        );
      }
    }),
    {
      name: 'cart-storage', // localStorage key
    }
  )
);
```

**State Location:** Zustand store (global)
**Owner:** cartStore
**Update Method:** Store actions (addItem, removeItem, etc.)
**Accessed By:** Header (count), Cart Page, Checkout, Product Cards
**Lifetime:** Persists across sessions
**Persisted:** Yes (localStorage via middleware)

**Usage:**
```javascript
function Header() {
  const itemCount = useCartStore((state) => state.itemCount);
  return <CartIcon count={itemCount} />;
}

function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);
  return (
    <button onClick={() => addItem(product)}>
      Add to Cart
    </button>
  );
}

function CartPage() {
  const items = useCartStore((state) => state.items);
  const total = useCartStore((state) => state.total);
  const removeItem = useCartStore((state) => state.removeItem);
  
  return (
    <div>
      {items.map(item => (
        <CartItem 
          key={item.id}
          item={item}
          onRemove={() => removeItem(item.id)}
        />
      ))}
      <Total amount={total} />
    </div>
  );
}
```

---

#### 2. Auth Store (Zustand)
```javascript
// stores/authStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      
      setAuth: (user, token) => set({ user, token }),
      
      logout: () => set({ user: null, token: null }),
      
      updateUser: (userData) => set((state) => ({
        user: { ...state.user, ...userData }
      })),
      
      get isAuthenticated() {
        return !!get().token;
      }
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

**State Location:** Zustand store (global)
**Owner:** authStore
**Update Method:** Store actions (setAuth, logout, updateUser)
**Accessed By:** Header, Profile Page, Protected Routes, Checkout
**Lifetime:** Persists across sessions
**Persisted:** Yes (localStorage)

---

#### 3. Theme Store (Zustand)
```javascript
// stores/themeStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'light',
      
      setTheme: (theme) => set({ theme }),
      
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light'
      }))
    }),
    {
      name: 'theme-storage',
    }
  )
);
```

**State Location:** Zustand store (global)
**Owner:** themeStore
**Update Method:** Store actions (setTheme, toggleTheme)
**Accessed By:** Every component (via context or direct access)
**Lifetime:** Persists across sessions
**Persisted:** Yes (localStorage)

---

### SERVER STATE Examples

#### 1. Products Query
```javascript
// hooks/useProducts.js
import { useQuery } from '@tanstack/react-query';
import { productService } from '../services/productService';

export function useProducts(filters = {}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useProduct(productId) {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: () => productService.getProduct(productId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!productId, // Only fetch if productId exists
  });
}

export function useInfiniteProducts(filters = {}) {
  return useInfiniteQuery({
    queryKey: ['products', 'infinite', filters],
    queryFn: ({ pageParam = 1 }) =>
      productService.getProducts({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}
```

**State Location:** React Query cache (global)
**Owner:** React Query
**Update Method:** Automatic refetch, manual refetch, mutations
**Accessed By:** Product List, Product Details, Search Results
**Lifetime:** Based on staleTime and cacheTime
**Persisted:** No (memory only, cleared on refresh)

**Usage:**
```javascript
function ProductList() {
  const { data, isLoading, error } = useProducts({ category: 'electronics' });
  
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  
  return (
    <div>
      {data.products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function ProductDetails({ productId }) {
  const { data: product, isLoading } = useProduct(productId);
  
  if (isLoading) return <LoadingSkeleton />;
  
  return <ProductInfo product={product} />;
}
```

**Why React Query:**
- Automatic caching: Same product fetched once, used everywhere
- Background updates: Data stays fresh automatically
- Deduplication: Multiple components requesting same data = one request
- Loading states: Built-in loading/error/success states
- Optimistic updates: UI updates before server confirms

---

#### 2. Orders Query & Mutation
```javascript
// hooks/useOrders.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orderService } from '../services/orderService';

export function useOrders() {
  return useQuery({
    queryKey: ['orders'],
    queryFn: orderService.getOrders,
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { clearCart } = useCartStore();
  
  return useMutation({
    mutationFn: orderService.createOrder,
    onSuccess: (newOrder) => {
      // Update orders cache
      queryClient.invalidateQueries(['orders']);
      
      // Clear cart (global state)
      clearCart();
      
      // Show success notification
      toast.success('Order placed successfully!');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });
}
```

**State Location:** React Query cache
**Owner:** React Query
**Update Method:** Mutations trigger cache updates
**Accessed By:** Order History, Checkout Confirmation
**Lifetime:** Based on staleTime
**Persisted:** No

**Usage:**
```javascript
function CheckoutPage() {
  const cart = useCartStore((state) => state.items);
  const { mutate: createOrder, isLoading } = useCreateOrder();
  
  const handleCheckout = () => {
    createOrder({
      items: cart,
      shippingAddress: address,
      paymentMethod: payment
    });
  };
  
  return (
    <button onClick={handleCheckout} disabled={isLoading}>
      {isLoading ? 'Processing...' : 'Place Order'}
    </button>
  );
}
```

---

## 🔄 State Update Patterns

### 1. LOCAL STATE Updates
```javascript
// Simple setState
const [value, setValue] = useState(initial);
setValue(newValue);

// Functional update (depends on previous state)
setValue(prev => prev + 1);

// Multiple state values
const [formData, setFormData] = useState({
  name: '',
  email: ''
});

setFormData(prev => ({
  ...prev,
  name: 'John'
}));
```

---

### 2. GLOBAL STATE Updates (Zustand)
```javascript
// Direct action call
const addItem = useCartStore((state) => state.addItem);
addItem(product, quantity);

// Multiple actions
const { addItem, removeItem } = useCartStore();
addItem(product);
removeItem(productId);

// Derived values (computed)
const itemCount = useCartStore((state) => state.itemCount);
const total = useCartStore((state) => state.total);
```

---

### 3. SERVER STATE Updates (React Query)
```javascript
// Automatic refetch
const { data, refetch } = useProducts();
refetch(); // Manual refetch

// Mutation (create, update, delete)
const { mutate: updateProduct } = useMutation({
  mutationFn: productService.updateProduct,
  onSuccess: () => {
    queryClient.invalidateQueries(['products']);
  }
});

updateProduct({ id: 1, name: 'New Name' });

// Optimistic update
const { mutate } = useMutation({
  mutationFn: updateProduct,
  onMutate: async (newProduct) => {
    // Cancel ongoing refetches
    await queryClient.cancelQueries(['product', newProduct.id]);
    
    // Snapshot previous value
    const previousProduct = queryClient.getQueryData(['product', newProduct.id]);
    
    // Optimistically update
    queryClient.setQueryData(['product', newProduct.id], newProduct);
    
    return { previousProduct };
  },
  onError: (err, newProduct, context) => {
    // Rollback on error
    queryClient.setQueryData(
      ['product', newProduct.id],
      context.previousProduct
    );
  }
});
```

---

## 📊 State Decision Tree

```
Need to store data?
│
├─ Does this data come from an API?
│  │
│  ├─ YES → Use React Query
│  │   ├─ Fetching: useQuery
│  │   ├─ Creating: useMutation
│  │   └─ Real-time: useQuery with refetchInterval
│  │
│  └─ NO → Continue to next question
│
├─ Do multiple components need this data?
│  │
│  ├─ YES → Is it user preference or app-wide setting?
│  │   │
│  │   ├─ YES → Use Zustand
│  │   │   └─ Examples: theme, language, cart, auth
│  │   │
│  │   └─ NO → Could it be derived from props?
│  │       │
│  │       ├─ YES → Pass via props or Context
│  │       └─ NO → Use Zustand
│  │
│  └─ NO → Does it need to persist across unmounts?
│      │
│      ├─ YES → Use Zustand with persist
│      └─ NO → Use useState (local state)
│
└─ Is it just UI state (modals, dropdowns)?
   │
   ├─ YES → Use useState
   └─ NO → Re-evaluate the need for this state
```

---

## 🎯 State Management Rules

### DO's ✅

1. **Use Local State by Default**
   - Start with useState
   - Lift up only when needed
   - Keep it simple

2. **Use React Query for ALL Server Data**
   - Don't store API data in global state
   - Let React Query handle caching
   - Use mutations for updates

3. **Use Zustand for True Global State**
   - Cart, auth, theme, wishlist
   - Data that multiple components need
   - Data that should persist

4. **Keep Computed Values in Stores**
   - Don't duplicate calculations
   - Use getters for derived data
   - Example: cart.itemCount, cart.total

5. **Persist Important Global State**
   - Use Zustand persist middleware
   - Cart, auth token, theme
   - Improves UX

### DON'Ts ❌

1. **Don't Store Server Data in Global State**
   - ❌ products in Zustand
   - ✅ products in React Query
   
2. **Don't Lift State Too Early**
   - ❌ Put everything in global state
   - ✅ Start local, lift when needed

3. **Don't Duplicate State**
   - ❌ Store same data in multiple places
   - ✅ Single source of truth

4. **Don't Use Global State for UI-Only State**
   - ❌ Modal open/closed in global store
   - ✅ Local state in component (unless truly global)

5. **Don't Fetch and Store in Global State**
   - ❌ Fetch → Store in Zustand → Use everywhere
   - ✅ Use React Query → Cache automatically

---

## 📦 Package Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@tanstack/react-query": "^5.0.0",
    "@tanstack/react-query-devtools": "^5.0.0",
    "zustand": "^4.4.0"
  }
}
```

---

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install @tanstack/react-query zustand
npm install @tanstack/react-query-devtools --save-dev
```

### 2. Setup React Query
```javascript
// App.jsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

### 3. Create Zustand Stores
```javascript
// stores/index.js
export { useCartStore } from './cartStore';
export { useAuthStore } from './authStore';
export { useThemeStore } from './themeStore';
export { useWishlistStore } from './wishlistStore';
```

### 4. Create Query Hooks
```javascript
// hooks/index.js
export * from './useProducts';
export * from './useOrders';
export * from './useUser';
```

---

## 🎓 Summary

| State Type | Tool | Use Cases | Persisted | Shared |
|------------|------|-----------|-----------|--------|
| **Local** | useState | Form inputs, UI toggles, temporary data | No | No |
| **Global** | Zustand | Cart, auth, theme, wishlist | Yes | Yes |
| **Server** | React Query | Products, orders, user data, reviews | No | Yes |

### Key Principles:
1. **Server data ≠ Global state** - Use React Query, not Zustand
2. **Start local, lift when needed** - Don't over-engineer
3. **One source of truth** - No duplicated state
4. **Persist what matters** - Cart, auth, preferences
5. **Let tools do their job** - React Query caches, Zustand shares

This architecture provides:
- ✅ Clear separation of concerns
- ✅ Optimal performance
- ✅ Great developer experience
- ✅ Scalable as app grows
- ✅ Easy to test and debug
