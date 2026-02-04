# Priority Todo List Application

A well-documented React application built for technical interview demonstration. This project showcases clean code practices, comprehensive documentation, and modern React patterns.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- npm or yarn package manager

### Installation & Running

```bash
# Install dependencies
npm install

# Start development server (opens at http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📋 Features

- ✅ **Create Todos**: Add tasks with text description and priority (positive integer)
- ✅ **Delete Todos**: Remove individual tasks from the list
- ✅ **Priority Sorting**: Tasks displayed in priority order (lower number = higher priority)
- ✅ **Priority Conflict Handling**: When adding a task with an existing priority, a dialog asks if you want to "bump down" existing tasks
- ✅ **Missing Priorities**: Shows available priority slots in the current range
- ✅ **Input Validation**: Comprehensive form validation with clear error messages
- ✅ **Responsive Design**: Works on mobile, tablet, and desktop
- ✅ **Accessibility**: Proper ARIA attributes, semantic HTML, keyboard navigation

## 🏗️ Architecture Decisions

### 1. Single Component Architecture

**Decision**: Keep all logic in one `TodoApp.jsx` component.

**Why**:
- Easier to follow data flow during interview discussion
- No prop drilling complexity
- Appropriate for this scope (~250 lines of logic)
- Demonstrates ability to organize code within a component

**Trade-off**: In a larger application, I would split into:
- `TodoForm` - handles input and validation
- `TodoList` - renders the sorted list
- `TodoItem` - individual item with delete
- `MissingPriorities` - displays available slots

### 2. State Structure

```javascript
const [todos, setTodos] = useState([]);
// Structure: { id: string, text: string, priority: number }
```

**Why this structure**:
- `id`: Required for React keys and delete operations (not using index)
- `text`: The actual content to display
- `priority`: Integer for sorting (stored as-is, not category)

**Alternative considered**: Storing sorted array
- Rejected because: sorting is cheap to compute, and storing sorted state would require re-sorting on every add

### 3. Vite over Create React App

**Decision**: Use Vite as the build tool.

**Why**:
- Faster development server startup (native ES modules)
- Better Hot Module Replacement (HMR)
- Modern defaults, smaller bundle
- Simpler configuration

### 4. Plain CSS over CSS-in-JS

**Decision**: Use plain CSS with BEM-inspired naming.

**Why**:
- No additional dependencies
- Easier to explain CSS fundamentals in interview
- BEM naming prevents conflicts without tooling
- CSS custom properties (variables) for maintainability

**Trade-off**: CSS Modules would provide scoping automatically, but adds build complexity explanation.

### 5. ID Generation Strategy

```javascript
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};
```

**Why not just timestamp**:
- Multiple rapid additions could create collisions
- Random suffix ensures uniqueness

**Why not UUID library**:
- Keeps dependencies minimal
- This approach is sufficient for in-memory state

### 6. Missing Priorities Algorithm

**Complexity**: O(n) time, O(n) space

**Approach**:
1. Extract all priorities → O(n)
2. Find min/max → O(n)
3. Convert to Set → O(n)
4. Iterate range and check Set → O(range), but Set lookup is O(1)

**Why Set over Array.includes()**:
- Array `.includes()` is O(n) per lookup
- Set `.has()` is O(1) per lookup
- For checking many values, Set wins significantly

## 🔄 React Patterns Used

### Controlled Components
```javascript
<input value={inputText} onChange={handleTextChange} />
```
React controls the input value, enabling validation and transformation.

### Functional State Updates
```javascript
setTodos(prevTodos => [...prevTodos, newTodo]);
```
Uses callback form to ensure we always work with latest state.

### Derived State
```javascript
const sortedTodos = [...todos].sort((a, b) => a.priority - b.priority);
```
Computed on render, not stored separately. "Don't store what you can compute."

### Conditional Rendering
```javascript
{error && <div className="error-message">{error}</div>}
```
Short-circuit evaluation for cleaner conditional rendering.

### List Rendering with Keys
```javascript
{sortedTodos.map(todo => <li key={todo.id}>...</li>)}
```
Using unique `id` as key (not array index) for proper reconciliation.

## 🛡️ Edge Cases Handled

| Scenario | Behavior |
|----------|----------|
| Empty todo list | No missing priorities shown (no range exists) |
| Single item | No missing priorities (need 2+ for range) |
| All consecutive | Empty missing array (1,2,3 has no gaps) |
| Priority conflict | Dialog prompts to override & bump existing tasks down |
| Empty text input | Validation error message displayed |
| Non-numeric priority | Validation error message displayed |
| Zero/negative priority | Validation error (must be ≥ 1) |
| Whitespace-only text | Trimmed, treated as empty |

### Priority Conflict ("Bump Down") Algorithm

When a user adds a task with a priority that's already taken:

1. **Detection**: Check if `todos.some(t => t.priority === newPriority)`
2. **Dialog**: Show confirmation asking if user wants to override
3. **Bump Logic**: If confirmed, increment priority of all tasks where `priority >= newPriority`
4. **Insert**: Add the new task with the original priority

```javascript
// Example: Adding "New Task" with priority 2
// Before: [{priority: 1}, {priority: 2}, {priority: 3}]
// After:  [{priority: 1}, {priority: 2, text: "New Task"}, {priority: 3}, {priority: 4}]
```

## 📁 Project Structure

```
src/
├── main.jsx        # Application entry point (React 18 createRoot)
├── TodoApp.jsx     # Main component with all logic
└── TodoApp.css     # Styling with CSS custom properties

