import { useCallback, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y, PLACEHOLDER } from './placeholderCopy.js';
import { VIEWER_COPY } from './viewerCopy.js';

const FRAME_COUNT = 72;
const POSTER = '/images/Karie_360_01.jpg';
const imagePaths = buildImagePaths(FRAME_COUNT);

export function DemoPage() {
    const capable = supportsRotata();
    const [exploring, setExploring] = useState(false);
    const embed = isEmbedMode();

    const onExplore = useCallback(() => {
        setExploring(true);
    }, []);

    const rootClass = [
        'demo',
        'launch',
        exploring ? 'demo--exploring' : '',
        embed ? 'launch--embed' : ''
    ]
        .filter(Boolean)
        .join(' ');

    const deviceStyle = {
        ['--demo-rotata-enable-title' as string]: `"${VIEWER_COPY.enableTitle}"`,
        ['--demo-rotata-enable-sub' as string]: `"${VIEWER_COPY.enableSub}"`
    };

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            {!embed ? (
                <div className="launch-chrome launch__wireframe launch__secondary" aria-hidden="true">
                    <span className="launch-chrome__brand">{PLACEHOLDER.brand}</span>
                </div>
            ) : null}

            <section className="launch-stage" aria-labelledby="viewer-heading">
                <h1 id="viewer-heading" className="viewer-copy launch-stage__title">
                    {exploring ? VIEWER_COPY.hintActive : VIEWER_COPY.hintIdle}
                </h1>

                <div className="launch-stage__row">
                    <div className="launch-stage__main">
                        <div
                            className="launch-stage__viewer"
                            id="device-view"
                            style={deviceStyle}
                            aria-label={A11Y.deviceView}
                        >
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
                                    onLoadProgress={onExplore}
                                    onFirstDrag={onExplore}
                                />
                            ) : (
                                <img
                                    className="demo__fallback-image"
                                    src={POSTER}
                                    alt={VIEWER_COPY.posterAlt}
                                />
                            )}
                        </div>
                    </div>

                    {!embed ? (
                        <aside className="launch-stage__aside launch__wireframe launch__secondary" aria-hidden="true">
                            {PLACEHOLDER.aside.map((line) => (
                                <p key={line}>{line}</p>
                            ))}
                        </aside>
                    ) : null}
                </div>
            </section>

            {!embed ? (
                <p className="launch-proof viewer-copy">{VIEWER_COPY.hmNote}</p>
            ) : null}
        </main>
    );
}