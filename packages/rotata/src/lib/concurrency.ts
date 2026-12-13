export type ConcurrencyTask = (release: () => void) => void;
export type ConcurrencyPool = (task: ConcurrencyTask) => void;

/** Bounded async worker pool; each task receives `release` when finished. */
export function createConcurrencyPool(limit: number): ConcurrencyPool {
    const cap = Math.max(1, Math.floor(limit));
    let active = 0;
    const waiting: ConcurrencyTask[] = [];

    function finish(): void {
        active--;
        pump();
    }

    function pump(): void {
        while (active < cap && waiting.length) {
            active++;
            const task = waiting.shift()!;
            task(finish);
        }
    }

    return function run(task: ConcurrencyTask): void {
        waiting.push(task);
        pump();
    };
}

export interface LoadConcurrencyHints {
    deviceMemory?: number;
    hardwareConcurrency?: number;
}

/** Heuristic parallel image loads based on device capabilities. */
export function getLoadConcurrency(hints: LoadConcurrencyHints = {}): number {
    const memory = hints.deviceMemory ?? getNavigatorNumber('deviceMemory');
    const cores = hints.hardwareConcurrency ?? getNavigatorNumber('hardwareConcurrency');

    if (typeof memory === 'number' && memory <= 2) {
        return 2;
    }
    if (typeof cores === 'number' && cores <= 2) {
        return 3;
    }
    return 6;
}

/** Suggested ImageBitmap decode cap for narrow / low-memory devices. */
export function getDecodeMaxDimension(hints: LoadConcurrencyHints = {}): number | undefined {
    const memory = hints.deviceMemory ?? getNavigatorNumber('deviceMemory');
    if (typeof memory === 'number' && memory <= 4) {
        return 1024;
    }
    return undefined;
}

function getNavigatorNumber(key: 'deviceMemory' | 'hardwareConcurrency'): number | undefined {
    if (typeof navigator === 'undefined') {
        return undefined;
    }
    const value = (navigator as Navigator & { deviceMemory?: number })[key];
    return typeof value === 'number' ? value : undefined;
}
