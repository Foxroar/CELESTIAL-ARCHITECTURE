import { test } from 'node:test';
import assert from 'node:assert/strict';
import {profileStorageKey,makeProfile,readProfiles,saveProfile,deleteProfile,deleteAllProfiles,matchingOccurrence,readPreferredProfile,setPreferredProfile,preferredProfileKey} from '../public/birth-profiles.js';
const local=()=>{const data=new Map();return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
const example={id:'one',name:'Sample nickname',birth:{date:'1979-09-12',time:'11:45',timeZone:'America/New_York',timePrecision:'exact',coordinates:{latitude:27.6,longitude:-80.4},journal:'private note'},placeLabel:'Synthetic city',permission:true};
test('profile requires explicit permission and nickname and ignores unrelated data',()=>{assert.throws(()=>makeProfile({...example,permission:false}),/permission/);assert.throws(()=>makeProfile({...example,name:''}),/nickname/);const p=makeProfile(example);assert.deepEqual(Object.keys(p),['id','name','birth','placeLabel']);assert.equal(p.birth.journal,undefined);assert.equal(p.birth.coordinates.latitude,27.6)});
test('save only once explicitly, load and update distinct profiles',()=>{const s=local(),p=makeProfile(example);assert.deepEqual(readProfiles(s),[]);assert.throws(()=>saveProfile(s,p),/permission/);saveProfile(s,p,{permission:true});assert.deepEqual(readProfiles(s),[p]);assert.throws(()=>saveProfile(s,p,{permission:true}),/already exists/);const second=makeProfile({...example,id:'two',name:'Second'});saveProfile(s,second,{permission:true});saveProfile(s,{...p,name:'Renamed'},{permission:true,replaceId:p.id});assert.deepEqual(readProfiles(s).map(x=>x.name),['Renamed','Second']);deleteProfile(s,'one');assert.equal(readProfiles(s)[0].name,'Second');deleteProfile(s,'two');assert.equal(s.getItem(profileStorageKey),null)});
test('unknown and approximate time retain precision; manual zone does not invent coordinates',()=>{const s=local();for(const [i,time,precision] of [[1,null,'unknown'],[2,'01:30','approximate']]){const p=makeProfile({...example,id:'p'+i,birth:{date:'1980-01-01',time,timePrecision:precision,timeZone:'UTC'},placeLabel:'ignored'});saveProfile(s,p,{permission:true});assert.equal(p.birth.timePrecision,precision);assert.equal(p.birth.coordinates,undefined);assert.equal(p.placeLabel,'')}assert.equal(readProfiles(s)[0].birth.time,null)});
test('repeated clock occurrence only reuses exact matching date, time and zone',()=>{const b={...example.birth,date:'2024-11-03',time:'01:30',occurrence:'later'};const p=makeProfile({...example,birth:b});assert.equal(matchingOccurrence(p.birth,b),'later');assert.equal(matchingOccurrence(p.birth,{...b,time:'02:30'}),undefined);assert.equal(matchingOccurrence(p.birth,{...b,timePrecision:'approximate'}),undefined);assert.throws(()=>makeProfile({...example,birth:{...b,timePrecision:'approximate'}}),/occurrence/)});
test('invalid input and corrupt storage fail without overwriting; clear leaves Garden alone',()=>{const s=local();s.setItem(profileStorageKey,'{broken');s.setItem('garden-key','journal');assert.throws(()=>readProfiles(s));assert.throws(()=>saveProfile(s,makeProfile(example),{permission:true}));assert.equal(s.getItem(profileStorageKey),'{broken');deleteAllProfiles(s);assert.equal(s.getItem('garden-key'),'journal');assert.throws(()=>makeProfile({...example,birth:{...example.birth,date:'1979-02-31'}}),/date/);assert.throws(()=>makeProfile({...example,birth:{...example.birth,timeZone:'not-a-zone'}}),/zone/);assert.throws(()=>makeProfile({...example,birth:{...example.birth,coordinates:{latitude:91,longitude:0}}}),/coordinates/)});

test('self shortcut is explicit, unique, survives rename, and clears with deletion',()=>{
 const s=local(),a=makeProfile(example),b=makeProfile({...example,id:'two',name:'Other'});
 saveProfile(s,a,{permission:true});assert.equal(readPreferredProfile(s),undefined);
 saveProfile(s,b,{permission:true});assert.equal(readPreferredProfile(s),undefined);
 setPreferredProfile(s,'one');assert.equal(readPreferredProfile(s).id,'one');
 saveProfile(s,{...a,name:'Renamed A'},{permission:true,replaceId:'one'});
 assert.equal(readPreferredProfile(s).name,'Renamed A');
 setPreferredProfile(s,'two');assert.equal(readPreferredProfile(s).id,'two');
 deleteProfile(s,'one');assert.equal(readPreferredProfile(s).id,'two');
 deleteProfile(s,'two');assert.equal(readPreferredProfile(s),undefined);assert.equal(s.getItem(preferredProfileKey),null);
 assert.throws(()=>setPreferredProfile(s,'missing'),/existing/);
 saveProfile(s,a,{permission:true});setPreferredProfile(s,'one');setPreferredProfile(s,null);
 assert.equal(readPreferredProfile(s),undefined);assert.equal(readProfiles(s).length,1);
 setPreferredProfile(s,'one');deleteAllProfiles(s);assert.equal(s.getItem(preferredProfileKey),null);
});
