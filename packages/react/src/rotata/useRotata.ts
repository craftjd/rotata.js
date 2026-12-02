import { useEffect, useRef, useState } from 'react';
import { createRotata, type RotataInstance } from 'rotata';
import { rotataMountKey } from './mountKey.js';
import type { UseRotataOptions, UseRotataResult } from './types.js';

function useLatestRef<T>(value: T) {
    const ref = useRef(value);
    ref.current = value;
    return ref;
}

/**
 * Mounts `createRotata` on `rootRef`. Overlay UI is driven by core BEM classes on the root;
 * import `@rotata/react/chrome.css` (or your own CSS for `.rotata--*`).
 *
 * The effect remounts when `imagePaths` or other serializable {@link RotataOptions} change.
 * Callback props are always the latest ref — changing only a callback does not remount.
 *
 * Cleanup calls `instance.destroy()`; do not reuse the same DOM node without unmounting first.
 * Use `instanceRef.current` when you need the handle in the same tick as the mount effect.
 */
export function useRotata({
    imagePaths,
    onLoadProgress,
    onReady,
    onFirstDrag,
    beforeInit,
    afterInit,
    ...options
}: UseRotataOptions): UseRotataResult {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const instanceRef = useRef<RotataInstance | null>(null);
    const [instance, setInstance] = useState<RotataInstance | null>(null);

    const callbacksRef = useLatestRef({
        beforeInit,
        afterInit,
        onLoadProgress,
        onReady,
        onFirstDrag
    });

    const mountKey = rotataMountKey(imagePaths, options);

    useEffect(() => {
        const root = rootRef.current;
        if (!root || !imagePaths.length) {
            return;
        }

        const callbacks = callbacksRef.current;
        const rotata = createRotata(root, {
            ...options,
            imagePaths,
            beforeInit: (...args) => callbacks.beforeInit?.(...args),
            afterInit: (...args) => callbacks.afterInit?.(...args),
            onLoadProgress: (...args) => callbacks.onLoadProgress?.(...args),
            onReady: (...args) => callbacks.onReady?.(...args),
            onFirstDrag: (...args) => callbacks.onFirstDrag?.(...args)
        });

        instanceRef.current = rotata;
        setInstance(rotata);

        return () => {
            rotata?.destroy();
            instanceRef.current = null;
            setInstance(null);
        };
        // mountKey encodes imagePaths + serializable options; callbacks stay on refs
        // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional mountKey gate
    }, [mountKey, callbacksRef]);

    return {
        rootRef,
        instance,
        instanceRef
    };
}
