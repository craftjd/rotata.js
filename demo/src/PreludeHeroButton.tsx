import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { PRELUDE_HERO_DESKTOP, PRELUDE_HERO_MOBILE } from './buildImagePaths.js';
import { useCoarsePointer } from './useCoarsePointer.js';
import { VIEWER_COPY } from './viewerCopy.js';

type TargetMotion = {
    left: string;
    top: string;
    scale: number;
};

const CENTER: TargetMotion = { left: '50%', top: '50%', scale: 1 };

export function PreludeHeroButton({ onActivate }: { onActivate: () => void }) {
    const heroRef = useRef<HTMLButtonElement>(null);
    const coarse = useCoarsePointer();
    const [active, setActive] = useState(false);
    const [target, setTarget] = useState<TargetMotion>(CENTER);

    const activate = useCallback(
        (event: ReactPointerEvent<HTMLButtonElement>) => {
            event.preventDefault();
            event.stopPropagation();
            onActivate();
        },
        [onActivate]
    );

    const updateTarget = useCallback((clientX: number, clientY: number) => {
        const node = heroRef.current;
        if (!node) {
            return;
        }
        const rect = node.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
            return;
        }

        const x = clientX - rect.left;
        const y = clientY - rect.top;
        const cx = rect.width * 0.5;
        const cy = rect.height * 0.5;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const reach = Math.hypot(cx, cy) * 0.95;
        const proximity = 1 - Math.min(1, dist / reach);
        const pull = 0.12 * proximity;
        const tx = cx + dx * pull;
        const ty = cy + dy * pull;
        const scale = 1 + proximity * 0.12;

        setTarget({
            left: `${(tx / rect.width) * 100}%`,
            top: `${(ty / rect.height) * 100}%`,
            scale
        });
    }, []);

    const resetTarget = useCallback(() => {
        setTarget(CENTER);
    }, []);

    const heroClass = [
        'prelude__hero',
        active || coarse ? 'prelude__hero--active' : '',
        coarse ? 'prelude__hero--touch' : ''
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className="prelude__pedestal">
            <button
                ref={heroRef}
                type="button"
                className={heroClass}
                aria-label={VIEWER_COPY.enterLive}
                onPointerEnter={() => {
                    if (!coarse) {
                        setActive(true);
                    }
                }}
                onPointerLeave={() => {
                    if (!coarse) {
                        setActive(false);
                        resetTarget();
                    }
                }}
                onPointerMove={(event) => {
                    if (!coarse) {
                        updateTarget(event.clientX, event.clientY);
                    }
                }}
                onFocus={() => setActive(true)}
                onBlur={() => {
                    setActive(false);
                    resetTarget();
                }}
                onPointerUp={activate}
            >
                <picture className="prelude__picture">
                    <source
                        media="(max-width: 47.99rem)"
                        srcSet={PRELUDE_HERO_MOBILE}
                        type="image/webp"
                    />
                    <img
                        className="prelude__image"
                        src={PRELUDE_HERO_DESKTOP}
                        alt={VIEWER_COPY.preludePosterAlt}
                        draggable={false}
                    />
                </picture>
                <span
                    className="prelude__target"
                    aria-hidden="true"
                    style={{
                        left: target.left,
                        top: target.top,
                        transform: `translate(-50%, -50%) scale(${target.scale})`
                    }}
                />
                {coarse ? (
                    <span className="prelude__tap-badge" aria-hidden="true">
                        360°
                    </span>
                ) : null}
            </button>

            {coarse ? (
                <>
                    <button type="button" className="prelude__mobile-cta-btn" onPointerUp={activate}>
                        {VIEWER_COPY.preludeMobileCta}
                    </button>
                    <p className="prelude__mobile-cta-sub">{VIEWER_COPY.preludeMobileSub}</p>
                </>
            ) : (
                <p className={['prelude__hint', active ? 'prelude__hint--visible' : ''].filter(Boolean).join(' ')}>
                    {VIEWER_COPY.preludeHint}
                </p>
            )}
        </div>
    );
}