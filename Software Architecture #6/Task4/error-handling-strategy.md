# Global Error Handling Strategy

## 📋 Overview

A robust error handling system with three layers:
1. **UI Layer**: React Error Boundaries catch component crashes
2. **API Layer**: Centralized error handling for network requests
3. **User Layer**: Toast notifications for user-facing errors

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Application                             │
│  ┌─────────────────────────────────────────────────────┐    │
│  │            Error Boundary (UI Crashes)              │    │
│  │  ┌───────────────────────────────────────────────┐  │    │
│  │  │              Components                       │  │    │
│  │  │  ┌─────────────────────────────────────────┐  │  │    │
│  │  │  │          API Calls                      │  │  │    │
│  │  │  │    ↓                                    │  │  │    │
│  │  │  │  API Error Handler (Network Errors)    │  │  │    │
│  │  │  │    ↓                                    │  │  │    │
│  │  │  │  Toast Notifications (User Feedback)   │  │  │    │
│  │  │  └─────────────────────────────────────────┘  │  │    │
│  │  └───────────────────────────────────────────────┘  │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

---

## 1. React Error Boundary

### Purpose
Catch JavaScript errors anywhere in the component tree, log errors, and display fallback UI.

### Features
- Catches rendering errors
- Catches lifecycle method errors
- Does NOT catch:
  - Event handlers (use try-catch)
  - Asynchronous code (setTimeout, promises)
  - Server-side rendering errors
  - Errors in Error Boundary itself

### Implementation

```javascript
// components/ErrorBoundary.jsx
import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so next render shows fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error to error reporting service
    console.error('Error Boundary caught:', error, errorInfo);
    
    // You can log to an error reporting service here
    // logErrorToService(error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '40px',
          textAlign: 'center',
          backgroundColor: '#fee',
          borderRadius: '8px',
          margin: '20px'
        }}>
          <h1 style={{ color: '#c00' }}>😔 Something went wrong</h1>
          <p>We're sorry for the inconvenience. Please try refreshing the page.</p>
          
          {process.env.NODE_ENV === 'development' && (
            <details style={{ marginTop: '20px', textAlign: 'left' }}>
              <summary>Error details (development only)</summary>
              <pre style={{ 
                backgroundColor: '#f5f5f5', 
                padding: '10px',
                overflow: 'auto',
                fontSize: '12px'
              }}>
                {this.state.error && this.state.error.toString()}
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
          
          <button
            onClick={this.handleReset}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Try Again
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            style={{
              marginTop: '20px',
              marginLeft: '10px',
              padding: '10px 20px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Go to Home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

### Usage

```javascript
// App.jsx
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <YourApp />
    </ErrorBoundary>
  );
}

// You can nest Error Boundaries for granular error handling
function FeaturePage() {
  return (
    <div>
      <ErrorBoundary>
        <CriticalFeature />
      </ErrorBoundary>
      
      <ErrorBoundary>
        <AnotherFeature />
      </ErrorBoundary>
    </div>
  );
}
```

---

## 2. Centralized API Error Handler

### Purpose
Consistent error handling for all API requests with automatic retry, logging, and user notification.

### Features
- Unified error format
- Automatic retry logic
- Request/response interceptors
- Error classification
- User-friendly error messages
- Logging integration

### Implementation

```javascript
// utils/apiErrorHandler.js

// Error classification
export const ErrorType = {
  NETWORK: 'NETWORK_ERROR',
  AUTHENTICATION: 'AUTH_ERROR',
  AUTHORIZATION: 'FORBIDDEN_ERROR',
  VALIDATION: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND_ERROR',
  SERVER: 'SERVER_ERROR',
  TIMEOUT: 'TIMEOUT_ERROR',
  UNKNOWN: 'UNKNOWN_ERROR'
};

