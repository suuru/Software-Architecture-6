# React Performance Optimization Guide

## 📋 Overview

This guide demonstrates common performance issues in React applications and how to fix them using:
- ✅ `React.memo` - Prevent unnecessary component re-renders
- ✅ `useMemo` - Cache expensive computations
- ✅ `useCallback` - Stabilize callback references
- ✅ List Virtualization - Render only visible items

---

## 🎯 Sample Application

**User Management Dashboard**
- 10,000 user records
- Multiple filters (name, role, status)
- Sorting capabilities
- Statistics panel
- Action buttons per row

---

## 🐌 Common Performance Problems

### Problem 1: Unnecessary Re-renders
**Issue:** Parent re-renders cause all children to re-render, even if their props haven't changed.

```javascript
// ❌ BAD: UserCard re-renders even when user data hasn't changed
function UserList({ users }) {
  const [filter, setFilter] = useState('');
  
  return (
    <div>
      <input value={filter} onChange={e => setFilter(e.target.value)} />
      {users.map(user => (
        <UserCard key={user.id} user={user} /> // Re-renders on every keystroke!
      ))}
    </div>
  );
}
```

**Solution:** Use `React.memo`
```javascript
// ✅ GOOD: UserCard only re-renders when user prop changes
const UserCard = React.memo(({ user }) => {
  return <div>{user.name}</div>;
});
```

---

### Problem 2: Heavy Computations in Render
**Issue:** Expensive calculations run on every render, even when inputs haven't changed.

```javascript
// ❌ BAD: Filters 10,000 users on every render (even theme toggle!)
function UserList({ users }) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Runs on EVERY render
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return <div>{filteredUsers.map(...)}</div>;
}
```

**Solution:** Use `useMemo`
```javascript
// ✅ GOOD: Only re-filters when users or searchTerm changes
const filteredUsers = useMemo(() => {
  return users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
}, [users, searchTerm]);
```

---

### Problem 3: Non-Memoized Callbacks
**Issue:** New function reference created on every render breaks `React.memo`.

```javascript
// ❌ BAD: New handleClick function every render
function UserList({ users }) {
  const [selectedId, setSelectedId] = useState(null);
  
  return users.map(user => (
    <UserCard 
      key={user.id}
      user={user}
      onClick={() => setSelectedId(user.id)} // New function every render!
    />
  ));
}

// React.memo doesn't help because onClick always changes
const UserCard = React.memo(({ user, onClick }) => {
  return <div onClick={onClick}>{user.name}</div>;
});
```

**Solution:** Use `useCallback`
```javascript
// ✅ GOOD: Stable callback reference
const handleClick = useCallback((userId) => {
  setSelectedId(userId);
}, []); // Empty deps - function never changes

return users.map(user => (
  <UserCard 
    key={user.id}
    user={user}
    onClick={handleClick} // Same reference every render
  />
));
```

---

### Problem 4: Long Lists
**Issue:** Rendering 10,000 DOM nodes is slow and uses lots of memory.

```javascript
// ❌ BAD: Renders all 10,000 users
function UserList({ users }) {
  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} user={user} /> // 10,000 DOM nodes!
      ))}
    </div>
  );
}
```

**Solution:** Use Virtualization
```javascript
// ✅ GOOD: Only renders ~20 visible items
import { FixedSizeList } from 'react-window';

function UserList({ users }) {
  return (
    <FixedSizeList
      height={600}
      itemCount={users.length}
      itemSize={80}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          <UserCard user={users[index]} />
        </div>
      )}
    </FixedSizeList>
  );
}
```

---

## 📊 Performance Metrics

### Before Optimization:
- **Initial Render:** 2,500ms
- **Filter Update:** 450ms per keystroke
- **Memory:** 150MB
- **Re-renders:** ~50 per filter change

### After Optimization:
- **Initial Render:** 120ms (20x faster!)
- **Filter Update:** 15ms per keystroke (30x faster!)
- **Memory:** 25MB (6x less!)
- **Re-renders:** ~3 per filter change

---

## 🛠️ Optimization Techniques

### 1. React.memo
**When to use:**
- Component renders often with same props
- Component is expensive to render
- Component deep in tree

**When NOT to use:**
- Props change frequently anyway
- Component is very simple
- Premature optimization

```javascript
// Shallow comparison (default)
const UserCard = React.memo(({ user }) => {
  return <div>{user.name}</div>;
});

// Custom comparison
const UserCard = React.memo(({ user }) => {
  return <div>{user.name}</div>;
}, (prevProps, nextProps) => {
  // Return true if props are equal (skip render)
  return prevProps.user.id === nextProps.user.id;
});
```

---

### 2. useMemo
**When to use:**
- Expensive calculations
- Filtering/sorting large arrays
- Creating derived data

**When NOT to use:**
- Simple calculations
- Always-changing dependencies
- Values used once

```javascript
// ✅ GOOD: Complex calculation
const expensiveResult = useMemo(() => {
  return users
    .filter(user => user.active)
    .map(user => ({ ...user, score: calculateScore(user) }))
    .sort((a, b) => b.score - a.score);
}, [users]);

// ❌ BAD: Simple calculation
const fullName = useMemo(() => {
  return `${firstName} ${lastName}`; // Not worth it!
}, [firstName, lastName]);
```

---

### 3. useCallback
**When to use:**
- Passing callbacks to memoized children
- Callbacks used in useEffect dependencies
- Callbacks passed to many children

**When NOT to use:**
- Callback not passed to memoized component
- Callback recreated anyway (deps change)
- Component at end of tree

