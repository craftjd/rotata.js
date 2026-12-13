export type RotataStatus = 'idle' | 'loading' | 'ready' | string;

export interface RotataOptions {
    imagePaths: string[];
    sensitivity?: number;
    cursorHoverName?: string;
    cursorActiveName?: string;
    images?: number;
    autoplay?: boolean;
    playSpeed?: number;
    friction?: number;
    maxSpinVelocity?: number;
    requireClickToLoad?: boolean;
    prefetchCount?: number;
    loadConcurrency?: number | null;
    /**
     * Max longest edge (px) when decoding to ImageBitmap.
     * Lowers GPU memory on phones; omit to decode at full resolution.
     */
    decodeMaxDimension?: number;
    clickDebounceMs?: number;
    beforeInit?: (root: HTMLElement) => void;
    afterInit?: (root: HTMLElement) => void;
    onFirstDrag?: (root: HTMLElement) => void;
    onLoadProgress?: (percent: number, loaded: number, total: number) => void;
    onReady?: (root: HTMLElement) => void;
}

export interface RotataInstance {
    destroy(): void;
    root: HTMLElement;
    /** Resync canvas backing store and redraw after container size changes. */
    relayout(): void;
}

export type ConcurrencyTask = (release: () => void) => void;
export type ConcurrencyPool = (task: ConcurrencyTask) => void;
