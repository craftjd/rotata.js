/** Storefront product rail copy (immersive demo — readable, not obfuscated). */
export const PRODUCT = {
    eyebrow: 'New',
    seriesTitle: 'Karie Smart Insole',
    name: 'Recovery sensor for everyday runners',
    lede: 'A physical insole you slip into your shoes — pick wired or wireless tiers for the features you need.',
    fromPrice: 'From $89',
    finance: 'or $7.42/mo. for 12 mo.*',
    colorwayLabel: 'Colorway',
    colorwayName: 'Meadow Mist',
    colorways: [
        { id: 'mist', label: 'Meadow Mist', selected: true },
        { id: 'forest', label: 'Forest Pulse', selected: false },
        { id: 'charcoal', label: 'Charcoal', selected: false }
    ] as const,
    fitLabel: 'Insole fit',
    fits: ['Women’s 6–8', 'Women’s 8.5–10', 'Men’s 8–10', 'Men’s 10.5–12'] as const,
    selectedFit: 'Women’s 8.5–10',
    tiers: [
        {
            id: 'essential',
            name: 'Essential',
            tag: 'Wired',
            price: '$89',
            description: 'USB-C sync. Daily step count, stance balance, and 7-day history in the app.',
            selected: false
        },
        {
            id: 'plus',
            name: 'Plus',
            tag: 'Wireless',
            price: '$129',
            description:
                'Bluetooth LE to your phone. Live cadence, arch load alerts, and automatic run detection.',
            selected: true
        },
        {
            id: 'pro',
            name: 'Pro',
            tag: 'Wireless +',
            price: '$169',
            description:
                'Wireless mesh, pressure maps, charging case, and coach-ready export for your physio.',
            selected: false
        }
    ] as const,
    ctaPrimary: 'Add to Bag',
    ctaSecondary: 'Compare models',
    specs: [
        {
            title: 'What ships',
            body: 'Pair of insoles, USB-C cable (Essential) or charging case (Pro), quick-start card.'
        },
        { title: 'Battery', body: 'Plus & Pro: up to 5 days per charge. Pro case adds two full recharges.' },
        { title: '360° on this page', body: 'Drag the product view to inspect the shell and flex grooves.' }
    ] as const,
    delivery: 'Free delivery and 45-day returns on physical kits.',
    ships: 'Ships in 1–2 business days from Calgary.',
    footnote: '* Demo pricing only. Wireless models require the Karie mobile app.'
} as const;
