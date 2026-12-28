// Only presentation metadata is fixed. Both positions must come from the active chart.
export const anglePairs = [
  { title: 'Local horizon · ASC–DSC', ids: ['ascendant', 'descendant'], labels: ['ASC', 'DSC'],
    fact: 'The Ascendant is where the ecliptic meets the eastern horizon. The Descendant is the point opposite it on the western horizon.',
    tradition: 'The Ascendant can describe how you enter an exchange. The Descendant can suggest how you make room for another person to shape it.',
    example: 'Imagine introducing yourself to a new duet partner. Offering the first tune may give you a way in. Letting your partner choose the tempo could turn your opening move into something you make together.' },
  { title: 'Local meridian · MC–IC', ids: ['midheaven', 'imum-coeli'], labels: ['MC', 'IC'],
    fact: 'The Midheaven marks the upper meridian crossing of the ecliptic. The Imum Coeli marks the opposite, lower crossing.',
    tradition: 'The Midheaven can describe the work you feel ready to stand behind in public. The Imum Coeli can suggest what helps you feel rooted in private.',
    example: 'Imagine leading a neighborhood rehearsal. Out front, you might take responsibility for a difficult cue. Later, playing a favorite tune alone might help you set the public role down. Both experiences can matter even if nobody hears the second one.' },
];
export const anglePairFor = id => anglePairs.find(pair => pair.ids.includes(id));

export function angleLearningEvidence(chart, result) {
  const evidence = new Map();
  if (chart?.birthTimeKnown !== true || (chart.timePrecision && chart.timePrecision !== 'exact') || result?.status !== 'ready') return evidence;
  const { themes, sourceReferences } = result.reading;
  if (!sourceReferences.some(f => f.id === 'traditional-angles' && f.kind === 'symbolism')) return evidence;
  for (const pair of anglePairs) {
    const points = pair.ids.map(id => chart.facts.find(f => f.id === id && f.kind === 'angle'));
    const valid = points.every((p, i) => {
      const src = sourceReferences.find(f => f.id === pair.ids[i] && f.kind === 'calculated');
      const theme = themes.find(t => t.focusId === pair.ids[i]);
      return p?.requiresBirthTime === true && Number.isFinite(p.longitude) && p.longitude >= 0 && p.longitude < 360 &&
        p.degree === p.longitude % 30 && src?.longitude === p.longitude && src.degree === p.degree &&
        src.sign === p.sign && src.derivedFrom === p.derivedFrom && theme?.axisEvidence &&
        theme.evidenceReferences.includes(p.id) && theme.evidenceReferences.includes('traditional-angles') &&
        (!i || theme.evidenceReferences.includes(pair.ids[0]));
    });
    if (!valid || points[0].derivedFrom || points[1].derivedFrom !== pair.ids[0] ||
        Math.abs(Math.abs(points[0].longitude - points[1].longitude) - 180) > 1e-8) continue;
    const markers = points.map((p,i) => ({ longitude: p.longitude, glyph: pair.labels[i] }));
    const endpoints = points.map((p,i) => {
      const minutes = Math.floor(p.degree * 60);
      return pair.labels[i] + ' · ' + p.label + ' · ' + Math.floor(minutes / 60) + '°' + String(minutes % 60).padStart(2,'0') + '′';
    });
    for (const id of pair.ids) evidence.set(id, { id, markers, endpoints, convention: pair.tradition });
  }
  return evidence;
}
