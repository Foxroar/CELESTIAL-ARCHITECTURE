import { signReadings, readingSymbolism } from './sign-reading.js';
import { roles } from './pattern-reading.js';

// Original adaptations of reviewed caption passages. Missing second-series sources are
// deliberately absent; their signs retain the previously reviewed first-series material.
const additions = [
  ['Aries', 'SOnhsj9TjJw', '7:31–9:26; 11:19–12:40', 'agency and a worthwhile challenge',
    'A shared task starts feeling like a contest you have to win.',
    'Choose a small challenge against your own previous attempt instead of competing with another person.',
    'Did the challenge improve the work, or only raise the pressure?'],
  ['Taurus', 'ruj-Ev9lMkA', '6:12–8:24; 12:55–14:51', 'security and a dependable foundation',
    'You keep an arrangement mainly because changing it would feel unfamiliar.',
    'Name what makes a situation secure, then try one reversible change that preserves that support.',
    'Did the change threaten something important, or only something familiar?'],
  ['Gemini', 'z6Qkufd6lCs', '3:30–5:08; 13:31–14:37', 'curiosity, exchange and room to learn',
    'A new explanation arrives before you have checked what the first one helped you understand.',
    'Ask one genuine question, listen without preparing a reply, and summarize what you learned.',
    'What became clearer when you stayed with one question?'],
  ['Cancer', 'S0ndFUxfEtw', '4:40–6:47; 15:04–15:53', 'emotional safety and reciprocal care',
    'You are offering support while leaving your own need for support unspoken.',
    'Ask what care is welcome and name one form of support you would welcome in return.',
    'Did the exchange make room for both people’s needs?'],
  ['Leo', 'FEnlSTtiqJM', '4:49–8:20; 8:20–10:30', 'creative expression and reciprocal appreciation',
    'Giving more starts becoming a way to seek the recognition you have not asked for.',
    'Offer one sincere encouragement and state one form of appreciation that matters to you, without demanding a response.',
    'What felt generous, and what felt like an unspoken bargain?'],
  ['Virgo', 'sgQW8pRihCM', '8:19–11:16; 12:19–13:06', 'usefulness, craft and a workable standard',
    'Another round of analysis delays the small test that could answer the question.',
    'Define good enough for a small draft, test it once, and note one useful correction.',
    'What did a real attempt teach that another round of refinement could not?'],
  ['Libra', 'TsiZuU7lhKs', '6:07–8:49; 11:15–13:56', 'fairness and connection with an honest voice',
    'You agree to preserve the atmosphere while resentment begins to build.',
    'State a small disagreement early, explain your preference, and invite the other person’s view.',
    'Could a clear difference be part of a fair relationship?'],
  ['Scorpio', 'YOr1UXMAFYA', '9:28–14:16', 'trust, depth and a choice about vulnerability',
    'You keep searching for a hidden problem after the available evidence has run out.',
    'Separate an observation from your interpretation, ask one direct question, and leave room for an answer you did not predict.',
    'What supports your concern, and what would lead you to revise it?'],
  ['Sagittarius', 'SA3FzBC4-x0', '7:06–10:36; 14:22–17:36', 'meaning, exploration and freedom to revise a belief',
    'Enthusiasm for a lesson turns into pressure for someone else to adopt it.',
    'Share one idea as an invitation, ask for a counterexample, and let the other person decline.',
    'Did the conversation expand your perspective or only repeat it?'],
];

const advanced = Object.fromEntries(additions.map(([sign, videoId, passages, need, signal, practice, review]) => [sign, {
  need, signal, practice, review, sourceId: 'development-source-' + sign.toLowerCase(),
  source: { id: 'development-source-' + sign.toLowerCase(),
    label: 'Astro Finesse · ' + sign + ' Energy (2023)',
    url: 'https://www.youtube.com/watch?v=' + videoId,
    description: `Caption passages ${passages}. Original editorial adaptation about needs, possible costs and optional practice; not a psychological finding about the reader.`,
    creator: 'Astro Finesse', videoId, passages, evidenceType: 'interpretive-transcript' },
}]));

