import { test } from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/places.js';

function fakeResponse() {
  return { statusCode:0, setHeader(){}, end(body){this.body=JSON.parse(body);} };
}
function post(input) { const body=JSON.stringify(input); return Object.assign((async function*(){yield Buffer.from(body);})(),{method:'POST',headers:{'content-type':'application/json','content-length':String(Buffer.byteLength(body))}}); }

test('live-provider-shaped postal query preserves leading zeros, exact code and geographic timezone while excluding birth data', async (t) => {
  const queries=[];
  t.mock.method(globalThis,'fetch',async url => {
    queries.push(url);
    return Response.json({results:[
      {name:'Boston',admin1:'Massachusetts',country:'United States',timezone:'America/New_York',latitude:42.36,longitude:-71.06,postcodes:['02108']},
    ]});
  });
  const res=fakeResponse();
  await handler(post({place:'02108',date:'2000-01-01',time:'12:00'}),res);
  assert.equal(res.statusCode,200);
  assert.equal(queries.length,1);assert.equal(queries[0].searchParams.get('name'),'02108');
  assert.equal(queries[0].searchParams.has('date'),false);assert.equal(queries[0].searchParams.has('time'),false);
  assert.deepEqual(res.body.places,[{label:'Boston, Massachusetts, United States, 02108',postalCode:'02108',coordinates:{latitude:42.36,longitude:-71.06},timeZone:'America/New_York'}]);
});
test('location provider preserves each returned timezone, including a multi-zone state and explicit city selection',async(t)=>{
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url.searchParams.get('name'),'Indiana');
    return Response.json({results:[
      {name:'Westville',admin1:'Indiana',country:'United States',timezone:'America/Chicago',latitude:41.54,longitude:-86.90},
      {name:'Indianapolis',admin1:'Indiana',country:'United States',timezone:'America/Indiana/Indianapolis',latitude:39.77,longitude:-86.11}
    ]});
  });
  const res=fakeResponse();await handler(post({place:'Indiana'}),res);assert.equal(res.statusCode,200);
  assert.deepEqual(res.body.places.map(p=>p.timeZone),['America/Chicago','America/Indiana/Indianapolis']);
  assert.equal(res.body.places.length,2);assert.notEqual(res.body.places[0].label,res.body.places[1].label);
});
test('location provider supplies no fabricated match when query has no results',async(t)=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({results:[]}));
  const res=fakeResponse();await handler(post({place:'00000'}),res);
  assert.equal(res.statusCode,200);assert.deepEqual(res.body.places,[]);
});
