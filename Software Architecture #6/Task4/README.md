# Error Handling Demo

## 🎯 What This Demo Shows

A complete error handling system with:
- ✅ **React Error Boundary** - Catches component crashes
- ✅ **Centralized API Error Handler** - Processes all API errors consistently
- ✅ **Toast Notifications** - User-friendly error messages
- ✅ **No Duplicated Logic** - Components stay clean

## 🚀 Quick Start

### Option 1: Open the HTML File (Easiest)
Just open `demo.html` in your browser - no build tools needed!

### Option 2: Run with React Project
Copy the files into your React project:
```
your-project/
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.jsx
│   │   └── ErrorHandlingDemo.jsx
│   ├── context/
│   │   └── ToastContext.jsx
│   ├── hooks/
│   │   └── useApi.js
│   ├── services/
│   │   └── apiClient.js
│   ├── utils/
│   │   └── apiErrorHandler.js
│   └── App.jsx
```

## 📁 File Structure

```
error-demo/
├── components/
│   ├── ErrorBoundary.jsx          # Catches React crashes
│   └── ErrorHandlingDemo.jsx      # Demo component
├── context/
│   └── ToastContext.jsx            # Toast notification system
├── hooks/
│   └── useApi.js                   # Hook for API calls
├── services/
│   └── apiClient.js                # Centralized API client
├── utils/
│   └── apiErrorHandler.js          # Error processing logic
├── App.jsx                         # Main app wrapper
└── demo.html                       # Standalone demo (no build needed)
```

## 🎨 Architecture

```
┌─────────────────────────────────────────────┐
│              Application                    │
│  ┌───────────────────────────────────────┐  │
│  │     Error Boundary (UI Crashes)       │  │
│  │  ┌─────────────────────────────────┐  │  │
│  │  │        Components               │  │  │
│  │  │  ┌───────────────────────────┐  │  │  │
│  │  │  │      API Calls            │  │  │  │
│  │  │  │         ↓                 │  │  │  │
│  │  │  │  Error Handler            │  │  │  │
│  │  │  │         ↓                 │  │  │  │
│  │  │  │  Toast Notification       │  │  │  │
│  │  │  └───────────────────────────┘  │  │  │
│  │  └─────────────────────────────────┘  │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘
```

## 🔍 How It Works

### 1. Error Boundary (Component Crashes)

**Catches:**
- Rendering errors
- Lifecycle method errors
- Constructor errors

**Does NOT catch:**
- Event handler errors (use try-catch)
- Async code (promises, setTimeout)
- Server-side rendering

```jsx
<ErrorBoundary>
  <YourApp />
</ErrorBoundary>
```

### 2. API Error Handler (Network Errors)

**Handles:**
- Network failures (offline, timeout)
- HTTP errors (404, 500, etc.)
- Validation errors (400, 422)
- Authentication errors (401, 403)

**Features:**
- Standardized error format
- User-friendly messages
- Automatic logging
- Error classification

```javascript
// Centralized handling - no try-catch needed in components!
const users = await execute(api => api.get('/users'));
```

### 3. Toast Notifications (User Feedback)

**Types:**
- Error (red)
- Success (green)
- Warning (yellow)
- Info (blue)

**Features:**
- Auto-dismiss
- Stack multiple toasts
- Accessible (ARIA)
- Customizable duration

```javascript
toast.showError('Something went wrong!');
toast.showSuccess('Saved successfully!');
```

## 🧪 Testing the Demo

The demo provides buttons to test different error scenarios:

### ✅ Success Call
- Makes a successful API request
- Shows success toast
- Returns data

### 🔍 404 Not Found
- Requests non-existent resource
- Shows "Resource not found" toast
- Error logged automatically

### 💥 500 Server Error
- Simulates server error
- Shows "Something went wrong" toast
- Error classified as SERVER_ERROR

### 🌐 Network Error
- Simulates connection failure
- Shows "Check your connection" toast
- Error classified as NETWORK_ERROR

### 💣 Crash Component
- Throws error in render
- Error Boundary catches it
- Shows fallback UI
- Can retry or go home

### 🔄 Reload Users
- Fetches fresh data
- Shows loading state
- Updates UI on success

## 💡 Key Benefits

### Before (Without Centralized Handling)

```javascript
// ❌ Duplicated in EVERY component
function MyComponent() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/data');
      
      if (!response.ok) {
        if (response.status === 404) {
          setError('Not found');
          showToast('Not found');
        } else if (response.status === 500) {
          setError('Server error');
          showToast('Server error');
        }
        // ... more error handling
        return;
      }
      
      const data = await response.json();
      setData(data);
    } catch (err) {
      if (err.code === 'ECONNREFUSED') {
        setError('Network error');
        showToast('Network error');
      }
      // ... more error handling
    } finally {
      setLoading(false);
    }
  };
}
```

