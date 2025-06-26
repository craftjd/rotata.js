import { useEffect, useRef } from 'react';
import { createRotata, type RotataInstance, type RotataOptions } from 'rotata';

export type RotataProps = Omit<RotataOptions, 'imagePaths'> & {
    imagePaths: string[];
    className?: string;
    posterSrc?: string;
    posterAlt?: string;
};

const DEFAULT_CLASS = 'rotata';

export function Rotata({
    className,
    posterSrc,
    posterAlt = '',
    imagePaths,
    ...options
}: RotataProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<RotataInstance | null>(null);
    const pathsKey = imagePaths.join('\0');

    useEffect(() => {
        const root = rootRef.current;
        if (!root || !imagePaths.length) {
            return;
        }

        const instance = createRotata(root, { ...options, imagePaths });
        instanceRef.current = instance as RotataInstance | null;

        return () => {
            instance?.destroy();
            instanceRef.current = null;
        };
    }, [pathsKey]);

    return (
        <div ref={rootRef} className={[DEFAULT_CLASS, className].filter(Boolean).join(' ')} data-rotata>
            {posterSrc ? (
                <img className="rotata__poster" decoding="async" src={posterSrc} alt={posterAlt} />
            ) : null}
            <div className="rotata__images" />
            <div className="rotata__images-large" aria-hidden="true" />
            <canvas className="rotata__canvas" aria-hidden="true" />
            <button
                type="button"
                className="rotata__toggler"
                aria-label="Click to load and enable 360 view"
            />
            <div className="rotata__info">
                <div className="rotata__hint">
                    <span className="rotata__enable-label">Drag to rotate</span>
                </div>
                <div className="rotata__enable">
                    <p className="rotata__enable-label">Click to enable</p>
                </div>
                <p className="rotata__loading-label" hidden>
                    Loading…
                </p>
                <div
                    className="rotata__progress"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={0}
                >
                    <div className="rotata__progress-bar" />
                </div>
            </div>
        </div>
    );
}