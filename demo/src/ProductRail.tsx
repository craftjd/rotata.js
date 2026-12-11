import { A11Y } from './placeholderCopy.js';
import { PRODUCT } from './productCopy.js';

const selectedTier = PRODUCT.tiers.find((tier) => tier.selected) ?? PRODUCT.tiers[0];

/** Apple Store–style product column beside the 360° viewer (demo chrome only). */
export function ProductRail() {
    return (
        <aside className="immersive__story product-rail">
            <p className="product-rail__kicker">{PRODUCT.eyebrow}</p>
            <h2 className="product-rail__series">{PRODUCT.seriesTitle}</h2>

            <header className="product-rail__intro">
                <h3 className="product-rail__title">{PRODUCT.name}</h3>
                <p className="product-rail__lede">{PRODUCT.lede}</p>
            </header>

            <div className="product-rail__pricing">
                <p className="product-rail__price">{selectedTier.price}</p>
                <p className="product-rail__price-note">{PRODUCT.fromPrice}</p>
                <p className="product-rail__finance">{PRODUCT.finance}</p>
            </div>

            <section className="product-rail__block" aria-label={A11Y.productModel}>
                <p className="product-rail__label">Choose your model</p>
                <ul className="product-rail__tiers">
                    {PRODUCT.tiers.map((tier) => (
                        <li key={tier.id}>
                            <button
                                type="button"
                                className={[
                                    'product-rail__tier',
                                    tier.selected ? 'product-rail__tier--selected' : ''
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                                aria-pressed={tier.selected}
                            >
                                <span className="product-rail__tier-top">
                                    <span className="product-rail__tier-name">{tier.name}</span>
                                    <span className="product-rail__tier-badge">{tier.tag}</span>
                                </span>
                                <span className="product-rail__tier-price">{tier.price}</span>
                                <span className="product-rail__tier-desc">{tier.description}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="product-rail__block" aria-label={A11Y.productFinish}>
                <p className="product-rail__label">
                    {PRODUCT.colorwayLabel} — <span>{PRODUCT.colorwayName}</span>
                </p>
                <ul className="product-rail__swatches">
                    {PRODUCT.colorways.map((colorway) => (
                        <li key={colorway.id}>
                            <button
                                type="button"
                                className={[
                                    'product-rail__swatch',
                                    colorway.selected ? 'product-rail__swatch--selected' : ''
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                                aria-label={colorway.label}
                                aria-pressed={colorway.selected}
                            >
                                <span
                                    className={`product-rail__swatch-fill product-rail__swatch-fill--${colorway.id}`}
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="product-rail__block" aria-label={A11Y.productFit}>
                <p className="product-rail__label">{PRODUCT.fitLabel}</p>
                <ul className="product-rail__fits">
                    {PRODUCT.fits.map((fit) => (
                        <li key={fit}>
                            <button
                                type="button"
                                className={[
                                    'product-rail__fit',
                                    fit === PRODUCT.selectedFit ? 'product-rail__fit--selected' : ''
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                                aria-pressed={fit === PRODUCT.selectedFit}
                            >
                                {fit}
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <div className="product-rail__actions">
                <button type="button" className="product-rail__cta product-rail__cta--primary">
                    {PRODUCT.ctaPrimary}
                </button>
                <button type="button" className="product-rail__cta product-rail__cta--secondary">
                    {PRODUCT.ctaSecondary}
                </button>
            </div>

            <ul className="product-rail__highlights">
                {PRODUCT.specs.map((item) => (
                    <li key={item.title}>
                        <p className="product-rail__highlight-title">{item.title}</p>
                        <p className="product-rail__highlight-body">{item.body}</p>
                    </li>
                ))}
            </ul>

            <footer className="product-rail__fulfillment">
                <p>{PRODUCT.delivery}</p>
                <p>{PRODUCT.ships}</p>
                <p className="product-rail__footnote">{PRODUCT.footnote}</p>
            </footer>
        </aside>
    );
}
