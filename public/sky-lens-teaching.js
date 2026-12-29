// The Sky Lens calls this only after verifying the selected contact against the active chart and sky instant.
const notes = new Map([
  ['Moon conjunction', 'The moving Moon symbolizes immediate feelings and needs. A conjunction brings them alongside the natal Sun’s sense of direction. For example, the satisfaction of working quietly on a draft can make a goal feel personally meaningful.'],
  ['Moon sextile', 'A Moon sextile to the natal Sun suggests a small opening to support a chosen goal through care. A short walk before returning to a difficult draft is one example of making room for both.'],
  ['Moon square', 'A Moon square to the natal Sun pictures friction between an immediate need and a chosen direction. Wanting to finish a project while needing a break can make both priorities clearer.'],
  ['Moon trine', 'A Moon trine to the natal Sun symbolizes an easy fit between a familiar rhythm and a sense of purpose. A regular evening sketch can make it easier to stay connected to a larger creative project.'],
  ['Moon opposition', 'A Moon opposition to the natal Sun sets emotional needs and a chosen role on opposite sides of one picture. Someone who enjoys hosting may also want quiet afterward. Both needs can have a place in the plan.'],
  ['Mars conjunction', 'The moving Mars symbolizes initiative. Its conjunction with the natal Sun brings the impulse to act close to a chosen direction, like making the first cut on a project that has lived on paper for months.'],
  ['Mars sextile', 'A Mars sextile to the natal Sun suggests an opening for a small, deliberate action. A first email asking to borrow a tool can move a valued project from intention toward practice.'],
  ['Mars square', 'A Mars square to the natal Sun symbolizes friction between the urge to act and the purpose behind it. Rushing to finish a repair can work against the goal of making it last. The tension can help clarify which effort serves the goal.'],
  ['Mars trine', 'A Mars trine to the natal Sun symbolizes momentum when effort and purpose fit together. Once a team agrees on what it wants to build, deciding who will make the first prototype may feel straightforward.'],
  ['Mars opposition', 'A Mars opposition to the natal Sun pictures initiative meeting a competing claim on direction. When two collaborators want to lead the next step, deciding who owns which decision can give both efforts room.'],
  ['Jupiter conjunction', 'Jupiter’s conjunction with the natal Sun symbolizes widening the scope of an existing purpose. A neighborhood reading group considering an open event might weigh the value of welcoming more people against what its organizers can support.'],
  ['Saturn conjunction', 'Saturn’s conjunction with the natal Sun symbolizes giving a chosen purpose a durable form. Setting a regular rehearsal time is one way to give a shared musical project a structure people can rely on.'],
  ['Saturn opposition', 'Saturn’s opposition to the natal Sun symbolizes weighing an outside obligation against self-directed purpose. A volunteer can clarify what a recurring duty requires before deciding what time to offer.'],
]);

export function teachingNote(verifiedContact) {
  const evidence = verifiedContact?.evidence;
  if (evidence?.fixed?.body !== 'Sun' || evidence.fixed.layer !== 'natal' ||
      evidence.moving?.layer !== 'transit') return null;
  return notes.get(evidence.moving.body + ' ' + evidence.status) ?? null;
}
