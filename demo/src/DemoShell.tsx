import { useState } from 'react';
import { DemoPage } from './DemoPage.js';
import { embedUrl } from './embed.js';
import { PLACEHOLDER } from './placeholderCopy.js';
import { DESKTOP_QUERY, useMediaQuery } from './useMediaQuery.js';

type PreviewMode = 'live' | 'mobile';

export function DemoShell() {
    const isDesktop = useMediaQuery(DESKTOP_QUERY);
    const [mode, setMode] = useState<PreviewMode>('live');

    if (!isDesktop) {
        return <DemoPage />;
    }

    return (
        <div className="demo-shell">
            <div className="demo-shell__bar" role="toolbar" aria-label={PLACEHOLDER.shell.chassisLabel}>
                <div className="demo-shell__modes" role="radiogroup" aria-label={PLACEHOLDER.shell.chassisLabel}>
                    <ModeButton active={mode === 'live'} onClick={() => setMode('live')}>
                        {PLACEHOLDER.shell.liveLabel}
                    </ModeButton>
                    <ModeButton active={mode === 'mobile'} onClick={() => setMode('mobile')}>
                        {PLACEHOLDER.shell.mobileLabel}
                    </ModeButton>
                </div>
                <p className="demo-shell__hint placeholder-mask">{PLACEHOLDER.shell.chassisHint}</p>
            </div>

            {mode === 'live' ? (
                <DemoPage />
            ) : (
                <div className="device-chassis" aria-label={PLACEHOLDER.shell.chassisLabel}>
                    <div className="device-chassis__bezel">
                        <div className="device-chassis__sensor" aria-hidden="true" />
                        <iframe
                            className="device-chassis__screen"
                            title={PLACEHOLDER.shell.mobileLabel}
                            src={embedUrl()}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function ModeButton({
    active,
    onClick,
    children
}: {
    active: boolean;
    onClick: () => void;
    children: string;
}) {
    return (
        <button
            type="button"
            className={['demo-shell__mode', active ? 'demo-shell__mode--active' : ''].filter(Boolean).join(' ')}
            role="radio"
            aria-checked={active}
            onClick={onClick}
        >
            <span className="placeholder-mask">{children}</span>
        </button>
    );
}