// Standardized error format
export class ApiError extends Error {
  constructor(message, type, statusCode, originalError, details) {
    super(message);
    this.name = 'ApiError';
    this.type = type;
    this.statusCode = statusCode;
    this.originalError = originalError;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

// Map HTTP status codes to error types
function getErrorType(statusCode) {
  if (statusCode >= 500) return ErrorType.SERVER;
  if (statusCode === 401) return ErrorType.AUTHENTICATION;
  if (statusCode === 403) return ErrorType.AUTHORIZATION;
  if (statusCode === 404) return ErrorType.NOT_FOUND;
  if (statusCode === 422 || statusCode === 400) return ErrorType.VALIDATION;
  return ErrorType.UNKNOWN;
}

// Get user-friendly error message
function getUserMessage(error, statusCode) {
  const messages = {
    [ErrorType.NETWORK]: 'Unable to connect. Please check your internet connection.',
    [ErrorType.AUTHENTICATION]: 'Your session has expired. Please log in again.',
    [ErrorType.AUTHORIZATION]: 'You don\'t have permission to perform this action.',
    [ErrorType.NOT_FOUND]: 'The requested resource was not found.',
    [ErrorType.VALIDATION]: 'Please check your input and try again.',
    [ErrorType.SERVER]: 'Something went wrong on our end. Please try again later.',
    [ErrorType.TIMEOUT]: 'The request took too long. Please try again.',
    [ErrorType.UNKNOWN]: 'An unexpected error occurred. Please try again.'
  };

  const errorType = getErrorType(statusCode);
  return messages[errorType] || messages[ErrorType.UNKNOWN];
}

// Main error handler
export async function handleApiError(error, context = {}) {
  let apiError;

  // Network error (no response from server)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      apiError = new ApiError(
        getUserMessage(null, null),
        ErrorType.TIMEOUT,
        null,
        error,
        { context }
      );
    } else {
      apiError = new ApiError(
        getUserMessage(null, null),
        ErrorType.NETWORK,
        null,
        error,
        { context }
      );
    }
  } 
  // Server responded with error
  else {
    const { status, data } = error.response;
    const errorType = getErrorType(status);
    
    apiError = new ApiError(
      data?.message || getUserMessage(null, status),
      errorType,
      status,
      error,
      {
        ...context,
        serverMessage: data?.message,
        validationErrors: data?.errors,
        requestId: data?.requestId
      }
    );
  }

  // Log error (in production, send to error tracking service)
  logError(apiError);

  return apiError;
}

// Error logging
function logError(apiError) {
  const logData = {
    message: apiError.message,
    type: apiError.type,
    statusCode: apiError.statusCode,
    timestamp: apiError.timestamp,
    details: apiError.details
  };

  if (process.env.NODE_ENV === 'development') {
    console.error('API Error:', logData);
    console.error('Stack:', apiError.originalError);
  } else {
    // In production, send to error tracking service
    // sendToErrorTracking(logData);
  }
}

