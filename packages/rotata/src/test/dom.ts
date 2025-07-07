import { vi } from 'vitest';

/** Minimal browser surface for `createRotata` integration tests (happy-dom / jsdom). */
export function installRotataDomMocks(): void {
    vi.stubGlobal(
        'devicePixelRatio',
        1
    );

    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
        return setTimeout(() => callback(performance.now()), 0) as unknown as number;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
        clearTimeout(id);
    });

    vi.stubGlobal('createImageBitmap', async () => ({ close: vi.fn() }));

    class MockImage {
        alt = '';
        draggable = false;
        loading = 'eager';
        complete = false;
        naturalWidth = 800;
        naturalHeight = 800;
        private _onLoad: (() => void) | null = null;

        addEventListener(event: string, handler: () => void) {
            if (event === 'load' || event === 'error') {
                this._onLoad = handler;
            }
        }

        set src(_value: string) {
            this.complete = true;
            queueMicrotask(() => this._onLoad?.());
        }

        decode() {
            return Promise.resolve();
        }
    }

    vi.stubGlobal('Image', MockImage);

    const ctx = {
        clearRect: vi.fn(),
        drawImage: vi.fn()
    };

    HTMLCanvasElement.prototype.getContext = vi.fn(() => ctx) as typeof HTMLCanvasElement.prototype.getContext;

    const rect = {
        width: 480,
        height: 480,
        top: 0,
        left: 0,
        right: 480,
        bottom: 480,
        x: 0,
        y: 0,
        toJSON: () => ({})
    };

    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(
        rect as DOMRect
    );
}

export function createRotataMarkupRoot(): HTMLDivElement {
    const root = document.createElement('div');
    root.className = 'rotata';
    root.innerHTML = `
        <div class="rotata__stage">
            <canvas class="rotata__canvas" aria-hidden="true"></canvas>
            <button type="button" class="rotata__toggler" aria-label="Load"></button>
            <div class="rotata__images" aria-hidden="true"></div>
            <div class="rotata__overlay">
                <div class="rotata__progress" role="progressbar">
                    <div class="rotata__progress-bar"></div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(root);
    return root;
}