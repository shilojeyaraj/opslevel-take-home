// ========================================================================
// TODO LIST APPLICATION - TECHNICAL INTERVIEW COMPONENT
// ========================================================================
// NOTE: This is a single-component architecture for simplicity and
// easy explanation during interviews. In a larger application, we would
// split this into separate components (TodoForm, TodoList, TodoItem, etc.)
//
// ARCHITECTURE DECISION: Single component chosen because:
// 1. Easier to follow the data flow in one file
// 2. Simpler state management without prop drilling
// 3. Appropriate for this scope (under 300 lines of logic)
// 4. Can be refactored into multiple components as a follow-up discussion
// ========================================================================

import React, { useState } from 'react';
import './TodoApp.css';

// ========== UTILITY FUNCTIONS ==========

// NOTE: This function calculates which priority numbers are missing
// between the lowest and highest priorities currently in use.
// EXPLANATION: We need this so users can see available priority slots
// for new tasks, helping them organize without gaps.
// EDGE CASE: Returns empty array if list is empty or has single item
// (no range exists to have gaps in)
const calculateMissingPriorities = (todos) => {
  // EDGE CASE: No todos means no priorities exist, so nothing is "missing"
  if (todos.length === 0) {
    return [];
  }

  // EDGE CASE: Single item has no range to compare against
  // A range requires at least 2 points (min and max)
  if (todos.length === 1) {
    return [];
  }

  // EXPLANATION: Extract all priorities from todos array
  // Using .map() to transform array of objects into array of numbers
  const priorities = todos.map((todo) => todo.priority);

  // EXPLANATION: Find the boundaries of our priority range
  // Math.min/max with spread operator handles any array size
  const minPriority = Math.min(...priorities);
  const maxPriority = Math.max(...priorities);

  // EDGE CASE: If min equals max, all items have same priority (no gaps)
  if (minPriority === maxPriority) {
    return [];
  }

  // EXPLANATION: Create a Set for O(1) lookup performance
  // Converting array to Set allows instant .has() checks instead of .includes()
  // which would be O(n) for each lookup
  const existingPriorities = new Set(priorities);

  // EXPLANATION: Build array of missing priorities
  // Iterate through the full range and collect numbers not in our Set
  const missing = [];
  for (let i = minPriority + 1; i < maxPriority; i++) {
    if (!existingPriorities.has(i)) {
      missing.push(i);
    }
  }

  return missing;
};

// NOTE: Generates a unique ID for new todo items
// EXPLANATION: Using timestamp + random string ensures uniqueness even
// if multiple items are added in the same millisecond
// TRADE-OFF: In production, we'd use UUID library, but this avoids dependencies
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

// ========== MAIN COMPONENT ==========

