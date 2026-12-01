import { DemoPage } from './DemoPage.js';

/** Future demo: single full-viewport experience (no device emulator shell). */
export function DemoShell() {
    return (
        <div className="demo-shell">
            <DemoPage />
        </div>
    );
}
