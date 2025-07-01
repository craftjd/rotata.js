import { useEffect, useRef, useState } from 'react';
import { createRotata, type RotataInstance } from 'rotata';
import { initialRotataChrome, type RotataChromeState, type UseRotataOptions, type UseRotataResult } from './types.js';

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
    const [instance, setInstance] = useState<RotataInstance | null>(null);
    const [chrome, setChrome] = useState<RotataChromeState>(initialRotataChrome);

    const pathsKey = imagePaths.join('\0');

    useEffect(() => {
        setChrome(initialRotataChrome);
    }, [pathsKey]);

    useEffect(() => {
        const root = rootRef.current;
        if (!root || !imagePaths.length) {
            return;
        }

        const instance = createRotata(root, {
            ...options,
            imagePaths,
            beforeInit,
            afterInit,
            onLoadProgress(percent, loaded, total) {
                setChrome((prev) => ({
                    ...prev,
                    status: 'loading',
                    enableVisible: false,
                    loadingLabelVisible: true,
                    progressVisible: true,
                    progressPercent: percent
                }));
                onLoadProgress?.(percent, loaded, total);
            },
            onReady(element) {
                setChrome((prev) => ({
                    ...prev,
                    status: 'ready',
                    loadingLabelVisible: false,
                    progressVisible: false,
                    posterVisible: false,
                    canvasAriaHidden: false
                }));
                onReady?.(element);
            },
            onFirstDrag(element) {
                setChrome((prev) => ({
                    ...prev,
                    hintOpacity: 1,
                    enableVisible: false
                }));
                onFirstDrag?.(element);
            }
        });

        setInstance(instance);

        return () => {
            instance?.destroy();
            setInstance(null);
        };
    }, [pathsKey]);

    return {
        rootRef,
        chrome,
        instance
    };
}