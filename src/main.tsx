import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { installGlobalErrorListeners } from './lib/telemetry.ts';
import './index.css';

installGlobalErrorListeners();

if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Ignore registration restriction in embedded or private browsing contexts
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
