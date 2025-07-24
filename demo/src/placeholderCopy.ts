import { LoremIpsum } from 'lorem-ipsum';

const lorem = new LoremIpsum({
    sentencesPerParagraph: { max: 2, min: 1 },
    wordsPerSentence: { max: 10, min: 4 }
});

const words = (n: number) => lorem.generateWords(n);

/** Obfuscated product marketing filler only. */
export const PLACEHOLDER = {
    brand: words(2),
    kicker: words(6),
    title: words(4),
    price: words(2),
    highlights: [words(2), words(2), words(2), words(2)] as const
} as const;

export const A11Y = {
    skipToViewer: 'Skip to 360 viewer',
    pageLabel: 'Product launch demo',
    deviceView: '360 degree product view',
    previewToolbar: 'Preview viewport'
} as const;