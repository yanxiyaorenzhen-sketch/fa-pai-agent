import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Initialize performance monitoring
import { performanceMonitor } from './lib/performance-monitor.ts';
import { errorTracker } from './lib/error-tracker.ts';

// Start monitoring when app loads
if (typeof window !== 'undefined') {
  // Initialize performance monitor
  performanceMonitor.init();
  
  // Initialize error tracking
  errorTracker.init();
  
  // Report metrics before page unload
  window.addEventListener('beforeunload', () => {
    performanceMonitor.destroy();
    errorTracker.destroy();
  });
  
  console.log('[App] Performance monitoring initialized');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
