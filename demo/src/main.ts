import { createRotata } from 'rotata';

function supportsRotata(): boolean {
    return (
        typeof createRotata === 'function' &&
        typeof document.querySelector === 'function' &&
        typeof JSON !== 'undefined' &&
        typeof document.addEventListener === 'function' &&
        'classList' in document.documentElement &&
        typeof WeakMap === 'function'
    );
}

const FRAME_COUNT = 72;

function padFrame(n: number): string {
    return n < 10 ? `0${n}` : String(n);
}

function buildImagePaths(): string[] {
    const paths: string[] = [];
    for (let i = 1; i <= FRAME_COUNT; i++) {
        paths.push(`/images/Karie_360_${padFrame(i)}.jpg`);
    }
    return paths;
}

const root = document.getElementById('rotata');
const unsupported = document.getElementById('rotata-unsupported');

if (!root || !unsupported) {
    throw new Error('Demo markup missing #rotata or #rotata-unsupported');
}

if (!supportsRotata()) {
    root.hidden = true;
    unsupported.hidden = false;
} else {
    const progress = root.querySelector<HTMLElement>('.rotata__progress');
    const beforeInit = root.querySelector<HTMLElement>('.rotata__enable');
    const loadingLabel = root.querySelector<HTMLElement>('.rotata__loading-label');
    const poster = root.querySelector<HTMLElement>('.rotata__poster');
    const canvas = root.querySelector<HTMLElement>('.rotata__canvas');

    createRotata(root, {
        imagePaths: buildImagePaths(),
        images: FRAME_COUNT,
        sensitivity: 8,
        requireClickToLoad: true,
        prefetchCount: 12,
        onLoadProgress(percent) {
            if (beforeInit) {
                beforeInit.style.display = 'none';
            }
            if (loadingLabel) {
                loadingLabel.hidden = false;
            }
            if (progress) {
                progress.style.opacity = '1';
                progress.style.display = 'block';
                progress.setAttribute('aria-valuenow', String(percent));
            }
        },
        onReady() {
            if (loadingLabel) {
                loadingLabel.hidden = true;
            }
            if (progress) {
                progress.style.opacity = '0';
                progress.style.display = 'none';
            }
            if (poster) {
                poster.style.visibility = 'hidden';
            }
            if (canvas) {
                canvas.setAttribute('aria-hidden', 'false');
            }
        },
        onFirstDrag(el) {
            const hint = el.querySelector<HTMLElement>('.rotata__hint');
            const enable = el.querySelector<HTMLElement>('.rotata__enable');
            if (hint) {
                hint.style.opacity = '1';
            }
            if (enable) {
                enable.style.display = 'none';
            }
        }
    });
}