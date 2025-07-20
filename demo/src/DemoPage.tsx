import { useCallback, useState } from 'react';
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

    const rootClass = ['demo', 'launch', phase === 'ready' ? 'demo--ready' : '', embed ? 'launch--embed' : '']
        .filter(Boolean)
        .join(' ');

    const railCopy =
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

            <div className="launch-frame">
                {!embed ? (
                    <header className="launch-meta">
                        <h1 className="viewer-copy launch-meta__title">{VIEWER_COPY.hintIdle}</h1>
                        <p className="viewer-copy launch-meta__note">{VIEWER_COPY.hmNote}</p>
                        <p className="launch-meta__brand launch__wireframe" aria-hidden="true">
                            {PLACEHOLDER.brand}
                        </p>
                        <div className="launch-meta__aside launch__wireframe" aria-hidden="true">
                            {PLACEHOLDER.aside.map((line) => (
                                <p key={line}>{line}</p>
                            ))}
                        </div>
                    </header>
                ) : null}

                <div className="launch-lens" id="device-view" aria-label={A11Y.deviceView}>
                    <div className="launch-lens__viewport">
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
                    </div>
                    <p className="launch-lens__rail viewer-copy" aria-live="polite">
                        {railCopy}
                    </p>
                </div>
            </div>
        </main>
    );
}