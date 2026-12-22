import { DataSet, RegExpMatcher, englishDataset, englishRecommendedTransformers, pattern } from "obscenity";

const EXTRA_WORDS = ["whore", "nazi", "hitler", "kkk"];

const dataset = new DataSet<{ originalWord: string }>().addAll(englishDataset);
for (const word of EXTRA_WORDS) {
    dataset.addPhrase((phrase) => phrase.setMetadata({ originalWord: word }).addPattern(pattern`${word}`));
}

const matcher = new RegExpMatcher({
    ...dataset.build(),
    ...englishRecommendedTransformers,
});

const SEPARATORS = /[\s._\-]+/g;

export function isInappropriateUserName(userName: string): boolean {
    return matcher.hasMatch(userName) || matcher.hasMatch(userName.replace(SEPARATORS, ""));
}
