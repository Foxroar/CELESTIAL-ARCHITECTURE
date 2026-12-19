import { planetDefinitions, signDefinitions, houseDefinitions } from './placement-definitions.js';

const everyday = { Sun: 'sense of purpose', Moon: 'emotional needs', Mercury: 'way of communicating', Venus: 'affection and values', Mars: 'initiative and boundaries', Jupiter: 'hopes and larger perspective', Saturn: 'limits and commitments', Uranus: 'need for independence', Neptune: 'imagination and ideals', Pluto: 'relationship to trust and control', Ascendant: 'way of approaching people', Midheaven: 'public responsibilities' };
const functions = { Ascendant: 'approach and self-presentation', Midheaven: 'public direction and responsibility' };
const functionOf = (body) => planetDefinitions[body]?.[1] ?? functions[body] ?? body;
const interaction = {
  conjunction: ['join closely', 'give a shared impulse a recognizable form', 'assume similar responses mean identical needs', 'name each person’s intention before moving together'],
  sextile: ['offer one another an opening', 'turn complementary approaches into a practical collaboration', 'leave a possibility unused because neither person makes an invitation', 'make a specific invitation and allow a real choice'],
  square: ['make competing demands', 'bring a neglected difference into conscious negotiation', 'turn different needs into a contest over whose response is legitimate', 'give each concern its own hearing before agreeing on the next step'],
  trine: ['cooperate readily', 'offer a familiar route into support and understanding', 'repeat a comfortable response without checking whether it still fits', 'use the ease to make a new or quieter preference discussable'],
  opposition: ['form distinct poles of an exchange', 'make room for a perspective either person might otherwise miss', 'assign one role permanently to each person', 'allow both people to express both sides instead of defending fixed positions'],
};

// Original editorial synthesis of the validated comparison, with explicit supporting facts.
// It does not calculate a composite chart, infer hidden intentions, or rank compatibility.
export function buildSynastryReading(comparison) {
  const { profiles, aspects, overlays, highlights, result } = comparison;
  if (result.status !== 'ready') return null;
  const points = new Map(profiles.flatMap(({ points }) => points).map((point) => [point.id, point]));
  const houses = new Map(profiles.flatMap(({ houses }) => houses).map((house) => [house.id, house]));
  const supported = aspects.filter((aspect) => interaction[aspect.type] && aspect.pointIds.every((id) => points.has(id)) &&
    result.reading.themes.some(({ focusId }) => focusId === aspect.id));
  const chosen = highlights.map((id) => supported.find((aspect) => aspect.id === id)).filter(Boolean);
  if (!chosen.length) chosen.push(...supported.slice(0, 1));
  if (!chosen.length) return null;
  const paragraphs = [];
  const sources = [];
  const summaries = [];
  chosen.forEach((aspect, index) => {
    const [a,b] = aspect.pointIds.map((id) => points.get(id));
    const [fa,fb] = aspect.bodies.map(functionOf);
    const [movement, resource, cost, direction] = interaction[aspect.type];
    const styleA = signDefinitions[a.sign]?.[3] ?? a.sign;
    const styleB = signDefinitions[b.sign]?.[3] ?? b.sign;
    paragraphs.push(`${index ? 'Another part of this exchange is ' : 'The opening thread is '}${aspect.label} (${aspect.orb.toFixed(2)}° orb). Person A brings ${fa} through ${a.sign}’s emphasis on ${styleA}; Person B brings ${fb} through ${b.sign}’s emphasis on ${styleB}. These functions may ${movement}. The constructive possibility is to ${resource}. The same dynamic can become costly if you ${cost}. A more conscious expression can ${direction}.`);
    summaries.push(`A’s ${everyday[aspect.bodies[0]]} and B’s ${everyday[aspect.bodies[1]]} may ${movement}. Together, ${direction}.`);
    sources.push(aspect, a, b);
  });
  if (chosen.length > 1) {
    const [first, second] = chosen;
    const shared = first.pointIds.find((id) => second.pointIds.includes(id));
    const point = shared && points.get(shared);
    paragraphs.push(point
      ? `${point.label} participates in both ${first.label} and ${second.label}. This makes ${functionOf(point.body ?? (point.id.endsWith('ascendant') ? 'Ascendant' : 'Midheaven'))} a useful thread connecting the reading. The same capacity can meet a different response depending on the other person’s function involved and the aspect linking them. A response that supports one part of the relationship may need a different pace or boundary in another. Recognizing that distinction can help both people respond to the particular exchange rather than making a verdict about the relationship as a whole.`
      : `Together, ${first.label} and ${second.label} describe more than one channel of relating. The way you handle ${first.bodies.map(functionOf).join(' and ')} may differ from the way you handle ${second.bodies.map(functionOf).join(' and ')}. A satisfying exchange in one channel does not settle the needs of the other. Integration means retaining what works in each while making the different pace, priority or boundary explicit.`);
  }
  // At most one illustrative overlay in each direction; the full overlay list remains accessible.
  for (const visitor of ['A','B']) {
    const candidates = overlays.filter(({ pointId, houseId }) => points.get(pointId)?.person === visitor && houses.has(houseId));
    const overlay = candidates.find(({ pointId }) => chosen.some(({ pointIds }) => pointIds.includes(pointId))) ?? candidates[0];
    if (!overlay) continue;
    const point = points.get(overlay.pointId); const host = houses.get(overlay.houseId);
    const area = houseDefinitions[host.number-1];
    if (!area) continue;
    paragraphs.push(`${overlay.label} locates ${visitor}’s ${functionOf(point.body)} within Person ${host.person}’s domain of ${area[1]}. ${point.sign} supplies the visiting planet’s style of ${signDefinitions[point.sign]?.[3] ?? point.sign}. Person ${visitor} contributes the planetary function; Person ${host.person} supplies the life setting in which it is interpreted. This can help explain where the contacts above become relevant, without establishing how either person privately feels. An overlay locates a theme; its actual expression depends on the people and their circumstances.`);
    sources.push({ ...overlay, description: 'Directional Whole Sign house overlay.' }, point, host);
  }
  if (!overlays.length) paragraphs.push('Verified house overlays are unavailable for this comparison. The synthesis uses the measured cross-chart contacts without assigning them to a life domain.');
  return {
    paragraphs,
    summary: [...summaries, 'Use the supportive exchanges deliberately, name the difficult needs separately, and agree on a response both people can revise. Each person’s lived experience remains essential.'],
    sources: [...new Map(sources.map((source) => [source.id, source])).values()],
  };
}
