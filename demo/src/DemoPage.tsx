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

function liveStatus(booted: boolean, live: boolean, phase: ViewerPhase, loadPercent: number): string {
    if (!booted && !live) {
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

    const [session, setSession] = useState(0);
    const [booted, setBooted] = useState(embed);
    const [live, setLive] = useState(embed);
    const [heroTease, setHeroTease] = useState(false);
    const [phase, setPhase] = useState<ViewerPhase>(embed ? 'loading' : 'idle');
    const [loadPercent, setLoadPercent] = useState(0);

    useEffect(() => {
        if (!embed) {
            return;
        }
        document.documentElement.classList.add('launch-root--embed');
        return () => document.documentElement.classList.remove('launch-root--embed');
    }, [embed]);

    const exitToMarketing = useCallback(() => {
        setLive(false);
        setBooted(false);
        setPhase('idle');
        setLoadPercent(0);
        setSession((value) => value + 1);
    }, []);

    useEffect(() => {
        if (!live) {
            return;
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !embed) {
                exitToMarketing();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [live, embed, exitToMarketing]);

    const onLoadProgress = useCallback((percent: number) => {
        setPhase('loading');
        setLoadPercent(percent);
    }, []);

    const onReady = useCallback(() => {
        setPhase('ready');
        requestAnimationFrame(() => {
            setLive(true);
        });
    }, []);

    const onFirstDrag = useCallback(() => {
        setPhase('ready');
    }, []);

    const startBoot = useCallback(() => {
        if (!capable || booted) {
            return;
        }
        setBooted(true);
        setHeroTease(false);
        setPhase('loading');
    }, [booted, capable]);

    const rootClass = [
        'demo',
        'launch',
        'demo-future',
        live ? 'demo--live-site' : 'demo--marketing',
        booted ? 'demo--booted' : '',
        phase === 'loading' ? 'demo--loading' : '',
        phase === 'ready' ? 'demo--ready' : '',
        live ? 'demo--live-reveal' : '',
        embed ? 'launch--embed' : ''
    ]
        .filter(Boolean)
        .join(' ');

    const heroClass = ['product-hero', heroTease ? 'product-hero--tease' : '', booted ? 'product-hero--booted' : '']
        .filter(Boolean)
        .join(' ');

    const focusClass = ['product-focus', live ? 'product-focus--live' : 'product-focus--marketing']
        .filter(Boolean)
        .join(' ');

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            <p className="sr-only" aria-live="polite">
                {liveStatus(booted, live, phase, loadPercent)}
            </p>

            <div className="launch-shell">
                {!embed ? (
                    <header className="launch-band">
                        <span className="viewer-copy launch-band__label">{VIEWER_COPY.bandLabel}</span>
                        <p className="viewer-copy launch-band__title">{VIEWER_COPY.hintIdle}</p>
                        <p className="viewer-copy launch-band__note">{VIEWER_COPY.hmNote}</p>
                    </header>
                ) : null}

                <div className="experience" id="device-view">
                    {!live && !booted && !embed ? (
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
                    ) : null}

                    {live && !embed ? (
                        <button
                            type="button"
                            className="product-live__backdrop"
                            aria-label={VIEWER_COPY.exitLive}
                            onClick={exitToMarketing}
                        />
                    ) : null}

                    <section
                        className={focusClass}
                        aria-label={A11Y.deviceView}
                        onClick={(event) => event.stopPropagation()}
                    >
                        {!booted ? (
                            <button
                                type="button"
                                className={heroClass}
                                aria-label={VIEWER_COPY.enterLive}
                                onPointerEnter={() => setHeroTease(true)}
                                onPointerLeave={() => setHeroTease(false)}
                                onFocus={() => setHeroTease(true)}
                                onBlur={() => setHeroTease(false)}
                                onClick={startBoot}
                            >
                                <img
                                    className="product-hero__image"
                                    src={POSTER}
                                    alt={VIEWER_COPY.posterAlt}
                                    draggable={false}
                                />
                                <span className="product-hero__edge" aria-hidden="true" />
                            </button>
                        ) : null}

                        {booted && capable ? (
                            <Rotata
                                key={session}
                                id={embed ? 'rotata-embed' : 'rotata'}
                                className="demo__rotata product-focus__rotata"
                                imagePaths={imagePaths}
                                images={FRAME_COUNT}
                                sensitivity={8}
                                requireClickToLoad={false}
                                prefetchCount={12}
                                posterSrc={POSTER}
                                posterAlt={VIEWER_COPY.posterAlt}
                                onLoadProgress={onLoadProgress}
                                onReady={onReady}
                                onFirstDrag={onFirstDrag}
                            />
                        ) : null}

                        {booted && !capable ? (
                            <img className="demo__fallback-image" src={POSTER} alt={VIEWER_COPY.posterAlt} />
                        ) : null}

                        {phase === 'ready' ? (
                            <span className="product-stage__badge viewer-copy">{VIEWER_COPY.badgeReady}</span>
                        ) : null}
                    </section>
                </div>
            </div>
        </main>
    );
}