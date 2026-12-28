import { planetColors } from './chronosphere.js';
import { anglePairFor } from './angle-learning.js';
import { nodeAxisId, nodeEnds } from './node-learning.js';
import { renderChartSignatures } from './chart-signatures.js';
import { buildConnectedNarrative } from './connected-narrative.js';
// Report presentation uses only the existing calculated chart and reviewed themes.
// No new astrological claims, no third-party report text, no network requests.
import { placementExpression, houseExpression } from './placement-expression.js';
import { pointReading } from './point-reading.js';
import { buildPlacementNarrative, placementNarrativeEvidence, placementConventionSource } from './placement-narrative.js';

const bodies = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const glyphs = { Ascendant:'↑', Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Uranus:'♅', Neptune:'♆', Pluto:'♇', 'North Node / South Node':nodeEnds[0].glyph, Midheaven:'MC', Descendant:'DSC', 'Imum Coeli':'IC' };
const signGlyphs = { Aries:'♈', Taurus:'♉', Gemini:'♊', Cancer:'♋', Leo:'♌', Virgo:'♍', Libra:'♎', Scorpio:'♏', Sagittarius:'♐', Capricorn:'♑', Aquarius:'♒', Pisces:'♓' };
const headings = {Ascendant:'Meeting the world', Sun:'Direction and purpose', Moon:'Emotional needs', Mercury:'Thought and communication', Venus:'Values and relationships', Mars:'Action and boundaries', Jupiter:'Growth and possibility', Saturn:'Responsibility and structure', Uranus:'Change and independence', Neptune:'Imagination and discernment', Pluto:'Renewal and choice', 'North Node / South Node':'One axis, two approaches', Midheaven:'Visible responsibility', Descendant:'Reciprocity in partnership', 'Imum Coeli':'Private foundations'};
const fmtDegree = value => {
  if (!Number.isFinite(value)) return '';
  const totalMinutes=Math.floor(value*60);
  return `${Math.floor(totalMinutes/60)}°${String(totalMinutes%60).padStart(2,'0')}′`;
};
const combine = (...pieces) => pieces.filter(Boolean).join(' ');
const plainRoles = {Sun:'your identity and sense of purpose',Moon:'your emotional needs and sense of security',Mercury:'how you think, learn and communicate',Venus:'what you value and how you seek connection',Mars:'how you take action and set boundaries',Jupiter:'how you explore opportunities and grow',Saturn:'how you handle limits and commitments',Uranus:'how you seek independence and change',Neptune:'your imagination and ideals',Pluto:'how you approach power and renewal'};
const houseAreas = ['first impressions and personal direction','money, possessions and values','learning and everyday communication','home, family and private life','creative expression and play','daily routines, work and upkeep','close relationships and agreements','trust, shared resources and vulnerability','beliefs, education and exploration','career and public responsibilities','friendships, groups and shared aims','solitude, private reflection and rest'];

function explainSign(name, point, theme) {
  const expression=placementExpression[name]?.[point.sign];
  if(expression) return `${name} symbolizes ${plainRoles[name]}. In ${point.sign}, you may ${expression}.`;
  return theme.revelation;
}

function explainHouse(name, house) {
  if(!house || !houseAreas[house-1]) return null;
  const context=houseExpression[name]?.[house-1];
  return combine(`House ${house} concerns ${houseAreas[house-1]}.`, context ?? 'This symbolic theme is interpreted in the context of that area of life.');
}

