// ========== APPLICATION ENTRY POINT ==========
// NOTE: This is the root file that bootstraps our React application
// EXPLANATION: We use createRoot (React 18+) instead of ReactDOM.render
// for concurrent features and improved performance

import React from 'react';
import ReactDOM from 'react-dom/client';
import TodoApp from './TodoApp';

// NOTE: StrictMode helps identify potential problems in the application
// EXPLANATION: In development, it intentionally double-invokes certain functions
// to help detect side effects. This is disabled in production builds.
// REACT PATTERN: StrictMode is a development-only feature that doesn't
// affect the production build

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TodoApp />
  </React.StrictMode>
);
