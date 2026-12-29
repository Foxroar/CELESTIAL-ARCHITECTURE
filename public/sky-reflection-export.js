const title = 'Celestial Architecture · Living Sky reflection';

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

const angle = degrees => degrees.toFixed(6) + '°';

// Serialize only the evidence fields intended for the printable sheet.
export function serializeSkyReflection({ fixed, moving, source, status, separation, orb, targetDegrees }, { reading, teaching, motion }) {
  const house = fixed.house ? ' · ' + source.houseSystem + ' house ' + fixed.house : '';
  const facts = [
    ['Sky instant', moving.instantUtc.replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC')],
    ['Fixed natal ' + fixed.body, angle(fixed.longitude) + ' · ' + fixed.sign + house],
    ['Moving ' + moving.body, angle(moving.longitude)],
    ['Aspect', moving.body + ' ' + status + ' natal ' + fixed.body],
    ['Separation', angle(separation)],
    ['Orb from ' + status + ' (' + targetDegrees + '°)', angle(orb)],
    ...(motion ? [['Motion phase', motion]] : []),
    ['Calculation', [source.zodiac, source.frame, source.ephemeris].join(' · ')],
  ];
  const measurements = facts.map(([label, value]) => '<dt>' + escapeText(label) + '</dt><dd>' + escapeText(value) + '</dd>').join('\n');
  const passage = reading ? '<section><h2>Symbolic reflection</h2><p>' + escapeText(reading.passage) + '</p></section>' :
    teaching ? '<section><h2>General symbolism</h2><p>' + escapeText(teaching) + '</p></section>' : '';
  const question = reading?.question ? '<section><h2>Optional reflection question</h2><p>' + escapeText(reading.question) + '</p></section>' : '';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${title}</title>
<style>
  :root { color-scheme: light; font: 1rem/1.55 system-ui, sans-serif; color: #242424; background: #fff; }
  body { max-width: 42rem; margin: 0 auto; padding: clamp(1rem, 4vw, 2rem); overflow-wrap: anywhere; }
  h1, h2 { font-family: Georgia, serif; line-height: 1.2; }
  h2 { margin-block: 1.25rem .5rem; font-size: 1.25rem; }
  p { margin-block: .5rem 1rem; }
  dl { border-block: 1px solid #bbb; padding-block: .75rem; }
  dt { font-weight: 600; break-after: avoid; }
  dd { margin: 0 0 .45rem; }
  @media print {
    @page { margin: 16mm; }
    body { max-width: none; margin: 0; padding: 0; }
    h1, h2 { break-after: avoid; }
    p { widows: 3; orphans: 3; }
  }
</style>
</head><body><main>
<h1>${title}</h1>
<p>A frozen sky snapshot for reflection. It is not a prediction.</p>
<section><h2>Measured evidence</h2><dl>
${measurements}
</dl></section>
${passage}
${question}
</main></body></html>`;
}

export function downloadSkyReflection(doc, evidence, interpretation) {
  const win = doc.defaultView;
  const blob = new win.Blob([serializeSkyReflection(evidence, interpretation)], { type: 'text/html;charset=utf-8' });
  const url = win.URL.createObjectURL(blob);
  const link = doc.createElement('a');
  link.href = url;
  link.download = 'celestial-architecture-living-sky-reflection.html';
  doc.body.append(link);
  link.click();
  link.remove();
  win.setTimeout(() => win.URL.revokeObjectURL(url), 30000);
}