export function buildPersonalNatalPortrait(chart, result) {
  if (result?.status !== 'ready') return null;
  const { themes, sourceReferences, path } = result.reading;
  const facts = chart.facts;
  const exact = chart.birthTimeKnown === true;
  const findTheme = id => themes.find(theme => theme.focusId === id);
  const core = findTheme(path?.coreId) ?? themes[0];
  const connection = findTheme(path?.connectionId);
  const sourceMap = new Map(sourceReferences.map(source => [source.id, source]));
  const factMap = new Map(facts.map(fact => [fact.id, fact]));
  const model={placements:facts.filter(fact=>fact.kind==='placement'),aspects:facts.filter(fact=>fact.kind==='aspect')};
  const list = [];
  if (exact) {
    for (const [id, name] of [['ascendant', 'Ascendant'], ['descendant', 'Descendant'],
                             ['midheaven', 'Midheaven'], ['imum-coeli', 'Imum Coeli']]) {
      const fact = facts.find(item => item.id === id && item.kind === 'angle');
      if (fact) list.push({ name, fact, point: fact });
    }
  }
  for (const name of bodies) {
    const fact = facts.find(fact => fact.kind === 'placement' && fact.body === name);
    if (fact) list.push({name, fact, point:fact});
  }
  const axis = exact && facts.find(fact => fact.id === 'mean-lunar-node-axis' && fact.kind === 'node-axis');
  if (axis?.north) list.push({name:'North Node / South Node', fact:axis, point:axis.north});

  const chapters = list.flatMap(({name, fact, point}) => {
    const theme = findTheme(fact.id);
    if (!theme || !sourceMap.has(fact.id)) return [];
    const related = exact && fact.body ? facts.filter(item => item.kind==='aspect' && item.bodies?.includes(fact.body) && findTheme(item.id))
      .sort((a,b) => a.orb-b.orb)[0] : null;
    const aspectTheme = related && findTheme(related.id);
    const house=exact && chart.houseSystem && point.house ? point.house : null;
    const verifiedHouse=!!house&&facts.some(h=>h.kind==='house'&&h.id==='house-'+house);
    const axisDetail = theme.axisEvidence && pointReading(fact, model, [], theme);
    const narrative = axisDetail?.narrative ?? (bodies.includes(name) ? buildPlacementNarrative({...point,house},{verifiedHouse}) : null);
    const narrativeEvidence = axisDetail?.narrativeEvidence ?? (narrative ? placementNarrativeEvidence({...point,house},{verifiedHouse}) : null);
    const plainAspect=related&&aspectTheme?pointReading(related,model,facts.filter(f=>f.kind==='house'),aspectTheme):null;
    const sourceIds = [...new Set([...theme.evidenceReferences, ...(aspectTheme?.evidenceReferences ?? [])])];
    return [{
      id:fact.id, name, glyph:glyphs[name], subtitle:headings[name], sign:point.sign, signGlyph:signGlyphs[point.sign],
      degree:exact ? fmtDegree(point.degree) : '', house, axis: !!axisDetail,
      overview:explainSign(name,point,theme), houseText:explainHouse(name,house), narrative, narrativeEvidence,
      opportunity:combine(theme.gift, theme.shadow),
      aspect:related ? {id:related.id, label:related.label, orb:related.orb.toFixed(2)+'°', text:plainAspect?.intro??aspectTheme.revelation,narrative:plainAspect?.narrative??null,evidence:plainAspect?.narrativeEvidence??null,practice:aspectTheme.alchemy} : null,
      approach:combine(theme.alchemy, theme.direction?.[0]), reflection:theme.reflection,
      evidence:[...sourceIds.flatMap(id => {
        const source=sourceMap.get(id);
        return source ? [{id,label:factMap.get(id)?.label ?? source.label,description:source.kind==='symbolism'?source.description:'',url:source.url}] : [];
      }),...(narrative&&!axisDetail?[placementConventionSource]:[])],
      theme,
    }];
  });
  return {
    title:'Personal Natal Portrait',
    exact, precision:chart.timePrecision, settings:[chart.calculation?.zodiac,chart.houseSystem,chart.timeZone].filter(Boolean).join(' · '),
    signature:core ? {title:core.title, text:core.revelation, second:core.alchemy} : null,
    connectedNarrative:buildConnectedNarrative(chart,result),
    houses: exact && chart.houseSystem === 'Whole Sign' ? facts.filter(f => f.kind === 'house').flatMap(fact => {
      const theme = findTheme(fact.id);
      const article = pointReading(fact, model, [fact], theme);
      return article?.narrative && sourceMap.get(fact.id)?.sign === fact.sign
        ? [{ fact, theme, paragraphs: article.narrative, evidence: article.narrativeEvidence.summary, convention: article.conventionSource }] : [];
    }) : [],
    chapters,
  };
}


