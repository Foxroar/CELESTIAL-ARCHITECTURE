// Presentation-only: signatures originate in the calculated engine, never in prose.
const orbText=orb=>{
 if(orb>0&&orb<.01)return '<0.01°';
 // Never present a rounded value of 1.00° on the opposite side of the
 // actual <=1° edge convention. Add the precision required to distinguish it.
 if(orb!==1&&orb.toFixed(2)==='1.00'){
  for(let digits=3;digits<=12;digits++){
   const shown=orb.toFixed(digits);
   if(Number(shown)!==1)return shown+'°';
  }
  return String(orb)+'°';
 }
 return orb.toFixed(2)+'°';
};
const measured = fact => {
  const minutes=Number.isFinite(fact.degree) ? Math.floor(fact.degree*60) : null;
  return fact.label + (minutes===null?'':` · ${Math.floor(minutes/60)}°${String(minutes%60).padStart(2,'0')}′`) +
    (fact.house ? ' · House '+fact.house : '') + (Number.isFinite(fact.orb)?' · '+orbText(fact.orb)+' orb':'');
};

export function chartSignatureCards(chart,result) {
  const exact=chart.birthTimeKnown===true;
  const byId=new Map(chart.facts.map(f=>[f.id,f]));
  const themes=result?.status==='ready'?result.reading.themes:[];
  const signatures=chart.facts.filter(f=>f.kind==='pattern' && (exact || (!f.requiresBirthTime && !f.house && !f.aspectIds?.length)))
    .flatMap(f=>{
      const references=(f.evidenceIds??[]).map(id=>byId.get(id));
      if(!references.length || references.some(item=>!item))return [];
      const points=references.filter(item=>item.kind==='placement').map(item=>({
        ...item, ...(!exact?{degree:undefined,house:undefined}:{}),
      }));
      const edges=exact?references.filter(item=>item.kind==='aspect'&&Number.isFinite(item.orb)&&item.orb>=0):[];
      const orbs=edges.map(e=>e.orb),tight=orbs.length?Math.min(...orbs):null,wide=orbs.length?Math.max(...orbs):null;
      const geometry=tight===null?null:(edges.length===1?'Measured orb '+orbText(tight):'Tightest orb '+orbText(tight)+' · widest '+orbText(wide))+
        (orbs.some(o=>o<=1)?' · Very close (≤1°) marks an individual measured edge under the app’s convention, not the significance of the person.':'');
      return [{id:f.id,type:f.type,title:f.label,criteria:f.criteria??'',members:points.map(measured),
        aspects:edges.map(edge=>measured(edge)+(edge.orb<=1?' · Very close':'')),geometry,memberIds:points.map(p=>p.id),edgeIds:edges.map(e=>e.id),
        house:exact?references.find(item=>item.kind==='house')?.label:null,
        theme:themes.find(t=>t.focusId===f.id)}];
    });
  return signatures.map((card,i)=>({...card,overlap:signatures.slice(0,i).flatMap(other=>{
    const members=card.memberIds.filter(id=>other.memberIds.includes(id));
    const edges=card.edgeIds.filter(id=>other.edgeIds.includes(id));
    return members.length?[{title:other.title,members:members.length,edges:edges.length}]:[];
  })}));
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
      if(card.geometry)details.append(el('p',card.geometry,'signature-facts'));
      const edges=el('ul');
      for(const aspect of card.aspects)edges.append(el('li',aspect));
      details.append(edges);article.append(details);
    }
    if(card.overlap.length){
      const shared=el('details');shared.append(el('summary','Shared chart evidence'));
      for(const match of card.overlap)shared.append(el('p',match.title+' · '+match.members+' shared placement'+(match.members===1?'':'s')+' · '+match.edges+' shared measured edge'+(match.edges===1?'':'s')+'. These are overlapping lenses, not independent evidence.'));
      article.append(shared);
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
