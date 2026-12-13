import { useCallback, useEffect, useRef, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import type { RotataInstance } from 'rotata';
import {
    DESKTOP_FRAME_PATHS,
    FRAME_COUNT_FULL,
    FRAME_COUNT_PHONE,
    FRAME_MOBILE_1280_BASE,
    PHONE_FRAME_PATHS,
    frameAssetPath
} from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y } from './a11yCopy.js';
import { ProductRail } from './ProductRail.js';
import { PreludeHeroButton } from './PreludeHeroButton.js';
import { useCoarsePointer } from './useCoarsePointer.js';
import { useIsMobilePhone } from './useIsMobilePhone.js';
import { VIEWER_COPY } from './viewerCopy.js';

const POSTER_DESKTOP = frameAssetPath(1);
const POSTER_PHONE = frameAssetPath(1, FRAME_MOBILE_1280_BASE);

const PHONE_DECODE_MAX = 1024;
const PHONE_LOAD_CONCURRENCY = 4;
const PHONE_PREFETCH = 3;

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
    const coarsePointer = useCoarsePointer();
    const isMobilePhone = useIsMobilePhone();

    const [viewerMounted, setViewerMounted] = useState(embed);
    const [live, setLive] = useState(embed);
    const [viewportMode, setViewportMode] = useState<'full' | 'phone'>('full');
    const rotataInstanceRef = useRef<RotataInstance | null>(null);
    const [rotataLoadReady, setRotataLoadReady] = useState(false);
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
        setViewportMode('full');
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

    useEffect(() => {
        if (!live || embed) {
            return;
        }
        let cancelled = false;
        const raf = window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                if (!cancelled) {
                    rotataInstanceRef.current?.relayout();
                }
            });
        });
        return () => {
            cancelled = true;
            window.cancelAnimationFrame(raf);
        };
    }, [viewportMode, live, embed, isMobilePhone]);

    useEffect(() => {
        if (isMobilePhone && viewportMode === 'phone') {
            setViewportMode('full');
        }
    }, [isMobilePhone, viewportMode]);

    const onLoadProgress = useCallback((percent: number) => {
        setPhase('loading');
        setLoadPercent(percent);
    }, []);

    const onReady = useCallback(() => {
        setLoadPercent(100);
        setPhase('ready');
    }, []);

    const onFirstDrag = useCallback(() => {
        setPhase('ready');
    }, []);

    const enterLive = useCallback(() => {
        if (!capable) {
            return;
        }
        setViewerMounted(true);
        setLive(true);
        setViewportMode('full');
    }, [capable]);

    /** Phones: paint immersive chrome before the 72-frame decode spike. */
    useEffect(() => {
        if (!isMobilePhone || embed) {
            return;
        }
        if (!live) {
            setRotataLoadReady(false);
            return;
        }
        let cancelled = false;
        const raf = window.requestAnimationFrame(() => {
            if (!cancelled) {
                setRotataLoadReady(true);
            }
        });
        return () => {
            cancelled = true;
            window.cancelAnimationFrame(raf);
        };
    }, [live, embed, isMobilePhone]);

    /** Desktop/tablet: keep viewer in DOM when hidden. Phones: mount only while live (defer one frame). */
    const rotataMounted =
        embed || (viewerMounted && !isMobilePhone) || (isMobilePhone && live && rotataLoadReady);
    const viewerImagePaths = isMobilePhone ? PHONE_FRAME_PATHS : DESKTOP_FRAME_PATHS;
    const viewerFrameCount = isMobilePhone ? FRAME_COUNT_PHONE : FRAME_COUNT_FULL;
    const viewerPoster = isMobilePhone ? POSTER_PHONE : POSTER_DESKTOP;
    const framePrefetch = isMobilePhone ? PHONE_PREFETCH : 12;
    const frameLoadConcurrency = isMobilePhone ? PHONE_LOAD_CONCURRENCY : undefined;
    const frameDecodeMax = isMobilePhone ? PHONE_DECODE_MAX : undefined;

    const showBadge = live && (loadPercent >= 100 || phase === 'ready');
    const showImmersive = embed || live;
    const previewPhone = !isMobilePhone && viewportMode === 'phone';
    const phoneStage = live && !embed && previewPhone;
    const showPreludePrimary = !embed && !live;
    const showPreludeUnderlay = phoneStage;
    const showPrelude = showPreludePrimary || showPreludeUnderlay;

    const rootClass = [
        'demo',
        'launch',
        'demo-future',
        live ? 'demo--live-site' : 'demo--prelude',
        phase === 'ready' ? 'demo--ready' : '',
        previewPhone ? 'demo--phone-frame' : '',
        phoneStage ? 'demo--phone-stage' : '',
        coarsePointer ? 'demo--touch' : '',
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
                {phoneStage ? <div className="launch__stage-veil" aria-hidden="true" /> : null}

                {!embed ? (
                    <article
                        className={['prelude', showPreludeUnderlay ? 'prelude--underlay' : '']
                            .filter(Boolean)
                            .join(' ')}
                        id={showPreludePrimary ? 'device-view' : undefined}
                        hidden={!showPrelude}
                        aria-hidden={showPreludeUnderlay}
                    >
                        <div className="prelude__viewport">
                            <div className="prelude__scene">
                                <PreludeHeroButton onActivate={enterLive} />

                                <div className="prelude__headline">
                                    <h1 className="prelude__title">{VIEWER_COPY.preludeTitle}</h1>
                                    <p className="prelude__subtitle">{VIEWER_COPY.preludeSubtitle}</p>
                                </div>

                                <div className="prelude__tags-row">
                                    <ul className="prelude__tags" aria-label="Technologies">
                                        {VIEWER_COPY.preludeTags.map((tag) => (
                                            <li key={tag}>{tag}</li>
                                        ))}
                                    </ul>
                                </div>

                                <aside className="prelude__aside">
                                    <ul className="prelude__facts">
                                        {VIEWER_COPY.preludePoints.map((line) => (
                                            <li key={line}>{line}</li>
                                        ))}
                                    </ul>
                                </aside>
                            </div>
                        </div>

                        <footer className="prelude__footer" aria-label={A11Y.developerFooter}>
                            <div className="prelude__footer-primary">
                                <p className="prelude__footer-name">{VIEWER_COPY.footerName}</p>
                                <p className="prelude__footer-meta">
                                    <span>{VIEWER_COPY.footerRole}</span>
                                    <span className="prelude__footer-dot" aria-hidden="true">
                                        ·
                                    </span>
                                    <span>{VIEWER_COPY.footerLocation}</span>
                                </p>
                            </div>
                            <a
                                className="prelude__footer-link"
                                href={VIEWER_COPY.footerLinkedIn}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {VIEWER_COPY.footerLinkedInLabel}
                            </a>
                        </footer>
                    </article>
                ) : null}

                {viewerMounted || embed ? (
                    <section
                        className="immersive"
                        id={showImmersive ? 'device-view' : undefined}
                        hidden={!showImmersive}
                        inert={!showImmersive}
                        aria-hidden={!showImmersive}
                        aria-label={A11Y.deviceView}
                    >
                        {!embed ? (
                            <header className="immersive__chrome viewer-copy">
                                <button type="button" className="immersive__back" onClick={exitToPrelude}>
                                    {VIEWER_COPY.exitLive}
                                </button>
                                {isMobilePhone ? null : (
                                    <div
                                        className="immersive__dock"
                                        role="toolbar"
                                        aria-label={A11Y.previewToolbar}
                                    >
                                        <button
                                            type="button"
                                            className={[
                                                'immersive__dock-btn',
                                                viewportMode === 'full' ? 'immersive__dock-btn--active' : ''
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                            onClick={() => setViewportMode('full')}
                                        >
                                            {VIEWER_COPY.shellFull}
                                        </button>
                                        <button
                                            type="button"
                                            className={[
                                                'immersive__dock-btn',
                                                viewportMode === 'phone' ? 'immersive__dock-btn--active' : ''
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                            onClick={() => setViewportMode('phone')}
                                        >
                                            {VIEWER_COPY.shellPhone}
                                        </button>
                                    </div>
                                )}
                            </header>
                        ) : null}

                        <div className="immersive__body">
                            <div className="immersive__viewer">
                                {!capable ? (
                                    <p className="demo__fallback viewer-copy">{VIEWER_COPY.hintIdle}</p>
                                ) : rotataMounted ? (
                                    <Rotata
                                        instanceRef={rotataInstanceRef}
                                        id={embed ? 'rotata-embed' : 'rotata'}
                                        className="demo__rotata"
                                        imagePaths={viewerImagePaths}
                                        images={viewerFrameCount}
                                        sensitivity={8}
                                        requireClickToLoad={false}
                                        prefetchCount={framePrefetch}
                                        loadConcurrency={frameLoadConcurrency}
                                        decodeMaxDimension={frameDecodeMax}
                                        posterSrc={viewerPoster}
                                        posterAlt={VIEWER_COPY.posterAlt}
                                        onLoadProgress={onLoadProgress}
                                        onReady={onReady}
                                        onFirstDrag={onFirstDrag}
                                    />
                                ) : null}

                                {live ? (
                                    <span
                                        className={[
                                            'immersive__badge',
                                            'viewer-copy',
                                            showBadge ? 'immersive__badge--on' : ''
                                        ]
                                            .filter(Boolean)
                                            .join(' ')}
                                    >
                                        {VIEWER_COPY.badgeReady}
                                    </span>
                                ) : null}
                            </div>

                            {!embed ? <ProductRail /> : null}
                        </div>
                    </section>
                ) : null}
            </div>
        </main>
    );
}
