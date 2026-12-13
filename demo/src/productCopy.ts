/** Storefront product rail copy (immersive demo — readable, not obfuscated). */
export const PRODUCT = {
    eyebrow: 'New',
    seriesTitle: 'Dosewell',
    name: 'Smart pill dispenser for home',
    lede: 'Organize weekly medications, get timely reminders, and reduce missed doses — choose the tier that matches your household.',
    fromPrice: 'From $79',
    finance: 'or $6.58/mo. for 12 mo.*',
    finishLabel: 'Finish',
    finishName: 'Porcelain White',
    finishes: [
        { id: 'porcelain', label: 'Porcelain White', selected: true },
        { id: 'slate', label: 'Soft Slate', selected: false },
        { id: 'sage', label: 'Quiet Sage', selected: false }
    ] as const,
    householdLabel: 'Household size',
    households: ['1 person', '2 people', '3–4 people', 'Care team + patient'] as const,
    selectedHousehold: '2 people',
    tiers: [
        {
            id: 'essential',
            name: 'Essential',
            tag: 'Tray + alarms',
            price: '$79',
            description:
                'Seven-day tray with audible and LED reminders on the device. Logs taken and missed slots locally for one week.',
            selected: false
        },
        {
            id: 'plus',
            name: 'Plus',
            tag: 'Connected',
            price: '$119',
            description:
                'Phone app schedules, push reminders, and missed-dose alerts. Optional caregiver notifications by text or email.',
            selected: true
        },
        {
            id: 'pro',
            name: 'Pro',
            tag: 'Guardrails',
            price: '$159',
            description:
                'Locked compartments until the due window, overdose safeguards for duplicate doses, and exportable adherence history.',
            selected: false
        }
    ] as const,
    ctaPrimary: 'Add to Bag',
    ctaSecondary: 'Compare models',
    specs: [
        {
            title: 'What ships',
            body: 'Dispenser base, labeled weekly trays, USB-C power adapter, and quick-start guide for your tier.'
        },
        {
            title: 'Safety',
            body: 'Plus & Pro flag early/late doses. Pro adds PIN lock and configurable duplicate-dose protection.'
        },
        {
            title: '360° on this page',
            body: 'Spin the dispenser to review buttons, tray layout, and countertop footprint.'
        }
    ] as const,
    delivery: 'Free delivery and 45-day returns on hardware kits.',
    ships: 'Ships in 1–2 business days.',
    footnote: '* Demo pricing only. Connected tiers require the Dosewell mobile app.'
} as const;
