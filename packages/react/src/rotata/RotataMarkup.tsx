import type { CSSProperties } from 'react';
import { RotataHintIcon } from './RotataHintIcon.js';
import type { RotataMarkupProps } from './types.js';

const ROOT_CLASS = 'rotata';

export function RotataMarkup({
    rootRef,
    chrome,
    className,
    id,
    posterSrc,
    posterAlt = ''
}: RotataMarkupProps) {
    const rootClass = [ROOT_CLASS, className].filter(Boolean).join(' ');

    const enableStyle: CSSProperties | undefined = chrome.enableVisible
        ? undefined
        : { display: 'none' };

    const posterStyle: CSSProperties | undefined = chrome.posterVisible
        ? undefined
        : { visibility: 'hidden' };

    const progressStyle: CSSProperties = {
        opacity: chrome.progressVisible ? 1 : 0,
        display: chrome.progressVisible ? 'block' : 'none'
    };

    const hintStyle: CSSProperties = {
        opacity: chrome.hintOpacity
    };

    return (
        <div
            ref={rootRef}
            id={id}
            className={rootClass}
            data-rotata
            data-rotata-status={chrome.status}
        >
            <div className="rotata__stage">
                {posterSrc ? (
                    <img
                        className="rotata__poster"
                        decoding="async"
                        src={posterSrc}
                        alt={posterAlt}
                        style={posterStyle}
                    />
                ) : null}
                <div className="rotata__images" />
                <div className="rotata__images-large" aria-hidden="true" />
                <canvas className="rotata__canvas" aria-hidden={chrome.canvasAriaHidden} />
                <button
                    type="button"
                    className="rotata__toggler"
                    aria-label="Click to load and enable 360 view"
                />
                <div className="rotata__overlay">
                    <div className="rotata__hint" style={hintStyle}>
                        <RotataHintIcon />
                    </div>
                    <div className="rotata__enable" style={enableStyle}>
                        <p className="rotata__enable-label">Click to enable</p>
                    </div>
                    <p className="rotata__loading-label" hidden={!chrome.loadingLabelVisible}>
                        Loading…
                    </p>
                    <div
                        className="rotata__progress"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={chrome.progressPercent}
                        style={progressStyle}
                    >
                        <div
                            className="rotata__progress-bar"
                            style={{ width: `${chrome.progressPercent}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}