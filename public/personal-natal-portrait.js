// Report presentation uses only the existing calculated chart and reviewed themes.
// No new astrological claims, no third-party report text, no network requests.
const bodies = ['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'];
const glyphs = { Ascendant:'↑', Sun:'☉', Moon:'☽', Mercury:'☿', Venus:'♀', Mars:'♂', Jupiter:'♃', Saturn:'♄', Uranus:'♅', Neptune:'♆', Pluto:'♇', 'North Node':'☊' };
const signGlyphs = { Aries:'♈', Taurus:'♉', Gemini:'♊', Cancer:'♋', Leo:'♌', Virgo:'♍', Libra:'♎', Scorpio:'♏', Sagittarius:'♐', Capricorn:'♑', Aquarius:'♒', Pisces:'♓' };
const headings = {Ascendant:'Meeting the world', Sun:'Direction and purpose', Moon:'Emotional needs', Mercury:'Thought and communication', Venus:'Values and relationships', Mars:'Action and boundaries', Jupiter:'Growth and possibility', Saturn:'Responsibility and structure', Uranus:'Change and independence', Neptune:'Imagination and discernment', Pluto:'Renewal and choice', 'North Node':'A direction to explore'};
const fmtDegree = value => Number.isFinite(value) ? `${Math.floor(value*60/60)}°${String(Math.floor(value*60)%60).padStart(2,'0')}′` : '';
const combine = (...pieces) => pieces.filter(Boolean).join(' ');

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
  const list = [];
  const asc = exact && facts.find(fact => fact.id === 'ascendant' && fact.kind === 'angle');
  if (asc) list.push({name:'Ascendant', fact:asc, point:asc});
  for (const name of bodies) {
    const fact = facts.find(fact => fact.kind === 'placement' && fact.body === name);
    if (fact) list.push({name, fact, point:fact});
  }
  const axis = exact && facts.find(fact => fact.id === 'mean-lunar-node-axis' && fact.kind === 'node-axis');
  if (axis?.north) list.push({name:'North Node', fact:axis, point:axis.north});

  const chapters = list.flatMap(({name, fact, point}) => {
    const theme = findTheme(fact.id);
    if (!theme || !sourceMap.has(fact.id)) return [];
    const related = exact && fact.body ? facts.filter(item => item.kind==='aspect' && item.bodies?.includes(fact.body) && findTheme(item.id))
      .sort((a,b) => a.orb-b.orb)[0] : null;
    const aspectTheme = related && findTheme(related.id);
    const sourceIds = [...new Set([...theme.evidenceReferences, ...(aspectTheme?.evidenceReferences ?? [])])];
    return [{
      id:fact.id, name, glyph:glyphs[name], subtitle:headings[name], sign:point.sign, signGlyph:signGlyphs[point.sign],
      degree:exact ? fmtDegree(point.degree) : '', house:exact && chart.houseSystem && point.house ? point.house : null,
      overview:theme.revelation,
      opportunity:combine(theme.gift, theme.shadow),
      aspect:related ? {label:related.label, orb:related.orb.toFixed(2)+'°', text:combine(aspectTheme.revelation, aspectTheme.alchemy)} : null,
      approach:combine(theme.alchemy, theme.direction?.[0]), reflection:theme.reflection,
      evidence:sourceIds.flatMap(id => {
        const source=sourceMap.get(id);
        return source ? [{id,label:factMap.get(id)?.label ?? source.label,description:source.kind==='symbolism'?source.description:'',url:source.url}] : [];
      }),
      theme,
    }];
  });
  return {
    title:'Personal Natal Portrait',
    exact, precision:chart.timePrecision, settings:[chart.calculation?.zodiac,chart.houseSystem,chart.timeZone].filter(Boolean).join(' · '),
    signature:core ? {title:core.title, text:core.revelation, second:combine(connection?.revelation, core.alchemy)} : null,
    chapters,
  };
}

