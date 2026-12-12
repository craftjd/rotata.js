import type { MutableRefObject, Ref } from 'react';
import type { RotataInstance, RotataOptions } from 'rotata';

export type UseRotataOptions = RotataOptions;

export interface UseRotataResult {
    rootRef: Ref<HTMLDivElement>;
    /** Last mounted instance; updates on the next render after mount. */
    instance: RotataInstance | null;
    /** Same instance as `instance`, set synchronously in the mount effect (imperative access). */
    instanceRef: MutableRefObject<RotataInstance | null>;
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
    /** Imperative handle; set synchronously when createRotata mounts. */
    instanceRef?: MutableRefObject<RotataInstance | null>;
};
