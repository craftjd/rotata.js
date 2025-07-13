import { useCallback, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';
import { isEmbedMode } from './embed.js';
import { A11Y, PLACEHOLDER } from './placeholderCopy.js';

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
        'placeholder-mask',
        exploring ? 'demo--exploring' : '',
        embed ? 'launch--embed' : ''
    ]
        .filter(Boolean)
        .join(' ');

    const deviceStyle = {
        ['--demo-rotata-enable' as string]: `"${PLACEHOLDER.rotataEnable}"`
    };

    return (
        <main className={rootClass} id="top" aria-label={A11Y.pageLabel}>
            <a className="launch__skip" href="#device-view">
                {A11Y.skipToViewer}
            </a>

            <header className="launch-header launch__secondary">
                <div className="launch-header__brand">
                    <span className="launch-header__logo">{PLACEHOLDER.brand}</span>
                    <span className="launch-header__tag">{PLACEHOLDER.tagline}</span>
                </div>
                <nav className="launch-header__nav" aria-label={A11Y.navLabel}>
                    <a href="#how">{PLACEHOLDER.nav[0]}</a>
                    <a href="#access">{PLACEHOLDER.nav[1]}</a>
                    <a href="#caregivers">{PLACEHOLDER.nav[2]}</a>
                </nav>
                <button type="button" className="launch-header__cta">
                    {PLACEHOLDER.navCta}
                </button>
            </header>

            <section className="launch-hero" aria-labelledby="hero-heading">
                <div className="launch-hero__copy launch__secondary">
                    <p className="launch-kicker">{PLACEHOLDER.kicker}</p>
                    <h1 className="launch-headline" id="hero-heading">
                        {PLACEHOLDER.headline}
                    </h1>
                    <p className="launch-lede">{PLACEHOLDER.lede}</p>
                    <ul className="launch-bullets">
                        {PLACEHOLDER.bullets.map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                    <div className="launch-hero__actions">
                        <button type="button" className="launch-btn launch-btn--primary">
                            {PLACEHOLDER.primaryCta}
                        </button>
                        <button type="button" className="launch-btn launch-btn--ghost">
                            {PLACEHOLDER.secondaryCta}
                        </button>
                    </div>
                    <p className="launch-hero__fine">{PLACEHOLDER.finePrint}</p>
                </div>

                <div className="launch-hero__visual">
                    <div
                        className="launch-hero__device"
                        id="device-view"
                        style={deviceStyle}
                        aria-label={A11Y.deviceView}
                    >
                        {!capable ? (
                            <p className="demo__fallback">{PLACEHOLDER.viewerCaptionIdle}</p>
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
                                posterAlt={PLACEHOLDER.viewerAlt}
                                onLoadProgress={onExplore}
                                onFirstDrag={onExplore}
                            />
                        ) : (
                            <img
                                className="demo__fallback-image"
                                src={POSTER}
                                alt={PLACEHOLDER.viewerAlt}
                            />
                        )}
                    </div>
                    <p className="launch-hero__device-caption">
                        {exploring ? PLACEHOLDER.viewerCaptionActive : PLACEHOLDER.viewerCaptionIdle}
                    </p>
                </div>
            </section>

            <div className="launch-stats launch__secondary" aria-label={A11Y.highlights}>
                {PLACEHOLDER.stats.map((stat) => (
                    <div className="launch-stat" key={stat.label}>
                        <strong>{stat.value}</strong>
                        <span>{stat.label}</span>
                    </div>
                ))}
            </div>

            <section className="launch-section launch__secondary" id="how" aria-labelledby="how-heading">
                <h2 className="launch-section__title" id="how-heading">
                    {PLACEHOLDER.sectionHow.title}
                </h2>
                <p className="launch-section__lede">{PLACEHOLDER.sectionHow.lede}</p>
                <div className="launch-grid launch-grid--3">
                    {PLACEHOLDER.sectionHow.cards.map((card) => (
                        <article className="launch-card" key={card.title}>
                            <h3>{card.title}</h3>
                            <p>{card.body}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section
                className="launch-section launch-section--band launch__secondary"
                id="access"
                aria-labelledby="access-heading"
            >
                <h2 className="launch-section__title" id="access-heading">
                    {PLACEHOLDER.sectionAccess.title}
                </h2>
                <p className="launch-section__lede">{PLACEHOLDER.sectionAccess.lede}</p>
                <div className="launch-grid launch-grid--2">
                    {PLACEHOLDER.sectionAccess.cards.map((card) => (
                        <article className="launch-card" key={card.title}>
                            <h3>{card.title}</h3>
                            <p>{card.body}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="launch-section launch__secondary" id="caregivers" aria-labelledby="care-heading">
                <h2 className="launch-section__title" id="care-heading">
                    {PLACEHOLDER.sectionQuote.title}
                </h2>
                <blockquote className="launch-quote">
                    <p>{PLACEHOLDER.sectionQuote.quote}</p>
                    <footer>{PLACEHOLDER.sectionQuote.attribution}</footer>
                </blockquote>
            </section>

            <footer className="launch-footer launch__secondary">
                {PLACEHOLDER.footer.map((line) => (
                    <p key={line}>{line}</p>
                ))}
            </footer>
        </main>
    );
}