// Serialize the current local report DOM, without interactive app controls.
export function serializePortraitReport(root) {
  const copy = root.cloneNode(true);
  copy.hidden = false;
  for (const control of copy.querySelectorAll('.portrait-report-actions, .workspace-actions, button, a[href^="#"]')) control.remove();
  for (const details of copy.querySelectorAll('details')) details.open = true;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Celestial Architecture · Personal Natal Portrait</title><style>
    :root{color-scheme:light;background:#fff;color:#202124;font-family:system-ui,sans-serif;line-height:1.65}
    body{max-width:52rem;margin:0 auto;padding:clamp(1rem,4vw,2rem)}
    img{display:block;max-width:min(100%,240px);height:auto;margin:0 auto 1rem}
    h1,h2,h3,h4,h5,h6{font-family:Georgia,serif;line-height:1.25;margin:1rem 0 .4rem}
    h3{font-size:1.8rem}h4{font-size:1.35rem}h5{font-size:1.25rem}h6{font-size:1.05rem}
    p{margin:.45rem 0 1rem}section,article{min-width:0;overflow-wrap:anywhere}
    .portrait-chapter,.portrait-signature,.signature-card{border-block-start:1px solid #bbb;padding-block:1rem}
    .portrait-position,.portrait-report-meta{font-weight:600}a{color:#24496b}summary{font-weight:600}
    @media print{body{max-width:none;margin:0;padding:0}h3,h4,h5,h6{break-after:avoid}img{max-width:160px}.portrait-chapter-heading{break-after:avoid}}
  </style></head><body>${copy.outerHTML}</body></html>`;
}
export function downloadPortraitReport(root) {
  const doc=root.ownerDocument, win=doc.defaultView;
  const blob=new win.Blob([serializePortraitReport(root)],{type:'text/html;charset=utf-8'});
  const url=win.URL.createObjectURL(blob);
  const link=doc.createElement('a');link.href=url;link.download='celestial-architecture-natal-portrait.html';
  doc.body.append(link);link.click();link.remove();
  win.setTimeout(()=>win.URL.revokeObjectURL(url),30000);
}
export function renderPersonalNatalPortrait({root, chart, result, wheel, birth, example=false, openChartReading, traceChartFact, axisLessonEntry, axisEvidence}) {
  root.replaceChildren();
  const report=buildPersonalNatalPortrait(chart,result);
  root.hidden=!report?.chapters.length;
  if (root.hidden) return;
  const doc=root.ownerDocument;
  const el=(tag,text,className) => {const node=doc.createElement(tag); if(text)node.textContent=text;if(className)node.className=className;return node;};
  const intro=el('header',null,'portrait-report-intro');
  const copy=el('div');
  copy.append(el('p',example?'Sample chart · symbolic interpretation':'Your chart · symbolic interpretation','portrait-report-kicker'),
    el('h3',report.title),el('p',report.settings,'portrait-report-meta'));
  if (!example && birth?.date) {
    copy.append(el('p',`${birth.date} · ${birth.time ?? 'Time unknown'} · ${chart.timeZone}`,'portrait-report-meta'));
  }
  if(!report.exact)copy.append(el('p','Your birth time is uncertain. This portrait includes only stable signs; exact degrees, houses, angles and time-dependent aspects are omitted.'));
  copy.append(el('p','A planet describes a symbolic function; its sign suggests a style, its calculated house an area of life, and measured aspects connect two positions.'));
  const actions=el('div',null,'portrait-report-actions');
  const chartLink=el('a','Explore the interactive chart');chartLink.href='#natal-chart';
  const print=el('button','Print / Save PDF','primary');print.type='button';
  print.addEventListener('click',()=>{
    const win=doc.defaultView;doc.body.dataset.printNatalPortrait='true';
    const opened=[...root.querySelectorAll('.chart-signatures details:not([open]), .portrait-optional-reflection:not([open]), .portrait-about-reading:not([open]), .portrait-houses:not([open]), .portrait-houses details:not([open])')];
    for (const details of opened) details.open=true;
    win.addEventListener('afterprint',()=>{
      delete doc.body.dataset.printNatalPortrait;
      for (const details of opened) details.open=false;
    },{once:true});
    win.print();
  });
  const download=el('button','Download report (HTML)');download.type='button';
  download.addEventListener('click',()=>downloadPortraitReport(root));
  const learn=el('a','Learn chart foundations');learn.href='#learn';
  actions.append(print,download,chartLink,learn);copy.append(actions);
  copy.append(el('p','Print / Save PDF opens your browser’s print options. The HTML download is a standalone copy of this report, including any birth details shown above, saved on your device.','portrait-export-note'));
  if(wheel){try{
    const img=el('img');img.alt='Calculated natal chart wheel';img.src=wheel.toDataURL('image/png');img.width=320;img.height=320;intro.append(img);
  }catch{/* textual placements below remain complete */}}
  intro.append(copy);root.append(intro);
  if(report.connectedNarrative){
    const n=report.connectedNarrative;
    const story=el('section',null,'portrait-signature connected-narrative');
    story.append(el('p','Symbolic interpretation · measured chart evidence','portrait-report-kicker'),
      el('h4','One connected thread in your chart'),el('p',n.title ?? n.patternTitle,'portrait-position'));
    const links=el('div',null,'workspace-actions');
    if (n.edges) {
      links.classList.add('thread-navigation');
      for (const edge of n.edges) {
        story.append(el('p',edge.label+' · '+edge.orb+' orb','portrait-aspect-label'));
        if(traceChartFact)links.append(traceChartFact(edge.id,'Trace '+edge.label+' in the Chronosphere'));
        if(openChartReading)links.append(openChartReading(edge.theme,'Explore '+edge.label+' in the Compass'));
      }
    } else {
      story.append(el('p',n.kind+' · '+n.aspectTitle+' · '+n.anchor+' ↔ '+n.partner,'portrait-aspect-label'));
      if(traceChartFact)links.append(traceChartFact(n.patternId,'Trace the pattern in the Chronosphere'),traceChartFact(n.aspectId,'Trace the measured aspect in the Chronosphere'));
      if(openChartReading)links.append(openChartReading(n.bridgeTheme,'Explore this aspect in the Compass'));
    }
    story.append(el('p',n.why),el('h5','How these qualities might coexist'),el('p',n.livedExample),el('p',n.placementContext));
    story.append(links);root.append(story);
  }
  if(report.signature && (!report.connectedNarrative || report.connectedNarrative.edges)){
    const essence=el('section',null,'portrait-signature');
    essence.append(el('p','One possible symbolic thread','portrait-report-kicker'),el('h4',report.signature.title),el('p',report.signature.text));
    root.append(essence);
  }
  const signatures=el('section',null,'portrait-signature');
  renderChartSignatures({root:signatures,chart,result,openChartReading,traceChartFact});
  root.append(signatures,el('h4','The placements','portrait-report-section-title'));
  const renderedAspects=new Set();
  for(const chapter of report.chapters){
    const section=el('section',null,'portrait-chapter');
    const head=el('header',null,'portrait-chapter-heading');
    const label=el('div');const title=el('h5');const glyph=el('span',chapter.glyph,'portrait-planet-glyph');glyph.setAttribute('aria-hidden','true');
    if (planetColors[chapter.name]) glyph.style.setProperty('--planet-color', planetColors[chapter.name]);
    title.append(glyph,doc.createTextNode(chapter.name));label.append(title,el('p',chapter.subtitle,'portrait-chapter-subtitle'));
    const position=el('p', chapter.id==='mean-lunar-node-axis' ? 'Mean lunar nodes' :
      combine(chapter.signGlyph,chapter.sign,chapter.degree,chapter.house?'· House '+chapter.house:''),'portrait-position');
    head.append(label,position);section.append(head);
    if(chapter.narrative){
      section.append(...chapter.narrative.map(paragraph=>el('p',paragraph,chapter.axis ? 'axis-narrative' : 'placement-narrative')));
    }else{
      section.append(el('h6',chapter.name+' in '+chapter.sign,'portrait-section-label'),el('p',chapter.overview));
      if(chapter.houseText) section.append(el('h6',chapter.name+' in House '+chapter.house,'portrait-section-label'),el('p',chapter.houseText));
      section.append(el('h6','Potential strength and challenge','portrait-section-label'),el('p',chapter.opportunity));
    }
    if(chapter.aspect){
      const cross=el('aside',null,'portrait-aspect');cross.append(el('p',chapter.aspect.label+' · '+chapter.aspect.orb+' orb','portrait-aspect-label'));
      if(chapter.aspect.narrative&&!renderedAspects.has(chapter.aspect.id)){
        cross.append(...chapter.aspect.narrative.map(text=>el('p',text,'aspect-narrative')));
        renderedAspects.add(chapter.aspect.id);
      }else if(renderedAspects.has(chapter.aspect.id)){
        cross.append(el('p','This measured aspect is already interpreted in an earlier placement chapter.'));
      }else cross.append(el('p',chapter.aspect.text));
      if(traceChartFact)cross.append(traceChartFact(chapter.aspect.id,'Trace this measured aspect in the Chronosphere'));
      section.append(cross);
    }
    const details=el('details',null,'portrait-evidence');details.append(el('summary','Chart evidence and deeper explanation'));
    const list=el('ul');
    for(const source of chapter.evidence){
      const li=el('li');
      if(source.url){const a=el('a',source.label);a.href=source.url;li.append(a);}else li.append(doc.createTextNode(source.label));
      if(source.description)li.append(doc.createTextNode(' — '+source.description));list.append(li);
    }
    if (chapter.narrativeEvidence) {
      const angle = anglePairFor(chapter.id) && axisEvidence?.get(chapter.id);
      if (chapter.id === nodeAxisId || angle) details.append(el('h6', 'Calculated axis'));
      if (angle) details.append(...angle.endpoints.map(text => el('p', text)), el('h6','Symbolic tradition'), el('p',angle.convention));
      details.append(el('p', chapter.narrativeEvidence.summary));
      if (chapter.id === nodeAxisId) {
        const convention = chapter.evidence.find(source => source.id === 'traditional-mean-node-axis');
        if (convention) details.append(el('h6', 'Symbolic tradition'), el('p', convention.description));
      }
      if (chapter.narrativeEvidence.convention) details.append(el('p', chapter.narrativeEvidence.convention));
    }
    details.append(list);
    if(traceChartFact)details.append(traceChartFact(chapter.id, chapter.axis ? 'Trace this point in the Chronosphere' : 'Trace this placement in the Chronosphere'));
    if(openChartReading)details.append(openChartReading(chapter.theme, chapter.axis ? 'Explore in the Compass' : 'Explore this placement in the Compass'));
    section.append(details);
    if ((chapter.id === nodeAxisId || anglePairFor(chapter.id)) && axisLessonEntry) section.append(axisLessonEntry(chapter.id));
    root.append(section);
  }
  if (report.houses.length) {
    const houses = el('details', null, 'portrait-houses');
    houses.append(el('summary', 'Your Whole Sign houses'));
    for (const { fact, theme, paragraphs, evidence, convention } of report.houses) {
      const entry = el('section');
      entry.append(el('h5', fact.label), ...paragraphs.map(text => el('p', text, 'house-narrative')));
      const details = el('details');
      details.append(el('summary', 'From your chart'), el('p', evidence));
      if (convention) {
        const source = el('a', convention.label);
        source.href = convention.url;
        details.append(source);
      }
      const links = el('div', null, 'workspace-actions');
      if (traceChartFact) links.append(traceChartFact(fact.id, 'Trace ' + fact.label + ' in the Chronosphere'));
      if (openChartReading) links.append(openChartReading(theme, 'Explore ' + fact.label + ' in the Compass'));
      details.append(links);
      entry.append(details);
      houses.append(entry);
    }
    root.append(houses);
  }
  // Keep the reading informative. These existing practices are optional and
  // separate from every placement and connected example; no journal data here.
  const reflection=el('details',null,'portrait-optional-reflection');
  reflection.append(el('summary','Optional reflection and practices'),el('p','The reading above explains your chart. If you choose, these symbolic practices and questions offer a way to explore it further.'));
  const seen=new Set();
  const appendPractice=(label,...values)=>{
    const unique=values.filter(value=>value&&!seen.has(value)&&seen.add(value));
    if(!unique.length)return;
    reflection.append(el('h5',label),...unique.map(value=>el('p',value)));
  };
  if(report.connectedNarrative)appendPractice('One reversible experiment',report.connectedNarrative.integration);
  if(!report.connectedNarrative || report.connectedNarrative.edges)appendPractice('One possible thread',report.signature?.second);
  for(const chapter of report.chapters)if(!chapter.axis)appendPractice(chapter.name,chapter.approach,chapter.reflection,chapter.aspect?.practice);
  const garden=el('a','Continue in the Garden');garden.href='#garden';reflection.append(garden);
  root.append(reflection);
  const about=el('details',null,'portrait-evidence portrait-about-reading');
  about.append(el('summary','About this reading'),el('p','The measured placements are chart facts. The descriptions are traditional symbolic possibilities, not a personality verdict or prediction. Astrology is not scientifically validated for determining personality or predicting events; keep what helps you understand your experience.'));
  root.append(about);
}
