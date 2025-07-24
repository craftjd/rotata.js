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

function liveStatus(live: boolean, phase: ViewerPhase, loadPercent: number): string {
    if (!live) {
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
    const [live, setLive] = useState(embed);
    const [phoneFrame, setPhoneFrame] = useState(false);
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

    const exitToPrelude = useCallback(() => {
        setLive(false);
        setPhoneFrame(false);
        setPhase('idle');
        setLoadPercent(0);
        setSession((value) => value + 1);
    }, []);

    useEffect(() => {
        if (!live || embed) {
            return;
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                exitToPrelude();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [live, embed, exitToPrelude]);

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

    const enterLive = useCallback(() => {
        if (!capable) {
            return;
        }
        setHeroTease(false);
        setLive(true);
        setPhase('loading');
    }, [capable]);

    const heroClass = ['prelude__hero', heroTease ? 'prelude__hero--tease' : ''].filter(Boolean).join(' ');

    const rootClass = [
        'demo',
        'launch',
        'demo-future',
        live ? 'demo--live-site' : 'demo--prelude',
        phase === 'loading' ? 'demo--loading' : '',
        phase === 'ready' ? 'demo--ready' : '',
        phoneFrame ? 'demo--phone-frame' : '',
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
                {liveStatus(live, phase, loadPercent)}
            </p>

            <div className="launch-shell">
                {!embed && !live ? (
                    <header className="launch-band">
                        <span className="viewer-copy launch-band__label">{VIEWER_COPY.bandLabel}</span>
                        <p className="viewer-copy launch-band__title">{VIEWER_COPY.hintIdle}</p>
                        <p className="viewer-copy launch-band__note">{VIEWER_COPY.hmNote}</p>
                    </header>
                ) : null}

                {!live && !embed ? (
                    <article className="prelude" id="device-view">
                        <div className="prelude__story viewer-copy">
                            <p className="prelude__lead">{VIEWER_COPY.preludeLead}</p>
                            <ul className="prelude__points">
                                {VIEWER_COPY.preludePoints.map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="prelude__stage">
                            <button
                                type="button"
                                className={heroClass}
                                aria-label={VIEWER_COPY.enterLive}
                                onPointerEnter={() => setHeroTease(true)}
                                onPointerLeave={() => setHeroTease(false)}
                                onFocus={() => setHeroTease(true)}
                                onBlur={() => setHeroTease(false)}
                                onClick={enterLive}
                            >
                                <img
                                    className="prelude__image"
                                    src={POSTER}
                                    alt={VIEWER_COPY.posterAlt}
                                    draggable={false}
                                />
                                <span className="prelude__veil" aria-hidden="true" />
                                <span className="prelude__target" aria-hidden="true">
                                    <span className="prelude__target-ring" />
                                    <span className="prelude__target-core" />
                                </span>
                            </button>
                            <p className="prelude__hint viewer-copy">{VIEWER_COPY.preludeHint}</p>
                        </div>
                    </article>
                ) : null}

                {live ? (
                    <>
                        {!embed ? (
                            <button
                                type="button"
                                className="immersive__backdrop"
                                aria-label={VIEWER_COPY.exitLive}
                                onClick={exitToPrelude}
                            />
                        ) : null}

                        <section className="immersive" id="device-view" aria-label={A11Y.deviceView}>
                            {!embed ? (
                                <header className="immersive__chrome viewer-copy">
                                    <button type="button" className="immersive__back" onClick={exitToPrelude}>
                                        {VIEWER_COPY.exitLive}
                                    </button>
                                    <div className="immersive__dock" role="toolbar" aria-label={A11Y.previewToolbar}>
                                        <button
                                            type="button"
                                            className={[
                                                'immersive__dock-btn',
                                                !phoneFrame ? 'immersive__dock-btn--active' : ''
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                            onClick={() => setPhoneFrame(false)}
                                        >
                                            {VIEWER_COPY.shellFull}
                                        </button>
                                        <button
                                            type="button"
                                            className={[
                                                'immersive__dock-btn',
                                                phoneFrame ? 'immersive__dock-btn--active' : ''
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                            onClick={() => setPhoneFrame(true)}
                                        >
                                            {VIEWER_COPY.shellPhone}
                                        </button>
                                    </div>
                                </header>
                            ) : null}

                            <div className="immersive__body">
                                <div className="immersive__viewer">
                                    {!capable ? (
                                        <p className="demo__fallback viewer-copy">{VIEWER_COPY.hintIdle}</p>
                                    ) : (
                                        <Rotata
                                            key={session}
                                            id={embed ? 'rotata-embed' : 'rotata'}
                                            className="demo__rotata"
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
                                    )}

                                    {phase === 'ready' ? (
                                        <span className="immersive__badge viewer-copy">{VIEWER_COPY.badgeReady}</span>
                                    ) : null}
                                </div>

                                {!embed ? (
                                    <aside className="immersive__story launch__wireframe" aria-hidden="true">
                                        <p className="immersive__kicker">{PLACEHOLDER.kicker}</p>
                                        <h1 className="immersive__title">{PLACEHOLDER.title}</h1>
                                        <p className="immersive__price">{PLACEHOLDER.price}</p>
                                        <ul className="immersive__chips">
                                            {PLACEHOLDER.highlights.map((chip) => (
                                                <li key={chip}>{chip}</li>
                                            ))}
                                        </ul>
                                    </aside>
                                ) : null}
                            </div>
                        </section>
                    </>
                ) : null}
            </div>
        </main>
    );
}