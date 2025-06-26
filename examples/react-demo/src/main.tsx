import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import '../../../demo/css/reset.css';
import '../../../demo/css/demo.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
    throw new Error('#root missing');
}

createRoot(rootEl).render(
    <StrictMode>
        <App />
    </StrictMode>
);