import { useCallback, useEffect, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y, PLACEHOLDER } from './placeholderCopy.js';
import { PreludeHeroButton } from './PreludeHeroButton.js';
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

    useEffect(() => {
        if (!live || embed) {
            return;
        }
        const timer = window.setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 400);
        return () => window.clearTimeout(timer);
    }, [phoneFrame, live, embed]);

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
        setLive(true);
        setPhase('loading');
        setLoadPercent(0);
    }, [capable]);

    const showBadge = live && (loadPercent >= 100 || phase === 'ready');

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
                {!live && !embed ? (
                    <article className="prelude" id="device-view">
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
                                    <div
                                        className="immersive__dock"
                                        role="toolbar"
                                        aria-label={A11Y.previewToolbar}
                                    >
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

                                {!embed ? (
                                    <aside className="immersive__story launch__wireframe">
                                        <p className="immersive__brand">{PLACEHOLDER.brand}</p>
                                        <p className="immersive__kicker">{PLACEHOLDER.kicker}</p>
                                        <h2 className="immersive__title">{PLACEHOLDER.title}</h2>
                                        <p className="immersive__price">{PLACEHOLDER.price}</p>
                                        <ul className="immersive__chips">
                                            {PLACEHOLDER.highlights.map((chip) => (
                                                <li key={chip}>{chip}</li>
                                            ))}
                                        </ul>
                                        {PLACEHOLDER.detailLines.map((line) => (
                                            <p key={line} className="immersive__line">
                                                {line}
                                            </p>
                                        ))}
                                        <p className="immersive__meta">{PLACEHOLDER.shipping}</p>
                                        <p className="immersive__meta immersive__meta--care">
                                            {PLACEHOLDER.care}
                                        </p>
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
