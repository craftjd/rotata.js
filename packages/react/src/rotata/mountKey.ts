import type { RotataOptions } from 'rotata';

const CALLBACK_KEYS = new Set(['beforeInit', 'afterInit', 'onFirstDrag', 'onLoadProgress', 'onReady']);

/** Stable key for remounting createRotata when serializable options change (not callbacks). */
export function rotataMountKey(imagePaths: string[], options: Omit<RotataOptions, 'imagePaths'>): string {
    const payload: Record<string, unknown> = { imagePaths };
    for (const [key, value] of Object.entries(options)) {
        if (CALLBACK_KEYS.has(key)) {
            continue;
        }
        payload[key] = value;
    }
    return JSON.stringify(payload);
}
