// Presentation-only: signatures originate in the calculated engine, never in prose.
const measured = fact => {
  const minutes=Number.isFinite(fact.degree) ? Math.floor(fact.degree*60) : null;
  return fact.label + (minutes===null?'':` · ${Math.floor(minutes/60)}°${String(minutes%60).padStart(2,'0')}′`) +
    (fact.house ? ' · House '+fact.house : '') + (Number.isFinite(fact.orb)?' · '+fact.orb.toFixed(2)+'° orb':'');
};

export function chartSignatureCards(chart,result) {
  const exact=chart.birthTimeKnown===true;
  const byId=new Map(chart.facts.map(f=>[f.id,f]));
  const themes=result?.status==='ready'?result.reading.themes:[];
  return chart.facts.filter(f=>f.kind==='pattern' && (exact || (!f.requiresBirthTime && !f.house && !f.aspectIds?.length)))
    .flatMap(f=>{
      const references=(f.evidenceIds??[]).map(id=>byId.get(id));
      if(!references.length || references.some(item=>!item))return [];
      const points=references.filter(item=>item.kind==='placement').map(item=>({
        ...item, ...(!exact?{degree:undefined,house:undefined}:{}),
      }));
      return [{id:f.id,type:f.type,title:f.label,criteria:f.criteria??'',members:points.map(measured),
        aspects:exact?references.filter(item=>item.kind==='aspect').map(measured):[],
        house:exact?references.find(item=>item.kind==='house')?.label:null,
        theme:themes.find(t=>t.focusId===f.id)}];
    });
}

export function renderChartSignatures({root,chart,result,openChartReading,traceChartFact}) {
  const cards=chartSignatureCards(chart,result);
  const doc=root.ownerDocument;
  const el=(tag,text,css)=>{const node=doc.createElement(tag);if(text)node.textContent=text;if(css)node.className=css;return node;};
  root.replaceChildren();
  root.hidden=false;
  root.classList.add('chart-signatures');
  const title=el('h3','Chart Signatures');
  root.append(title);
  if(!chart.birthTimeKnown)root.append(el('p','Birth time is uncertain. Only concentrations among stable signs can be highlighted; houses, exact angular patterns and degrees are withheld.'));
  if(!cards.length){
    root.append(el('p','No signature meets the stated criteria in the available chart facts. Individual placements still offer a complete starting point.'));
    return cards;
  }
  const list=el('div',null,'signature-list');
  for(const card of cards){
    const article=el('article',null,'signature-card');
    article.append(el('h4',card.title));
    if(card.members.length)article.append(el('p',card.members.join(' • '),'signature-facts'));
    if(card.house)article.append(el('p',card.house+(card.type==='sign-cluster'?' · same concentration, not an additional signature.':' · verified house.'),'signature-facts'));
    if(card.criteria)article.append(el('p',card.criteria,'signature-criteria'));
    if(card.aspects.length){
      const details=el('details');details.append(el('summary',`Measured aspects (${card.aspects.length})`));
      const edges=el('ul');
      for(const aspect of card.aspects)edges.append(el('li',aspect));
      details.append(edges);article.append(details);
    }
    if(card.theme){
      article.append(el('p',card.theme.revelation,'signature-revelation'));
      // Keep the reading informative; exercises, reflections and questions stay in
      // the optional Garden/Compass rather than inside the chart cards.
      for(const [label,copy] of [
        ['Potential strength',card.theme.gift],
        ['When overextended',card.theme.shadow],
        ['How it may express itself',card.theme.alchemy],
      ]){
        if(!copy)continue;
        const paragraph=el('p',null,'signature-reading');
        const heading=el('strong',label+' · ');
        paragraph.append(heading,doc.createTextNode(copy));article.append(paragraph);
      }
    }else article.append(el('p','A fuller symbolic reading is unavailable for this signature. The measured facts above remain available.'));
    const actions=el('div',null,'workspace-actions');
    if(traceChartFact)actions.append(traceChartFact(card.id));
    if(card.theme&&openChartReading)actions.append(openChartReading(card.theme,'Explore in the Compass'));
    article.append(actions);list.append(article);
  }
  root.append(list,el('p','Measured configurations and traditional symbolic readings; not proof of rarity, personality or destiny.','signature-context'));
  return cards;
}