export const developmentSymbolism = [...readingSymbolism, ...Object.values(advanced).map(({ source }) => source)];

// Integration preserves the capability while changing its costly expression.
// These are original editorial possibilities, not promises of personal outcomes.
const integration = {
  Aries: ['initiative that can move forward while making room for feedback', 'Your courage can include listening. A pause can strengthen the action you choose.'],
  Taurus: ['stability that supports growth instead of requiring everything to stay familiar', 'You can keep what matters while changing how you protect it. Your foundation can support a new step.'],
  Gemini: ['curiosity that becomes clearer understanding and dependable follow-through', 'You can remain open to possibilities and still give one idea enough attention to become useful.'],
  Cancer: ['care that includes your own needs as well as another person’s', 'You can be caring without carrying everything. Asking for support can make connection more mutual.'],
  Leo: ['creative confidence and generosity with room for mutual appreciation', 'Your contribution can matter before anyone applauds. Giving can be generous without becoming a bargain for recognition.'],
  Virgo: ['discernment that produces useful work without demanding a flawless result', 'Your eye for improvement can help a real attempt grow. It does not have to prevent that attempt from existing.'],
  Libra: ['connection that makes room for honest preferences and fair boundaries', 'Your voice belongs in the balance too. A clear difference can deepen an agreement.'],
  Scorpio: ['depth and commitment that leave room for evidence, choice and trust', 'You can protect your boundaries while allowing new evidence to change an old expectation. Openness can be gradual and chosen.'],
  Sagittarius: ['conviction that stays curious and communicates with care', 'A belief can guide you without becoming the final answer. Your perspective can grow when another person sees differently.'],
  Capricorn: ['sustained progress that includes support, rest and a workable pace', 'You can take your commitments seriously without making productivity the measure of your worth. Support can strengthen what you build.'],
  Aquarius: ['independent thinking that becomes useful through human connection', 'Your different perspective can contribute more when it makes room for the people affected by it. Listening need not diminish originality.'],
  Pisces: ['compassion and imagination with boundaries and a tangible form', 'You can remain open-hearted without absorbing every responsibility. A small finished expression can give your imagination a place in daily life.'],
};

export function developTheme(theme, sources) {
  const byId = new Map(sources.map((source) => [source.id, source]));
  const candidates = theme.evidenceReferences.map((id) => byId.get(id)).filter((fact) =>
    fact?.kind === 'calculated' && signReadings[fact.sign] &&
    fact.id !== byId.get(theme.focusId)?.derivedFrom &&
    !(theme.houseEvidence && fact.id === 'ascendant') &&
    (fact.body || fact.derivedFrom || fact.kind === 'angle' || fact.id.includes('ascendant') || fact.id.includes('midheaven') || fact.number));
  // Use the theme's actual cited endpoints. No element-based compatibility or inferred dominance.
  const seen = new Set();
  const development = candidates.filter(({ id, person, sign }) => {
    const key = (person ?? '') + sign;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 2).flatMap((fact) => {
    const previous = signReadings[fact.sign];
    const lens = advanced[fact.sign] ?? {
      need: "this symbolic possibility: " + previous.gift, signal: previous.shadow, practice: previous.practice,
      review: previous.reflection, sourceId: previous.sourceId,
    };
    if (byId.get(lens.sourceId)?.kind !== 'symbolism') return [];
    const functionName = roles[fact.body] ?? (fact.number ? 'this area of life' :
      fact.id === 'descendant' ? 'reciprocity in a partnership' :
      fact.id === 'imum-coeli' ? 'your private foundations' : 'how you meet this situation');
    const [benefit, insight] = integration[fact.sign];
    return [{ label: fact.label, factId: fact.id, sourceId: lens.sourceId,
      need: `For ${functionName}, consider ${lens.need}`,
      signal: lens.signal, practice: lens.practice, review: lens.review,
      benefit: `For ${functionName}, integration may support ${benefit}.`, insight }];
  });
  return development.length ? {
    ...theme, development,
    evidenceReferences: [...new Set([...theme.evidenceReferences, ...development.map(({ sourceId }) => sourceId)])],
  } : theme;
}
