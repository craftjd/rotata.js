/** Readable copy for rotata UX and reviewer-facing hints (system UI). */
export const VIEWER_COPY = {
    enable: 'Tap or click the photo to open the 360° view',
    loading: 'Getting your view ready',
    posterAlt: 'Product preview — front',
    hintIdle: '360° viewer library for product pages',
    hintActive: 'Drag left or right to turn the product',
    hmNote: 'rotata.js · @rotata/react · npm run ci:full',
    bandLabel: 'Demo',
    badgeReady: '360° view',
    enterLive: 'Open live interactive product view',
    exitLive: 'Back to demo overview',
    a11yMarketing: 'Demo overview. Open the product image to enter the live interactive view.',
    preludeLead: 'Ship a white-background 360° embed without fighting the DOM.',
    preludePoints: [
        'Monorepo: core + React + Vitest',
        'CI-ready: npm run ci:full',
        'Pointer-first UX with progressive load'
    ] as const,
    preludeHint: 'Open interactive view',
    shellFull: 'Full width',
    shellPhone: 'Phone width'
} as const;