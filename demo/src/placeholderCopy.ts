import { LoremIpsum } from 'lorem-ipsum';

const lorem = new LoremIpsum({
    sentencesPerParagraph: { max: 2, min: 1 },
    wordsPerSentence: { max: 10, min: 4 }
});

const words = (n: number) => lorem.generateWords(n);
const sentence = () => lorem.generateSentences(1);

/** Obfuscated healthcare marketing filler only. */
export const PLACEHOLDER = {
    brand: words(2),
    title: words(5),
    price: words(2),
    aside: [sentence(), sentence()] as const
} as const;

export const A11Y = {
    skipToViewer: 'Skip to 360 viewer',
    pageLabel: 'Product launch demo',
    deviceView: '360 degree product view',
    previewToolbar: 'Preview viewport'
} as const;