import { useEffect, useState } from 'react';
import { DemoPage } from './DemoPage.js';
import { embedUrl } from './embed.js';
import { A11Y } from './placeholderCopy.js';
import { VIEWER_COPY } from './viewerCopy.js';
import { DESKTOP_QUERY, useMediaQuery } from './useMediaQuery.js';

type PreviewMode = 'live' | 'mobile';

export function DemoShell() {
    const isDesktop = useMediaQuery(DESKTOP_QUERY);
    const [mode, setMode] = useState<PreviewMode>('live');

    useEffect(() => {
        const on = isDesktop && mode === 'mobile';
        document.documentElement.classList.toggle('launch-root--device-preview', on);
        return () => document.documentElement.classList.remove('launch-root--device-preview');
    }, [isDesktop, mode]);

    if (!isDesktop) {
        return <DemoPage />;
    }

    const shellClass = ['demo-shell', mode === 'mobile' ? 'demo-shell--device' : ''].filter(Boolean).join(' ');

    return (
        <div className={shellClass}>
            {mode === 'live' ? <DemoPage /> : null}

            {mode === 'mobile' ? (
                <div className="device-chassis" aria-label={A11Y.previewToolbar}>
                    <div className="device-chassis__bezel">
                        <div className="device-chassis__sensor" aria-hidden="true" />
                        <iframe
                            className="device-chassis__screen"
                            title={VIEWER_COPY.shellPhone}
                            src={embedUrl()}
                        />
                    </div>
                </div>
            ) : null}

            <div className="demo-shell__dock" role="toolbar" aria-label={A11Y.previewToolbar}>
                <div className="demo-shell__modes" role="radiogroup" aria-label={A11Y.previewToolbar}>
                    <ModeButton active={mode === 'live'} onClick={() => setMode('live')}>
                        {VIEWER_COPY.shellFull}
                    </ModeButton>
                    <ModeButton active={mode === 'mobile'} onClick={() => setMode('mobile')}>
                        {VIEWER_COPY.shellPhone}
                    </ModeButton>
                </div>
            </div>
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
            {children}
        </button>
    );
}