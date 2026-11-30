import { RotataHintIcon } from './RotataHintIcon.js';
import type { RotataMarkupProps } from './types.js';

const ROOT_CLASS = 'rotata';

/** BEM shell expected by createRotata. Chrome visibility comes from .rotata--* on this root. */
export function RotataMarkup({ rootRef, className, id, posterSrc, posterAlt = '' }: RotataMarkupProps) {
    const rootClass = [ROOT_CLASS, className].filter(Boolean).join(' ');

    return (
        <div ref={rootRef} id={id} className={rootClass} data-rotata>
            <div className="rotata__stage">
                {posterSrc ? (
                    <img className="rotata__poster" decoding="async" src={posterSrc} alt={posterAlt} />
                ) : null}
                <div className="rotata__images" />
                <div className="rotata__images-large" aria-hidden="true" />
                <canvas className="rotata__canvas" aria-hidden="true" />
                <button
                    type="button"
                    className="rotata__toggler"
                    aria-label="Click to load and enable 360 view"
                />
                <div className="rotata__overlay">
                    <div className="rotata__hint">
                        <RotataHintIcon />
                    </div>
                    <div className="rotata__enable">
                        <span className="rotata__enable-pill">Click to enable</span>
                    </div>
                    <div className="rotata__load" aria-busy="true">
                        <p className="rotata__load-value" aria-live="polite">
                            0%
                        </p>
                        <div
                            className="rotata__progress"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={0}
                        >
                            <div className="rotata__progress-bar" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
