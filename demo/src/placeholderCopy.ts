import { LoremIpsum } from 'lorem-ipsum';

const lorem = new LoremIpsum({
    sentencesPerParagraph: { max: 3, min: 2 },
    wordsPerSentence: { max: 14, min: 5 }
});

/** Stable per session; wireframe font masks glyphs. */
const words = (count: number) => lorem.generateWords(count);
const sentence = () => lorem.generateSentences(1);
const sentences = (count: number) => lorem.generateSentences(count);

export const PLACEHOLDER = {
    brand: words(2),
    tagline: sentence(),
    nav: [words(2), words(2), words(3)] as const,
    navCta: words(3),
    kicker: words(5),
    headline: sentences(2),
    lede: sentences(3),
    bullets: [sentence(), sentence(), sentence()] as const,
    primaryCta: words(3),
    secondaryCta: words(3),
    finePrint: sentences(2),
    viewerAlt: words(4),
    viewerCaptionIdle: sentence(),
    viewerCaptionActive: sentence(),
    rotataEnable: words(4),
    stats: [
        { value: words(2), label: sentence() },
        { value: words(2), label: sentence() },
        { value: words(3), label: sentence() }
    ] as const,
    sectionHow: {
        title: words(4),
        lede: sentence(),
        cards: [
            { title: words(5), body: sentences(2) },
            { title: words(4), body: sentences(2) },
            { title: words(6), body: sentences(2) }
        ] as const
    },
    sectionAccess: {
        title: words(5),
        lede: sentence(),
        cards: [
            { title: words(4), body: sentences(2) },
            { title: words(5), body: sentences(2) }
        ] as const
    },
    sectionQuote: {
        title: words(5),
        quote: sentences(3),
        attribution: words(8)
    },
    footer: [sentences(1), sentences(1)] as const,
    shell: {
        liveLabel: words(2),
        mobileLabel: words(2),
        chassisLabel: words(4),
        chassisHint: sentence()
    }
} as const;

/** Real strings for assistive tech only (not styled as marketing copy). */
export const A11Y = {
    skipToViewer: 'Skip to 360 viewer',
    pageLabel: 'Product launch demo layout',
    navLabel: 'Section links',
    highlights: 'Highlight metrics',
    deviceView: '360 degree product view'
} as const;