// Retry logic
export async function retryRequest(requestFn, maxRetries = 3, delay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error) {
      const apiError = await handleApiError(error, { 
        attempt: i + 1, 
        maxRetries 
      });
      
      // Don't retry certain error types
      const noRetryTypes = [
        ErrorType.AUTHENTICATION,
        ErrorType.AUTHORIZATION,
        ErrorType.VALIDATION,
        ErrorType.NOT_FOUND
      ];
      
      if (noRetryTypes.includes(apiError.type) || i === maxRetries - 1) {
        throw apiError;
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
}

// Should show error to user?
export function shouldShowToUser(apiError) {
  // Don't show authentication errors as toast (redirect to login instead)
  if (apiError.type === ErrorType.AUTHENTICATION) {
    return false;
  }
  
  return true;
}
```

---

## 3. Toast Notification System

### Purpose
Display user-friendly error messages and success notifications in a consistent, non-intrusive way.

### Features
- Multiple notification types (error, success, warning, info)
- Auto-dismiss with configurable duration
- Stack multiple notifications
- Accessible (ARIA attributes)
- Customizable positioning

### Implementation

```javascript
// context/ToastContext.jsx
import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = Date.now() + Math.random();
    const toast = { id, message, type, duration };
    
    setToasts(prev => [...prev, toast]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const showError = useCallback((message, duration) => {
    return addToast(message, 'error', duration);
  }, [addToast]);

  const showSuccess = useCallback((message, duration) => {
    return addToast(message, 'success', duration);
  }, [addToast]);

  const showWarning = useCallback((message, duration) => {
    return addToast(message, 'warning', duration);
  }, [addToast]);

  const showInfo = useCallback((message, duration) => {
    return addToast(message, 'info', duration);
  }, [addToast]);

  return (
    <ToastContext.Provider value={{
      toasts,
      showError,
      showSuccess,
      showWarning,
      showInfo,
      removeToast
    }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

// Toast container component
function ToastContainer({ toasts, onRemove }) {
  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '400px'
      }}
      role="region"
      aria-label="Notifications"
    >
      {toasts.map(toast => (
        <Toast
          key={toast.id}
          toast={toast}
          onRemove={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
}

// Individual toast component
function Toast({ toast, onRemove }) {
  const styles = {
    error: {
      backgroundColor: '#dc3545',
      color: 'white',
      icon: '❌'
    },
    success: {
      backgroundColor: '#28a745',
      color: 'white',
      icon: '✅'
    },
    warning: {
      backgroundColor: '#ffc107',
      color: '#000',
      icon: '⚠️'
    },
    info: {
      backgroundColor: '#17a2b8',
      color: 'white',
      icon: 'ℹ️'
    }
  };

  const style = styles[toast.type] || styles.info;

  return (
    <div
      style={{
        backgroundColor: style.backgroundColor,
        color: style.color,
        padding: '16px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        animation: 'slideIn 0.3s ease-out',
        minWidth: '300px'
      }}
      role="alert"
      aria-live="assertive"
    >
      <span style={{ fontSize: '20px' }}>{style.icon}</span>
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        onClick={onRemove}
        style={{
          background: 'transparent',
          border: 'none',
          color: style.color,
          fontSize: '20px',
          cursor: 'pointer',
          padding: '0',
          lineHeight: '1'
        }}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
```

---

## 4. Integration: Putting It All Together

### API Client with Error Handling

```javascript
// services/apiClient.js
import { handleApiError, retryRequest, shouldShowToUser } from '../utils/apiErrorHandler';

class ApiClient {
  constructor(baseURL, toastContext) {
    this.baseURL = baseURL;
    this.toast = toastContext;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = new Error('HTTP Error');
        error.response = {
          status: response.status,
          data: await response.json().catch(() => ({}))
        };
        throw error;
      }

      return await response.json();
    } catch (error) {
      const apiError = await handleApiError(error, {
        endpoint,
        method: options.method || 'GET'
      });

      // Show toast notification if appropriate
      if (this.toast && shouldShowToUser(apiError)) {
        this.toast.showError(apiError.message);
      }

      throw apiError;
    }
  }

  get(endpoint, options) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, data, options) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  put(endpoint, data, options) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  delete(endpoint, options) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }
}

export default ApiClient;
```

### Custom Hook for API Calls

```javascript
// hooks/useApi.js
import { useState, useCallback } from 'react';
import { useToast } from '../context/ToastContext';
import ApiClient from '../services/apiClient';

export function useApi(baseURL = '/api') {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const apiClient = new ApiClient(baseURL, toast);

  const execute = useCallback(async (requestFn) => {
    setLoading(true);
    setError(null);

    try {
      const result = await requestFn(apiClient);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  return { execute, loading, error };
}
```

---

## 5. Usage in Components

### Example 1: Simple Component

```javascript
function UserProfile() {
  const { execute, loading, error } = useApi();
  const [user, setUser] = useState(null);

  const loadUser = async () => {
    try {
      const data = await execute(api => api.get('/users/me'));
      setUser(data);
    } catch (err) {
      // Error already handled and displayed as toast
      // Optional: component-specific error handling
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading profile</div>;
  if (!user) return null;

  return <div>Welcome, {user.name}!</div>;
}
```

### Example 2: Form Submission

```javascript
function CreatePostForm() {
  const { execute, loading } = useApi();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await execute(api => 
        api.post('/posts', { title, content })
      );
      
      toast.showSuccess('Post created successfully!');
      setTitle('');
      setContent('');
    } catch (err) {
      // Error already shown as toast
      // Form stays populated for retry
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Title"
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Content"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Creating...' : 'Create Post'}
      </button>
    </form>
  );
}
```

---

## 6. Setup in App Root

```javascript
// App.jsx
import React from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import MainApp from './MainApp';

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <MainApp />
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
```

---

## 7. Error Handling Flow

```
User Action
    ↓
Component calls API
    ↓
useApi hook executes request
    ↓
ApiClient makes fetch call
    ↓
┌─────────────┐
│  Success?   │
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
  Yes     No
   │       │
   │       ↓
   │   handleApiError()
   │       ↓
   │   Create ApiError object
   │       ↓
   │   Log error
   │       ↓
   │   shouldShowToUser?
   │       ↓
   │      Yes → Show toast
   │       │
   │       ↓
   │   Throw ApiError
   │       │
   ↓       ↓
Component receives result/error
   ↓
Update UI accordingly
```

---

## Best Practices

1. **Always use Error Boundaries** around feature modules
2. **Centralize API calls** through the ApiClient
3. **Let the system handle errors** automatically
4. **Add context** to errors for better debugging
5. **Log errors** in production to error tracking service
6. **Show user-friendly messages**, not technical details
7. **Allow retry** for transient errors
8. **Validate input** before API calls when possible
9. **Handle edge cases** specifically (offline, timeout)
10. **Test error scenarios** thoroughly

---

## Benefits

✅ **Consistent UX**: All errors displayed the same way
✅ **Less Code**: No repeated error handling in every component
✅ **Better Debugging**: Centralized logging and error tracking
✅ **User-Friendly**: Clear, actionable error messages
✅ **Resilient**: Automatic retry for transient failures
✅ **Maintainable**: Easy to update error handling globally
✅ **Type-Safe**: Standardized error format
✅ **Accessible**: ARIA labels and proper semantics
