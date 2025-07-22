import { useCallback, useEffect, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y, PLACEHOLDER } from './placeholderCopy.js';
import { VIEWER_COPY } from './viewerCopy.js';

const FRAME_COUNT = 72;
const POSTER = '/images/Karie_360_01.jpg';
const imagePaths = buildImagePaths(FRAME_COUNT);

type ViewerPhase = 'idle' | 'loading' | 'ready';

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

    const hudCopy =
        phase === 'loading'
            ? `${VIEWER_COPY.loading} ${loadPercent}%`
            : phase === 'ready'
              ? VIEWER_COPY.hintActive
              : VIEWER_COPY.enable;

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            <div className="launch-shell">
                {!embed ? (
                    <header className="launch-band">
                        <p className="viewer-copy launch-band__title">{VIEWER_COPY.hintIdle}</p>
                        <p className="viewer-copy launch-band__note">{VIEWER_COPY.hmNote}</p>
                    </header>
                ) : null}

                <section className="product-stage" id="device-view" aria-label={A11Y.deviceView}>
                    <header className="product-stage__mast launch__wireframe">
                        <p className="product-stage__brand">{PLACEHOLDER.brand}</p>
                        <nav className="product-stage__nav" aria-hidden="true">
                            <span />
                            <span />
                            <span />
                        </nav>
                    </header>

                    <div className="product-stage__layout">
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

                            <div className="product-stage__orbit" aria-hidden="true" />
                            <div className="product-stage__frame" aria-hidden="true" />
                            <div className="product-stage__telemetry" aria-hidden="true">
                                {phase === 'loading'
                                    ? `ldg ${loadPercent}`
                                    : phase === 'ready'
                                      ? 'rot 360'
                                      : 'seq idle'}
                            </div>
                            <p className="product-stage__hud viewer-copy" aria-live="polite">
                                <span className="product-stage__hud-label">{hudCopy}</span>
                                {phase === 'idle' ? (
                                    <span className="product-stage__hud-pip" aria-hidden="true" />
                                ) : null}
                            </p>
                        </div>

                        <div className="product-stage__details launch__wireframe">
                            <h1 className="product-stage__title">{PLACEHOLDER.title}</h1>
                            <p className="product-stage__price">{PLACEHOLDER.price}</p>
                            {PLACEHOLDER.aside.map((line) => (
                                <p key={line} className="product-stage__blurb">
                                    {line}
                                </p>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}