import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

console.log("Ethos: Mounting application...");

const container = document.getElementById('root');

if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log("Ethos: Render call dispatched.");
} else {
  console.error("Ethos: Root container not found.");
}