index.html          # HTML template
vite.config.js      # Vite configuration
package.json        # Dependencies and scripts
README.md           # This documentation
```

## 🎨 Styling Approach

- **Color Palette**: Professional blue (#3b82f6) and gray scheme
- **CSS Custom Properties**: Variables for colors, spacing, shadows
- **Responsive**: Mobile-first with breakpoints at 480px and 640px
- **Accessibility**: Focus states, reduced-motion support, semantic HTML

## 🔮 Potential Improvements

If this were a production application, I would consider:

1. **Persistence**: Add localStorage or backend API integration
2. **Edit functionality**: Allow editing existing todos
3. **Due dates**: Add optional due date with sorting options
4. **Categories/Tags**: Group todos by project or category
5. **Drag and drop**: Reorder priorities visually
6. **useMemo optimization**: For large lists, memoize sort/filter operations
7. **Testing**: Add unit tests for `calculateMissingPriorities` and component tests
8. **TypeScript**: Add type safety for better maintainability
9. **Error boundaries**: Handle component-level errors gracefully
10. **Animations**: Smooth transitions for add/delete operations

## 🧪 Testing Strategy (If Required)

For the `calculateMissingPriorities` function:

```javascript
// Test cases
calculateMissingPriorities([])                    // → []
calculateMissingPriorities([{priority: 1}])       // → []
calculateMissingPriorities([{p: 1}, {p: 2}])     // → []
calculateMissingPriorities([{p: 1}, {p: 3}])     // → [2]
calculateMissingPriorities([{p: 1}, {p: 5}])     // → [2, 3, 4]
calculateMissingPriorities([{p: 2}, {p: 2}])     // → [] (same priority)
```

## 📝 Interview Talking Points

1. **Why useState over useReducer?**
   - Simple state shape (array + primitives)
   - No complex state transitions
   - useReducer would be overkill here

2. **Why not use a todo library?**
   - Requirements asked for no external libraries
   - Demonstrates understanding of React fundamentals

3. **How would you scale this?**
   - Extract components for reusability
   - Add context for deep component trees
   - Implement virtualization for 1000+ items

4. **Performance considerations?**
   - Current: O(n log n) sort on every render
   - Optimization: useMemo for sorted list
   - With persistence: debounce API calls

---

*Built with React 18 + Vite for OpsLevel technical interview*