### After (With Centralized Handling)

```javascript
// ✅ Clean, simple, consistent
function MyComponent() {
  const { execute, loading, error } = useApi();
  const [data, setData] = useState(null);

  const loadData = async () => {
    const result = await execute(api => api.get('/data'));
    setData(result);
  };
  
  // That's it! Error handling is automatic:
  // - Toast shown automatically
  // - Error logged automatically
  // - User-friendly messages
  // - Consistent across app
}
```

## 📊 Error Flow

```
User clicks button
    ↓
Component calls API
    ↓
useApi hook executes
    ↓
ApiClient makes request
    ↓
┌─────────────┐
│  Success?   │
└──────┬──────┘
       │
   ┌───┴───┐
  Yes     No
   │       │
   │       ↓
   │   handleApiError()
   │       ↓
   │   Classify error type
   │       ↓
   │   Get user message
   │       ↓
   │   Log error
   │       ↓
   │   Show toast (if appropriate)
   │       ↓
   │   Throw ApiError
   │       │
   ↓       ↓
Component handles result
```

## 🎓 Best Practices Demonstrated

1. **Single Source of Truth**
   - One place for API error handling
   - One place for error display
   - One place for error logging

2. **Separation of Concerns**
   - Components: UI only
   - Hooks: Business logic
   - Services: API communication
   - Utils: Error processing

3. **User Experience**
   - Clear, friendly error messages
   - Consistent error display
   - Non-intrusive notifications
   - Helpful error information

4. **Developer Experience**
   - No duplicated code
   - Easy to maintain
   - Easy to test
   - Clear error types

5. **Production Ready**
   - Structured error logging
   - Error classification
   - Retry logic ready
   - Integration with error tracking

## 🔧 Customization

### Change Toast Duration
```javascript
toast.showError('Error!', 10000); // 10 seconds
```

### Add Custom Error Types
```javascript
export const ErrorType = {
  ...existing,
  PAYMENT_FAILED: 'PAYMENT_FAILED'
};
```

### Customize Error Messages
```javascript
function getUserMessage(errorType) {
  const messages = {
    [ErrorType.SERVER]: 'Your custom message here'
  };
  return messages[errorType];
}
```

### Add Error Tracking
```javascript
function logError(apiError) {
  console.error('API Error:', apiError);
  
  // Send to your error tracking service
  Sentry.captureException(apiError);
  // or
  LogRocket.captureException(apiError);
}
```

### Add Retry Logic
```javascript
const { execute } = useApi();

const loadWithRetry = async () => {
  return retryRequest(
    () => execute(api => api.get('/data')),
    maxRetries = 3,
    delay = 1000
  );
};
```

## 📝 Integration Checklist

To integrate into your app:

- [ ] Copy error handling files
- [ ] Wrap app in ErrorBoundary
- [ ] Wrap app in ToastProvider
- [ ] Replace fetch calls with useApi hook
- [ ] Remove try-catch blocks from components
- [ ] Test error scenarios
- [ ] Configure error tracking service
- [ ] Customize error messages
- [ ] Add retry logic if needed

## 🐛 Troubleshooting

**Toast not showing?**
- Make sure component is wrapped in `<ToastProvider>`
- Check that `useToast()` is called inside provider

**Error Boundary not catching?**
- Event handlers need try-catch
- Async code needs try-catch
- Only catches errors during render

**API errors not handled?**
- Use `useApi` hook instead of direct fetch
- Make sure ApiClient is configured correctly

## 🚀 Next Steps

1. **Add Error Tracking**
   - Integrate Sentry, LogRocket, or similar
   - Track error frequency and patterns

2. **Add Retry Logic**
   - Automatic retry for transient errors
   - Exponential backoff

3. **Add Offline Handling**
   - Detect offline state
   - Queue requests
   - Sync when back online

4. **Add Error Recovery**
   - Automatic recovery actions
   - Suggest fixes to users
   - Fallback data sources

5. **Add Error Analytics**
   - Track error rates
   - Monitor error trends
   - Alert on spikes

## 📚 Learn More

- [React Error Boundaries](https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary)
- [Error Handling Best Practices](https://kentcdodds.com/blog/use-react-error-boundary-to-handle-errors-in-react)
- [API Error Design](https://www.rfc-editor.org/rfc/rfc7807)
