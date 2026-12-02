import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { FortschrittProvider } from './lib/fortschritt';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FortschrittProvider>
      <App />
    </FortschrittProvider>
  </StrictMode>,
);
