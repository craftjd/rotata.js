import type { Ref } from 'react';
import type { RotataInstance, RotataOptions } from 'rotata';

export type RotataChromeStatus = 'idle' | 'loading' | 'ready';

export interface RotataChromeState {
    status: RotataChromeStatus;
    enableVisible: boolean;
    loadingLabelVisible: boolean;
    progressVisible: boolean;
    progressPercent: number;
    posterVisible: boolean;
    canvasAriaHidden: boolean;
    hintOpacity: number;
}

export const initialRotataChrome: RotataChromeState = {
    status: 'idle',
    enableVisible: true,
    loadingLabelVisible: false,
    progressVisible: false,
    progressPercent: 0,
    posterVisible: true,
    canvasAriaHidden: true,
    hintOpacity: 0.35
};

export type UseRotataOptions = RotataOptions;

export interface UseRotataResult {
    rootRef: Ref<HTMLDivElement>;
    chrome: RotataChromeState;
    instance: RotataInstance | null;
}

export type RotataMarkupProps = {
    rootRef: Ref<HTMLDivElement>;
    chrome: RotataChromeState;
    className?: string;
    id?: string;
    posterSrc?: string;
    posterAlt?: string;
};

export type RotataProps = Omit<UseRotataOptions, 'imagePaths'> & {
    imagePaths: string[];
    className?: string;
    id?: string;
    posterSrc?: string;
    posterAlt?: string;
};