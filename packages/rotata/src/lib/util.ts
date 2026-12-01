export function extend<T extends Record<string, unknown>>(
    target: T,
    ...sources: Array<Partial<T> | null | undefined>
): T {
    const out = target;
    for (const source of sources) {
        if (!source) {
            continue;
        }
        for (const key of Object.keys(source) as Array<keyof T>) {
            if (Object.prototype.hasOwnProperty.call(source, key)) {
                out[key] = source[key] as T[keyof T];
            }
        }
    }
    return out;
}