// NOTE: TodoApp is the main (and only) component for this application
// REACT PATTERN: Functional component with hooks (modern React pattern)
// This is preferred over class components for simpler syntax and better
// optimization potential with React's concurrent features
const TodoApp = () => {
  // ========== STATE MANAGEMENT ==========

  // STATE MANAGEMENT: todos - Array of todo objects
  // Structure: { id: string, text: string, priority: number }
  // EXPLANATION: We store the full todo object because:
  // 1. id - needed for React keys and deletion operations
  // 2. text - the actual todo content
  // 3. priority - determines sort order (lower = more important)
  // REACT PATTERN: useState returns [currentValue, setterFunction]
  const [todos, setTodos] = useState([]);

  // STATE MANAGEMENT: Form input states (controlled components pattern)
  // EXPLANATION: Keeping form state in React gives us:
  // 1. Single source of truth for input values
  // 2. Ability to validate/transform input before submission
  // 3. Easy form reset after submission
  // REACT PATTERN: Controlled components - React controls the input value
  const [inputText, setInputText] = useState('');
  const [inputPriority, setInputPriority] = useState('');

  // STATE MANAGEMENT: Error message for form validation feedback
  // EXPLANATION: String state is sufficient - empty string means no error
  // This is simpler than boolean + message separate states
  const [error, setError] = useState('');

  // STATE MANAGEMENT: Priority conflict dialog state
  // EXPLANATION: When user tries to add a todo with an existing priority,
  // we show a confirmation dialog asking if they want to "bump" existing items
  // showConflictDialog: boolean - controls dialog visibility
  // pendingTodo: object | null - stores the todo waiting for confirmation
  // REACT PATTERN: Using two related states instead of one complex object
  // keeps the logic simpler and more explicit
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [pendingTodo, setPendingTodo] = useState(null);

  // ========== HELPER FUNCTIONS ==========

  // NOTE: Checks if a priority number is already in use
  // EXPLANATION: Used to detect conflicts before adding a new todo
  // Returns true if any existing todo has the given priority
  const isPriorityTaken = (priority) => {
    return todos.some((todo) => todo.priority === priority);
  };

  // NOTE: Counts how many existing todos have the conflicting priority
  // EXPLANATION: Used in the dialog to show user how many items will be affected
  const getConflictingTodosCount = (priority) => {
    return todos.filter((todo) => todo.priority === priority).length;
  };

  // ========== EVENT HANDLERS ==========

  // NOTE: Handles the form submission to add a new todo
  // WHEN: Called when user submits the form (clicks Add or presses Enter)
  // HOW: Validates inputs, creates new todo object, updates state
  const handleAddTodo = (event) => {
    // EXPLANATION: Prevent default form submission which would refresh page
    // This is standard for React forms handling
    event.preventDefault();

    // EXPLANATION: Clear any previous error before new validation
    setError('');

    // ========== INPUT VALIDATION ==========

    // EDGE CASE: Empty text validation
    // Using trim() to catch whitespace-only inputs
    const trimmedText = inputText.trim();
    if (!trimmedText) {
      setError('Please enter a task description');
      return; // Early return prevents todo creation
    }

    // EDGE CASE: Priority must be a valid number
    // parseInt with radix 10 ensures consistent base-10 parsing
    const priorityNumber = parseInt(inputPriority, 10);

    // EXPLANATION: isNaN check catches non-numeric inputs
    // "abc" or "" would parse to NaN
    if (isNaN(priorityNumber)) {
      setError('Please enter a valid priority number');
      return;
    }

    // EDGE CASE: Priority must be positive (per requirements)
    // Zero is excluded because "lower = higher priority" implies 1 is highest
    if (priorityNumber <= 0) {
      setError('Priority must be a positive number (1 or greater)');
      return;
    }

    // ========== TODO CREATION ==========

    // NOTE: Create the new todo object
    // EXPLANATION: Object structure matches our state interface
    const newTodo = {
      id: generateId(),
      text: trimmedText,
      priority: priorityNumber,
    };

    // ========== PRIORITY CONFLICT CHECK ==========
    // NOTE: Check if the priority is already taken
    // EXPLANATION: If another todo has this priority, we show a confirmation
    // dialog asking if user wants to "bump down" existing items
    if (isPriorityTaken(priorityNumber)) {
      // Store the pending todo and show the conflict dialog
      setPendingTodo(newTodo);
      setShowConflictDialog(true);
      return; // Don't add yet - wait for user decision
    }

    // NOTE: No conflict - add the todo directly
    // REACT PATTERN: Functional state update
    // EXPLANATION: Using callback form (prev => [...prev, newTodo]) instead of
    // direct update ([...todos, newTodo]) ensures we always work with the
    // most current state. This matters if multiple rapid updates occur.
    setTodos((prevTodos) => [...prevTodos, newTodo]);

    // NOTE: Reset form inputs after successful addition
    // This provides clear feedback that the action completed
    setInputText('');
    setInputPriority('');
  };

  // NOTE: Handles user confirming they want to override the priority
  // WHEN: Called when user clicks "Override & Bump" in the conflict dialog
  // HOW: Increments priorities of all items >= the new priority, then adds new todo
  const handleConfirmOverride = () => {
    if (!pendingTodo) return;

    const newPriority = pendingTodo.priority;

    // EXPLANATION: Bump down all existing todos with priority >= new priority
    // This means incrementing their priority by 1 to make room for the new todo
    // ALGORITHM: O(n) where n is number of todos
    setTodos((prevTodos) => {
      // First, update priorities of conflicting items
      const updatedTodos = prevTodos.map((todo) => {
        if (todo.priority >= newPriority) {
          // NOTE: Increment priority to "bump down" in the list
          // EXPLANATION: If new todo is priority 1, existing P1 becomes P2,
          // existing P2 becomes P3, etc.
          return { ...todo, priority: todo.priority + 1 };
        }
        return todo;
      });

      // Then add the new todo
      return [...updatedTodos, pendingTodo];
    });

    // NOTE: Clean up dialog state and form
    setShowConflictDialog(false);
    setPendingTodo(null);
    setInputText('');
    setInputPriority('');
  };

  // NOTE: Handles user canceling the override action
  // WHEN: Called when user clicks "Cancel" in the conflict dialog
  // HOW: Simply closes the dialog without adding the todo
  const handleCancelOverride = () => {
    setShowConflictDialog(false);
    setPendingTodo(null);
    // NOTE: Don't clear form inputs - let user modify their entry
    // EXPLANATION: User might want to just change the priority number
  };

  // NOTE: Handles deletion of a todo item
  // WHEN: Called when user clicks the delete button on any todo
  // HOW: Filters out the todo with matching id
  const handleDeleteTodo = (idToDelete) => {
    // REACT PATTERN: Functional state update with filter
    // EXPLANATION: filter() creates a new array excluding the deleted item
    // This maintains immutability - we never modify the existing array
    // Immutability is crucial for React's change detection to work correctly
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== idToDelete));
  };

  // NOTE: Handles changes to the text input field
  // WHEN: Called on every keystroke in the text input
  // REACT PATTERN: Controlled component onChange handler
  const handleTextChange = (event) => {
    setInputText(event.target.value);
    // EXPLANATION: Clear error when user starts typing
    // This provides immediate feedback that their correction is registered
    if (error) setError('');
  };

  // NOTE: Handles changes to the priority input field
  // WHEN: Called on every keystroke in the priority input
  // REACT PATTERN: Controlled component onChange handler
  const handlePriorityChange = (event) => {
    setInputPriority(event.target.value);
    if (error) setError('');
  };

  // ========== DERIVED STATE (COMPUTED VALUES) ==========

  // NOTE: Sort todos by priority for display
  // EXPLANATION: We compute this on each render rather than storing sorted
  // array in state. This follows the principle: "Don't store what you can compute"
  // REACT PATTERN: Derived state - calculated from existing state
  // TRADE-OFF: Sorting on every render is O(n log n), but for small lists
  // this is negligible. For large lists, we'd use useMemo for optimization.
  const sortedTodos = [...todos].sort((a, b) => a.priority - b.priority);

  // NOTE: Calculate missing priorities using our utility function
  // EXPLANATION: This also recomputes on each render
  // Only called when todos array changes (after add/delete)
  const missingPriorities = calculateMissingPriorities(todos);

  // ========== RENDER ==========

  return (
    <div className="todo-app">
      {/* ========== HEADER SECTION ========== */}
      <header className="todo-header">
        <h1>Priority Todo List</h1>
        <p className="subtitle">
          Manage your tasks by priority (lower number = higher priority)
        </p>
      </header>

      {/* ========== ADD TODO FORM ========== */}
      {/* 
        NOTE: Form element used for semantic HTML and accessibility
        EXPLANATION: Using <form> enables:
        1. Enter key submission (native browser behavior)
        2. Better screen reader support
        3. Form validation APIs if needed
      */}
      <form className="todo-form" onSubmit={handleAddTodo}>
        <div className="form-group">
          {/* 
            NOTE: Text input for todo description
            REACT PATTERN: Controlled input - value comes from state
            The value prop + onChange handler creates two-way binding
          */}
          <label htmlFor="todo-text" className="form-label">
            Task Description
          </label>
          <input
            id="todo-text"
            type="text"
            className="form-input"
            placeholder="What needs to be done?"
            value={inputText}
            onChange={handleTextChange}
            // NOTE: aria-describedby links input to error message for accessibility
            aria-describedby={error ? 'form-error' : undefined}
          />
        </div>

        <div className="form-group">
          {/* 
            NOTE: Number input for priority
            EXPLANATION: Using type="number" provides:
            1. Numeric keyboard on mobile
            2. Native browser validation hints
            3. Increment/decrement arrows
          */}
          <label htmlFor="todo-priority" className="form-label">
            Priority
          </label>
          <input
            id="todo-priority"
            type="number"
            className="form-input priority-input"
            placeholder="1"
            min="1"
            value={inputPriority}
            onChange={handlePriorityChange}
            aria-describedby={error ? 'form-error' : undefined}
          />
        </div>

        <button type="submit" className="btn btn-primary">
          Add Task
        </button>
      </form>

      {/* 
        NOTE: Error message display
        EXPLANATION: Only render error div when error exists
        REACT PATTERN: Conditional rendering with && operator
        If error is falsy (empty string), nothing renders
      */}
      {error && (
        <div id="form-error" className="error-message" role="alert">
          {error}
        </div>
      )}

      {/* ========== PRIORITY CONFLICT DIALOG ========== */}
      {/* 
        NOTE: Modal dialog for handling priority conflicts
        EXPLANATION: When user tries to add a todo with an existing priority,
        this dialog asks for confirmation to "bump" existing items down
        REACT PATTERN: Conditional rendering for modal visibility
        ACCESSIBILITY: Using role="dialog" and aria-modal for screen readers
      */}
      {showConflictDialog && pendingTodo && (
        <div className="dialog-overlay" role="presentation">
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            aria-describedby="dialog-description"
          >
            <h3 id="dialog-title" className="dialog-title">
              Priority Conflict
            </h3>
            <p id="dialog-description" className="dialog-message">
              Priority <strong>{pendingTodo.priority}</strong> is already taken by{' '}
              <strong>
                {getConflictingTodosCount(pendingTodo.priority)} task
                {getConflictingTodosCount(pendingTodo.priority) > 1 ? 's' : ''}
              </strong>
              .
            </p>
            <p className="dialog-explanation">
              Would you like to override? All tasks with priority{' '}
              <strong>{pendingTodo.priority}</strong> or lower will be bumped down
              (their priority numbers will increase by 1).
            </p>
            <div className="dialog-actions">
              {/* 
                NOTE: Cancel button comes first for keyboard accessibility
                EXPLANATION: Users pressing Tab will hit Cancel first,
                reducing accidental confirmations
              */}
              <button
                className="btn btn-secondary"
                onClick={handleCancelOverride}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleConfirmOverride}
              >
                Override & Bump
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== MISSING PRIORITIES SECTION ========== */}
      {/* 
        NOTE: Shows which priority numbers are unused in the current range
        EXPLANATION: This helps users identify "gaps" they might want to fill
        EDGE CASE: Only shows when there are actually missing priorities
      */}
      {missingPriorities.length > 0 && (
        <section className="missing-priorities">
          <h2>Available Priority Slots</h2>
          <p className="missing-info">
            The following priority numbers are unused between your current
            priorities:
          </p>
          <div className="missing-tags">
            {/* 
              REACT PATTERN: Rendering a list with .map()
              EXPLANATION: Each item needs a unique key prop for React's
              reconciliation algorithm. The priority number itself is unique
              in this context (it's a missing priority, so by definition
              it only appears once)
            */}
            {missingPriorities.map((priority) => (
              <span key={priority} className="priority-tag">
                {priority}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ========== TODO LIST SECTION ========== */}
      <section className="todo-list-section">
        <h2>
          Tasks
          {/* 
            NOTE: Show count for quick reference
            EXPLANATION: Parenthetical count gives users immediate context
          */}
          <span className="task-count">({todos.length})</span>
        </h2>

        {/* 
          EDGE CASE: Empty state when no todos exist
          EXPLANATION: Provides guidance rather than blank space
          REACT PATTERN: Conditional rendering based on array length
        */}
        {todos.length === 0 ? (
          <div className="empty-state">
            <p>No tasks yet. Add your first task above!</p>
          </div>
        ) : (
          /* 
            NOTE: Todo list as semantic unordered list
            EXPLANATION: Using <ul> for:
            1. Semantic HTML (it IS a list)
            2. Screen reader announces "list with X items"
            3. Proper document outline
          */
          <ul className="todo-list">
            {/* 
              REACT PATTERN: List rendering with .map()
              EXPLANATION: sortedTodos (not todos) ensures priority order
              Each todo gets rendered as a list item with delete functionality
            */}
            {sortedTodos.map((todo) => (
              /* 
                NOTE: key prop is required for list items
                EXPLANATION: React uses keys to:
                1. Identify which items changed/added/removed
                2. Maintain component state across re-renders
                3. Optimize DOM operations
                Using todo.id (unique) not index (can cause bugs with reordering)
              */
              <li key={todo.id} className="todo-item">
                <div className="todo-content">
                  {/* 
                    NOTE: Priority badge shows importance level
                    EXPLANATION: Visual indicator separate from text content
                  */}
                  <span className="priority-badge">P{todo.priority}</span>
                  <span className="todo-text">{todo.text}</span>
                </div>
                {/* 
                  NOTE: Delete button with inline arrow function
                  REACT PATTERN: Inline handler vs separate function
                  EXPLANATION: Using inline arrow function to pass todo.id:
                  onClick={() => handleDeleteTodo(todo.id)}
                  
                  TRADE-OFF: Creates new function on each render, but:
                  1. More readable than .bind() or data attributes
                  2. Performance impact negligible for small lists
                  3. Could optimize with useCallback if needed
                  
                  aria-label provides context for screen readers
                */}
                <button
                  className="btn btn-delete"
                  onClick={() => handleDeleteTodo(todo.id)}
                  aria-label={`Delete task: ${todo.text}`}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ========== FOOTER ========== */}
      <footer className="todo-footer">
        <p>
          Tip: Lower priority numbers appear first (Priority 1 is most urgent)
        </p>
      </footer>
    </div>
  );
};

// NOTE: Default export for cleaner imports
// EXPLANATION: Allows `import TodoApp from './TodoApp'` syntax
export default TodoApp;