export function renderPersonalNatalPortrait({root, chart, result, wheel, birth, example=false, openChartReading}) {
  root.replaceChildren();
  const report=buildPersonalNatalPortrait(chart,result);
  root.hidden=!report?.chapters.length;
  if (root.hidden) return;
  const doc=root.ownerDocument;
  const el=(tag,text,className) => {const node=doc.createElement(tag); if(text)node.textContent=text;if(className)node.className=className;return node;};
  const intro=el('header',null,'portrait-report-intro');
  const copy=el('div');
  copy.append(el('p',example?'Sample chart · symbolic reflection':'Your chart · symbolic reflection','portrait-report-kicker'),
    el('h3',report.title),el('p',report.settings,'portrait-report-meta'));
  if (!example && birth?.date) {
    copy.append(el('p',`${birth.date} · ${birth.time ?? 'Time unknown'} · ${chart.timeZone}`,'portrait-report-meta'));
  }
  copy.append(el('p',report.exact
    ? 'Read the measured placements below as a symbolic invitation to reflection, not a personality verdict or a prediction.'
    : 'Your birth time is uncertain. This portrait includes only stable signs; exact degrees, houses, angles and time-dependent aspects are omitted.'));
  const actions=el('div',null,'portrait-report-actions');
  const chartLink=el('a','Explore the interactive chart');chartLink.href='#natal-chart';
  const print=el('button','Print / save PDF');print.type='button';
  print.addEventListener('click',()=>{
    const win=doc.defaultView;doc.body.dataset.printNatalPortrait='true';
    win.addEventListener('afterprint',()=>delete doc.body.dataset.printNatalPortrait,{once:true});
    win.print();
  });
  actions.append(chartLink,print);copy.append(actions);
  if(wheel){try{
    const img=el('img');img.alt='Calculated natal chart wheel';img.src=wheel.toDataURL('image/png');img.width=320;img.height=320;intro.append(img);
  }catch{/* textual placements below remain complete */}}
  intro.append(copy);root.append(intro);
  if(report.signature){
    const essence=el('section',null,'portrait-signature');
    essence.append(el('p','Your chart’s central thread','portrait-report-kicker'),el('h4',report.signature.title),el('p',report.signature.text));
    if(report.signature.second)essence.append(el('p',report.signature.second));
    root.append(essence);
  }
  root.append(el('h4','The placements','portrait-report-section-title'));
  for(const chapter of report.chapters){
    const section=el('section',null,'portrait-chapter');
    const head=el('header',null,'portrait-chapter-heading');
    const label=el('div');const title=el('h5');const glyph=el('span',chapter.glyph,'portrait-planet-glyph');glyph.setAttribute('aria-hidden','true');
    title.append(glyph,doc.createTextNode(chapter.name));label.append(title,el('p',chapter.subtitle,'portrait-chapter-subtitle'));
    const position=el('p',combine(chapter.signGlyph,chapter.sign,chapter.degree,chapter.house?'· House '+chapter.house:''),'portrait-position');
    head.append(label,position);section.append(head,el('p',chapter.overview),el('p',chapter.opportunity));
    if(chapter.aspect){
      const cross=el('aside',null,'portrait-aspect');cross.append(el('p',chapter.aspect.label+' · '+chapter.aspect.orb+' orb','portrait-aspect-label'),el('p',chapter.aspect.text));section.append(cross);
    }
    section.append(el('p',chapter.approach,'portrait-approach'),el('p',chapter.reflection,'portrait-reflection'));
    const details=el('details',null,'portrait-evidence');details.append(el('summary','Chart evidence and deeper reflection'));
    const list=el('ul');
    for(const source of chapter.evidence){
      const li=el('li');
      if(source.url){const a=el('a',source.label);a.href=source.url;li.append(a);}else li.append(doc.createTextNode(source.label));
      if(source.description)li.append(doc.createTextNode(' — '+source.description));list.append(li);
    }
    details.append(list,openChartReading(chapter.theme,'Explore this placement in the Compass'));
    section.append(details);root.append(section);
  }
}
