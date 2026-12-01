import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DemoPage } from './DemoPage.js';
import { DemoShell } from './DemoShell.js';
import { isEmbedMode } from './embed.js';
import '../../packages/react/styles/rotata-chrome.css';
import '../css/reset.css';
import '../css/fonts-inter.css';
import '../css/placeholder-font.css';
import '../css/demo.css';
import '../css/launch.css';
import '../css/presence.css';
import '../css/chassis.css';
import '../css/future.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
    throw new Error('#root missing');
}

const Root = isEmbedMode() ? DemoPage : DemoShell;

createRoot(rootEl).render(
    <StrictMode>
        <Root />
    </StrictMode>
);
