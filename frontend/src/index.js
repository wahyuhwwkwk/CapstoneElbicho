import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css'; // jika ada styling global

// pastikan 'root' sesuai dengan id di index.html
const container = document.getElementById('root');

if (container) { // pastikan container tidak null
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.error("Root container not found!");
}
