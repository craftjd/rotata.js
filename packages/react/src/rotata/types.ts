import type { Ref } from 'react';
import type { RotataInstance, RotataOptions } from 'rotata';

export type UseRotataOptions = RotataOptions;

export interface UseRotataResult {
    rootRef: Ref<HTMLDivElement>;
    instance: RotataInstance | null;
}

export type RotataMarkupProps = {
    rootRef: Ref<HTMLDivElement>;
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
