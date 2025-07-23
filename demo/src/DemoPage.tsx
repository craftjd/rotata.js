import { useCallback, useEffect, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y, PLACEHOLDER } from './placeholderCopy.js';
import { VIEWER_COPY } from './viewerCopy.js';
import { ViewerIdleAffordance } from './ViewerIdleAffordance.js';

const FRAME_COUNT = 72;
const POSTER = '/images/Karie_360_01.jpg';
const imagePaths = buildImagePaths(FRAME_COUNT);

type ViewerPhase = 'idle' | 'loading' | 'ready';

function liveStatus(phase: ViewerPhase, loadPercent: number): string {
    if (phase === 'loading') {
        return `${VIEWER_COPY.loading} ${loadPercent}%`;
    }
    if (phase === 'ready') {
        return VIEWER_COPY.hintActive;
    }
    return VIEWER_COPY.enable;
}

export function DemoPage() {
    const capable = supportsRotata();
    const [phase, setPhase] = useState<ViewerPhase>('idle');
    const [loadPercent, setLoadPercent] = useState(0);
    const embed = isEmbedMode();

    useEffect(() => {
        if (!embed) {
            return;
        }
        document.documentElement.classList.add('launch-root--embed');
        return () => document.documentElement.classList.remove('launch-root--embed');
    }, [embed]);

    const onLoadProgress = useCallback((percent: number) => {
        setPhase('loading');
        setLoadPercent(percent);
    }, []);

    const onReady = useCallback(() => {
        setPhase('ready');
    }, []);

    const onFirstDrag = useCallback(() => {
        setPhase('ready');
    }, []);

    const engaged = phase !== 'idle';

    const rootClass = [
        'demo',
        'launch',
        'demo-future',
        engaged ? 'demo--engaged' : '',
        phase === 'loading' ? 'demo--loading' : '',
        phase === 'ready' ? 'demo--ready' : '',
        embed ? 'launch--embed' : ''
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            <p className="sr-only" aria-live="polite">
                {liveStatus(phase, loadPercent)}
            </p>

            <div className="launch-shell">
                {!embed ? (
                    <header className="launch-band">
                        <span className="viewer-copy launch-band__label">{VIEWER_COPY.bandLabel}</span>
                        <div className="launch-band__copy">
                            <p className="viewer-copy launch-band__title">{VIEWER_COPY.hintIdle}</p>
                            <p className="viewer-copy launch-band__note">{VIEWER_COPY.hmNote}</p>
                        </div>
                    </header>
                ) : null}

                <section className="product-stage" id="device-view" aria-label={A11Y.deviceView}>
                    <header className="product-stage__mast launch__wireframe">
                        <p className="product-stage__brand">{PLACEHOLDER.brand}</p>
                    </header>

                    <div className="product-stage__scroll">
                        <div className="product-stage__layout product-stage__layout--immersive">
                            <div className="product-stage__viewer">
                                {!capable ? (
                                    <p className="demo__fallback viewer-copy">{VIEWER_COPY.hintIdle}</p>
                                ) : null}

                                {capable ? (
                                    <Rotata
                                        id={embed ? 'rotata-embed' : 'rotata'}
                                        className="demo__rotata"
                                        imagePaths={imagePaths}
                                        images={FRAME_COUNT}
                                        sensitivity={8}
                                        requireClickToLoad
                                        prefetchCount={12}
                                        posterSrc={POSTER}
                                        posterAlt={VIEWER_COPY.posterAlt}
                                        onLoadProgress={onLoadProgress}
                                        onReady={onReady}
                                        onFirstDrag={onFirstDrag}
                                    />
                                ) : (
                                    <img
                                        className="demo__fallback-image"
                                        src={POSTER}
                                        alt={VIEWER_COPY.posterAlt}
                                    />
                                )}

                                {phase === 'idle' && capable ? <ViewerIdleAffordance /> : null}
                                {phase === 'ready' ? (
                                    <span className="product-stage__badge viewer-copy">{VIEWER_COPY.badgeReady}</span>
                                ) : null}
                            </div>

                            {!embed ? (
                                <aside className="product-story launch__wireframe" aria-hidden="true">
                                    <p className="product-story__kicker">{PLACEHOLDER.kicker}</p>
                                    <h1 className="product-story__title">{PLACEHOLDER.title}</h1>
                                    <p className="product-story__price">{PLACEHOLDER.price}</p>
                                    <ul className="product-story__chips">
                                        {PLACEHOLDER.highlights.map((chip) => (
                                            <li key={chip}>{chip}</li>
                                        ))}
                                    </ul>
                                    <form className="product-story__actions" aria-hidden="true">
                                        <span className="product-story__cta">{PLACEHOLDER.highlights[0]}</span>
                                        <span className="product-story__cta product-story__cta--ghost">
                                            {PLACEHOLDER.highlights[1]}
                                        </span>
                                    </form>
                                </aside>
                            ) : null}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}