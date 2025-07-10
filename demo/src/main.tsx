import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DemoPage } from './DemoPage.js';
import '../css/reset.css';
import '../css/demo.css';
import '../css/product.css';
import '../css/focus.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
    throw new Error('#root missing');
}

createRoot(rootEl).render(
    <StrictMode>
        <DemoPage />
    </StrictMode>
);