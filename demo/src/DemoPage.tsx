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
type PagePresence = 'marketing' | 'live';

function liveStatus(presence: PagePresence, phase: ViewerPhase, loadPercent: number): string {
    if (presence === 'marketing') {
        return VIEWER_COPY.a11yMarketing;
    }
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
    const embed = isEmbedMode();
    const [presence, setPresence] = useState<PagePresence>(embed ? 'live' : 'marketing');
    const [heroTease, setHeroTease] = useState(false);
    const [phase, setPhase] = useState<ViewerPhase>('idle');
    const [loadPercent, setLoadPercent] = useState(0);

    useEffect(() => {
        if (!embed) {
            return;
        }
        document.documentElement.classList.add('launch-root--embed');
        return () => document.documentElement.classList.remove('launch-root--embed');
    }, [embed]);

    useEffect(() => {
        if (presence !== 'live' || phase !== 'idle') {
            return;
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !embed) {
                setPresence('marketing');
                setPhase('idle');
                setLoadPercent(0);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [presence, phase, embed]);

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

    const enterLiveSite = useCallback(() => {
        if (!capable) {
            return;
        }
        setPresence('live');
        setHeroTease(false);
    }, [capable]);

    const engaged = phase !== 'idle';
    const onLiveSite = presence === 'live';

    const rootClass = [
        'demo',
        'launch',
        'demo-future',
        onLiveSite ? 'demo--live-site' : 'demo--marketing',
        engaged ? 'demo--engaged' : '',
        phase === 'loading' ? 'demo--loading' : '',
        phase === 'ready' ? 'demo--ready' : '',
        embed ? 'launch--embed' : ''
    ]
        .filter(Boolean)
        .join(' ');

    const heroClass = ['product-hero', heroTease ? 'product-hero--tease' : ''].filter(Boolean).join(' ');

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            <p className="sr-only" aria-live="polite">
                {liveStatus(presence, phase, loadPercent)}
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

                {presence === 'marketing' && !embed ? (
                    <article className="product-marketing" id="device-view">
                        <header className="product-marketing__mast launch__wireframe">
                            <p className="product-marketing__brand">{PLACEHOLDER.brand}</p>
                        </header>

                        <div className="product-marketing__canvas">
                            <div className="product-marketing__intro launch__wireframe">
                                <p className="product-marketing__kicker">{PLACEHOLDER.kicker}</p>
                                <h1 className="product-marketing__title">{PLACEHOLDER.title}</h1>
                                <p className="product-marketing__price">{PLACEHOLDER.price}</p>
                                <ul className="product-marketing__chips">
                                    {PLACEHOLDER.highlights.map((chip) => (
                                        <li key={chip}>{chip}</li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                type="button"
                                className={heroClass}
                                aria-label={VIEWER_COPY.enterLive}
                                onPointerEnter={() => setHeroTease(true)}
                                onPointerLeave={() => setHeroTease(false)}
                                onFocus={() => setHeroTease(true)}
                                onBlur={() => setHeroTease(false)}
                                onClick={enterLiveSite}
                            >
                                <img
                                    className="product-hero__image"
                                    src={POSTER}
                                    alt={VIEWER_COPY.posterAlt}
                                    draggable={false}
                                />
                                <span className="product-hero__sheen" aria-hidden="true" />
                                <span className="product-hero__halo" aria-hidden="true" />
                            </button>
                        </div>
                    </article>
                ) : null}

                {onLiveSite ? (
                    <section className="product-live" id="device-view" aria-label={A11Y.deviceView}>
                        {!embed && phase === 'idle' ? (
                            <button
                                type="button"
                                className="product-live__leave viewer-copy"
                                onClick={() => {
                                    setPresence('marketing');
                                    setPhase('idle');
                                    setLoadPercent(0);
                                }}
                            >
                                {VIEWER_COPY.exitLive}
                            </button>
                        ) : null}

                        <header className="product-live__mast launch__wireframe">
                            <p className="product-live__brand">{PLACEHOLDER.brand}</p>
                        </header>

                        <div className="product-live__stage">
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
                    </section>
                ) : null}
            </div>
        </main>
    );
}