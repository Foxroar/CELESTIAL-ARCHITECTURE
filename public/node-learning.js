// The reading supplies the interpretation. This bridge only resolves its cited
// axis against the active chart and labels the two ends for display.
export const nodeAxisId = 'mean-lunar-node-axis';
export const nodeEnds = [
  { key: 'north', glyph: '☊', label: 'North Node' },
  { key: 'south', glyph: '☋', label: 'South Node' },
];

export function nodeLearningEvidence(chart, result) {
  if (chart?.birthTimeKnown !== true || result?.status !== 'ready') return null;
  const axis = chart.facts.find(fact => fact.id === nodeAxisId && fact.kind === 'node-axis');
  const { themes, sourceReferences } = result.reading;
  const theme = themes.find(item => item.focusId === nodeAxisId);
  const cited = id => theme?.evidenceReferences.includes(id) && sourceReferences.find(item => item.id === id);
  const source = cited(nodeAxisId), tradition = cited('traditional-mean-node-axis');
  if (!axis || source?.kind !== 'calculated' || tradition?.kind !== 'symbolism') return null;
  const endpoints = [];
  for (const {key, glyph, label} of nodeEnds) {
    const point = axis[key], measured = source[key];
    if (!point?.sign || !measured || !Number.isFinite(point.longitude) ||
        point.longitude < 0 || point.longitude >= 360 || !Number.isFinite(point.degree) ||
        point.degree < 0 || point.degree >= 30 || point.longitude !== measured.longitude ||
        point.sign !== measured.sign || point.degree !== measured.degree) return null;
    const house = chart.houseSystem === 'Whole Sign' && point.houseId === 'house-' + point.house &&
      chart.facts.find(f => f.kind === 'house' && f.id === point.houseId &&
        f.sign === point.sign && f.number === point.house);
    const verifiedHouse = house && cited(house.id);
    const minutes = Math.floor(point.degree * 60);
    endpoints.push(glyph + ' ' + label + ' in ' + point.sign + ' · ' + Math.floor(minutes / 60) +
      '°' + String(minutes % 60).padStart(2, '0') + '′' +
      (verifiedHouse?.kind === 'calculated' && verifiedHouse.sign === point.sign &&
       verifiedHouse.number === point.house ? ' · House ' + point.house : ''));
  }
  if (Math.abs(Math.abs(axis.north.longitude - axis.south.longitude) - 180) > 1e-8) return null;
  return { id: axis.id, endpoints, convention: tradition.description };
}
