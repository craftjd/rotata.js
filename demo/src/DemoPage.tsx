import { useCallback, useState } from 'react';
import { Rotata, supportsRotata } from '@rotata/react';
import { buildImagePaths } from './buildImagePaths.js';

const FRAME_COUNT = 72;
const POSTER = '/images/Karie_360_01.jpg';
const imagePaths = buildImagePaths(FRAME_COUNT);

export function DemoPage() {
    const capable = supportsRotata();
    const [viewerEngaged, setViewerEngaged] = useState(false);

    const engageViewer = useCallback(() => {
        setViewerEngaged(true);
    }, []);

    const mainClass = ['demo', 'product-page', viewerEngaged ? 'demo--viewer-engaged' : '']
        .filter(Boolean)
        .join(' ');

    return (
        <main className={mainClass}>
            <header className="store-nav demo__deemphasize">
                <span className="store-nav__brand">Kaire Studio</span>
                <nav className="store-nav__links" aria-label="Store">
                    <a href="#women">Women</a>
                    <a href="#new">New</a>
                    <a href="#sale">Sale</a>
                </nav>
                <button type="button" className="store-nav__bag" aria-label="Bag, 2 items">
                    Bag <span className="store-nav__bag-count">2</span>
                </button>
            </header>

            <div className="product-layout">
                <section
                    className="product-layout__media"
                    aria-label="360° product gallery"
                >
                    {!capable ? (
                        <p className="demo__fallback">
                            Your browser is too old for this demo. You can still view the product photo
                            below.
                        </p>
                    ) : null}

                    {capable ? (
                        <Rotata
                            id="rotata"
                            className="demo__rotata"
                            imagePaths={imagePaths}
                            images={FRAME_COUNT}
                            sensitivity={8}
                            requireClickToLoad
                            prefetchCount={12}
                            posterSrc={POSTER}
                            posterAlt="Kaire slip dress — front preview"
                            onLoadProgress={engageViewer}
                            onFirstDrag={engageViewer}
                        />
                    ) : (
                        <img
                            className="demo__fallback-image"
                            src={POSTER}
                            alt="Kaire slip dress"
                        />
                    )}
                    <p className="product-layout__hint demo__deemphasize">
                        Click the product to load frames, then drag to spin.
                    </p>
                </section>

                <div className="product-layout__info demo__deemphasize">
                    <p className="product-eyebrow">New arrival</p>
                    <h1 className="product-title">Kaire midi slip dress</h1>
                    <p className="product-price">
                        <span className="product-price__current">$148</span>
                        <span className="product-price__compare">$185</span>
                    </p>
                    <p className="product-copy">
                        Bias-cut satin with adjustable straps and a fluid drape. The rotata viewer above
                        is the embed you ship in PDP — the rest of this page is demo chrome.
                    </p>

                    <fieldset className="product-option">
                        <legend>Size</legend>
                        <div className="product-option__choices">
                            {['XS', 'S', 'M', 'L'].map((size) => (
                                <button key={size} type="button" className="product-chip">
                                    {size}
                                </button>
                            ))}
                        </div>
                    </fieldset>

                    <fieldset className="product-option">
                        <legend>Color</legend>
                        <div className="product-option__choices">
                            <button type="button" className="product-chip product-chip--active">
                                Champagne
                            </button>
                            <button type="button" className="product-chip">
                                Noir
                            </button>
                        </div>
                    </fieldset>

                    <button type="button" className="product-cta">
                        Add to bag
                    </button>
                    <ul className="product-perks">
                        <li>Free shipping over $100</li>
                        <li>30-day returns</li>
                        <li>Ships in 2–4 business days</li>
                    </ul>
                </div>
            </div>

            <section className="product-details demo__deemphasize" aria-labelledby="details-heading">
                <h2 id="details-heading">Details &amp; fit</h2>
                <dl className="product-details__grid">
                    <div>
                        <dt>Fabric</dt>
                        <dd>78% acetate, 22% silk</dd>
                    </div>
                    <div>
                        <dt>Care</dt>
                        <dd>Dry clean only</dd>
                    </div>
                    <div>
                        <dt>Length</dt>
                        <dd>Midi — hits mid-calf on 5&apos;8&quot; model</dd>
                    </div>
                    <div>
                        <dt>Model</dt>
                        <dd>5&apos;10&quot;, wearing size S</dd>
                    </div>
                </dl>
            </section>

            <section className="product-reviews demo__deemphasize" aria-labelledby="reviews-heading">
                <h2 id="reviews-heading">Reviews</h2>
                <article className="review">
                    <p className="review__stars" aria-label="5 out of 5 stars">
                        ★★★★★
                    </p>
                    <p className="review__title">Exactly like the photos</p>
                    <p className="review__body">
                        Being able to spin the dress before buying made the difference — no surprises on
                        the drape.
                    </p>
                </article>
            </section>

            <footer className="store-footer demo__deemphasize">
                <p>Demo storefront — powered by rotata.js</p>
            </footer>
        </main>
    );
}