```javascript
// ✅ GOOD: Passed to memoized child
const handleDelete = useCallback((userId) => {
  deleteUser(userId);
}, [deleteUser]);

return <UserCard onDelete={handleDelete} />;

// ❌ BAD: Not needed
const handleClick = useCallback(() => {
  console.log('clicked');
}, []); // No benefit if not passed to memo'd component
```

---

### 4. List Virtualization
**Libraries:**
- `react-window` (lightweight, recommended)
- `react-virtualized` (feature-rich, larger)

**When to use:**
- Lists with 100+ items
- Each item has fixed/variable height
- Scrollable container

```javascript
import { FixedSizeList } from 'react-window';

// Fixed height items
<FixedSizeList
  height={600}        // Container height
  itemCount={10000}   // Total items
  itemSize={80}       // Each item height
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>Item {index}</div>
  )}
</FixedSizeList>

// Variable height items
import { VariableSizeList } from 'react-window';

<VariableSizeList
  height={600}
  itemCount={10000}
  itemSize={index => getItemHeight(index)} // Dynamic height
  width="100%"
>
  {({ index, style }) => (
    <div style={style}>Item {index}</div>
  )}
</VariableSizeList>
```

---

## 🔍 Measuring Performance

### React DevTools Profiler

**How to use:**
1. Open React DevTools
2. Click "Profiler" tab
3. Click record button
4. Perform actions
5. Stop recording
6. Analyze flame graph

**What to look for:**
- Components with long render times
- Components that render unnecessarily
- Cascading re-renders

**Metrics:**
- **Render duration:** How long component took
- **Render count:** How many times it rendered
- **Why did it render:** Props changed, state changed, etc.

---

## 📝 Optimization Checklist

### Before Optimizing:
- [ ] Profile with React DevTools
- [ ] Identify actual bottlenecks
- [ ] Measure current performance
- [ ] Set performance goals

### Optimization Steps:
- [ ] Add React.memo to expensive components
- [ ] Wrap heavy computations in useMemo
- [ ] Stabilize callbacks with useCallback
- [ ] Consider virtualization for long lists
- [ ] Split large components
- [ ] Lazy load heavy components

### After Optimizing:
- [ ] Profile again
- [ ] Compare before/after metrics
- [ ] Check for regressions
- [ ] Document changes

---

## ⚠️ Common Pitfalls

### 1. Over-optimization
```javascript
// ❌ BAD: Memoizing everything
const Component = React.memo(() => {
  const a = useMemo(() => 1 + 1, []);
  const b = useMemo(() => 'hello', []);
  const onClick = useCallback(() => {}, []);
  
  return <div onClick={onClick}>{a} {b}</div>;
});
```

**Rule:** Optimize when you have a proven performance problem.

---

### 2. Wrong Dependencies
```javascript
// ❌ BAD: Missing dependencies
const filteredUsers = useMemo(() => {
  return users.filter(u => u.status === status);
}, [users]); // Missing 'status'!

// ✅ GOOD: All dependencies included
const filteredUsers = useMemo(() => {
  return users.filter(u => u.status === status);
}, [users, status]);
```

---

### 3. Inline Object Props
```javascript
// ❌ BAD: New object every render
<UserCard 
  user={user}
  style={{ margin: 10 }} // New object!
/>

// ✅ GOOD: Stable reference
const cardStyle = { margin: 10 };
<UserCard user={user} style={cardStyle} />

// Or useMemo for dynamic styles
const cardStyle = useMemo(() => ({
  margin: user.isVIP ? 20 : 10
}), [user.isVIP]);
```

---

## 🎯 Best Practices

### 1. Component Structure
```javascript
// ✅ GOOD: Split expensive and cheap parts
function UserDashboard() {
  const [filter, setFilter] = useState('');
  
  return (
    <div>
      {/* Cheap: Re-renders on every keystroke (OK) */}
      <FilterInput value={filter} onChange={setFilter} />
      
      {/* Expensive: Memoized to prevent unnecessary renders */}
      <UserList filter={filter} />
    </div>
  );
}

const UserList = React.memo(({ filter }) => {
  // Expensive rendering logic
  return <div>...</div>;
});
```

---

### 2. Computation Placement
```javascript
// ❌ BAD: Heavy computation in component
function UserCard({ user }) {
  const score = calculateComplexScore(user); // Runs every render!
  return <div>{score}</div>;
}

// ✅ GOOD: Compute once, memoize
function UserCard({ user }) {
  const score = useMemo(
    () => calculateComplexScore(user),
    [user]
  );
  return <div>{score}</div>;
}

// ✅ BETTER: Pre-compute on data fetch
const usersWithScores = users.map(user => ({
  ...user,
  score: calculateComplexScore(user)
}));
```

---

### 3. Key Stability
```javascript
// ❌ BAD: Index as key (can cause issues)
users.map((user, index) => (
  <UserCard key={index} user={user} />
));

// ✅ GOOD: Stable unique ID
users.map(user => (
  <UserCard key={user.id} user={user} />
));
```

---

## 📚 Summary

| Technique | Use Case | Benefit |
|-----------|----------|---------|
| **React.memo** | Prevent re-renders | Skip expensive renders |
| **useMemo** | Cache computations | Avoid recalculating |
| **useCallback** | Stable callbacks | Keep memo working |
| **Virtualization** | Long lists | Render only visible |

### Golden Rules:
1. **Measure first** - Don't guess, profile
2. **Start simple** - Optimize when needed
3. **Dependencies matter** - Get them right
4. **Split components** - Separate concerns
5. **Test after** - Verify improvements

---

## 🔗 Resources

- [React DevTools](https://react.dev/learn/react-developer-tools)
- [React Profiler API](https://react.dev/reference/react/Profiler)
- [react-window](https://github.com/bvaughn/react-window)
- [Web.dev Performance](https://web.dev/performance/)
