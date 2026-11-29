import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, MemoryRouter } from 'react-router-dom';
import App from './App';
import { startCloudSync } from './lib/cloud';
import './styles.css';

// No claude.ai (Artifact) a navegação fica dentro da página; no GitHub Pages usamos o hash da URL.
const Router = import.meta.env.VITE_TARGET === 'artifact' ? MemoryRouter : HashRouter;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>,
);

startCloudSync();
