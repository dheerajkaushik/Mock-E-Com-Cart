import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx'; 
import './globals.css'; // This imports the Tailwind directives

// Get the root element from public/index.html
const container = document.getElementById('root');
const root = createRoot(container);

// Render the main App component
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);