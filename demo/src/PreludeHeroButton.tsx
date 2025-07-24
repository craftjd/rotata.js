import { useCallback, useRef, useState } from 'react';
import { VIEWER_COPY } from './viewerCopy.js';

const POSTER = '/images/Karie_360_01.jpg';

type TargetMotion = {
    left: string;
    top: string;
    scale: number;
};

const CENTER: TargetMotion = { left: '50%', top: '52%', scale: 1 };

export function PreludeHeroButton({ onActivate }: { onActivate: () => void }) {
    const heroRef = useRef<HTMLButtonElement>(null);
    const [active, setActive] = useState(false);
    const [target, setTarget] = useState<TargetMotion>(CENTER);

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
        const cy = rect.height * 0.52;
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        const reach = Math.hypot(cx, cy) * 0.92;
        const proximity = 1 - Math.min(1, dist / reach);
        const pull = 0.22 * proximity;
        const tx = cx + dx * pull;
        const ty = cy + dy * pull;
        const scale = 1 + proximity * 0.26;

        setTarget({
            left: `${(tx / rect.width) * 100}%`,
            top: `${(ty / rect.height) * 100}%`,
            scale
        });
    }, []);

    const resetTarget = useCallback(() => {
        setTarget(CENTER);
    }, []);

    return (
        <div className="prelude__stage">
            <div className="prelude__field">
                <button
                    ref={heroRef}
                    type="button"
                    className={['prelude__hero', active ? 'prelude__hero--active' : ''].filter(Boolean).join(' ')}
                    aria-label={VIEWER_COPY.enterLive}
                    onPointerEnter={() => setActive(true)}
                    onPointerLeave={() => {
                        setActive(false);
                        resetTarget();
                    }}
                    onPointerMove={(event) => updateTarget(event.clientX, event.clientY)}
                    onFocus={() => setActive(true)}
                    onBlur={() => {
                        setActive(false);
                        resetTarget();
                    }}
                    onClick={onActivate}
                >
                    <img
                        className="prelude__image"
                        src={POSTER}
                        alt={VIEWER_COPY.posterAlt}
                        draggable={false}
                    />
                    <span
                        className="prelude__target"
                        aria-hidden="true"
                        style={{
                            left: target.left,
                            top: target.top,
                            transform: `translate(-50%, -50%) scale(${target.scale})`
                        }}
                    >
                        <span className="prelude__target-ring" />
                        <span className="prelude__target-core" />
                    </span>
                </button>
            </div>
            <p
                className={['prelude__hint viewer-copy', active ? 'prelude__hint--visible' : '']
                    .filter(Boolean)
                    .join(' ')}
            >
                {VIEWER_COPY.preludeHint}
            </p>
        </div>
    );
}