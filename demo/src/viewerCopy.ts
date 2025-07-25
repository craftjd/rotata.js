/** Readable copy for rotata UX and reviewer-facing hints (system UI). */
export const VIEWER_COPY = {
    enable: 'Tap or click the photo to open the 360° view',
    loading: 'Getting your view ready',
    posterAlt: 'Footwear product render on white — front three-quarter view',
    hintIdle: '360° viewer library for product pages',
    hintActive: 'Drag left or right to turn the product',
    hmNote: 'rotata.js · @rotata/react · npm run ci:full',
    bandLabel: 'Demo',
    badgeReady: '360° view',
    enterLive: 'Open live interactive product view',
    exitLive: 'Back to demo overview',
    a11yMarketing: 'Demo overview. Open the product image to enter the live interactive view.',
    preludeTitle: 'rotata.js',
    preludeSubtitle: '360° viewer library for product pages',
    preludeTags: ['TypeScript', 'React', 'Vitest'] as const,
    preludeDescription:
        'A headless 360° viewer with a React wrapper, progressive frame loading, and a monorepo wired for npm run ci:full — built for white-background product photography.',
    preludeBrags: [
        '<Rotata /> is ~6.4 KB minified (~2 KB gzipped) — markup included, no SaaS embed script',
        'Canvas rendering with prefetch control — you host assets, no per-spin vendor lock-in',
        'Pointer-first UX with progressive load; core + React covered by Vitest in CI'
    ] as const,
    preludeHint: 'Open interactive view',
    shellFull: 'Full width',
    shellPhone: 'Phone',
    footerName: 'Joel Duke',
    footerRole: 'Full stack developer',
    footerLocation: 'Alberta, Canada',
    footerLinkedIn: 'https://www.linkedin.com/in/dukejoel',
    footerLinkedInLabel: 'LinkedIn profile'
} as const;