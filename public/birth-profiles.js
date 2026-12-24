// Private, explicitly saved birth inputs only. Never chart results, journal
// entries, account identifiers, or comparison consent. No network calls.
export const profileStorageKey = 'celestial-architecture.birth-profiles.v1';
export const preferredProfileKey = 'celestial-architecture.my-profile.v1';
const maxProfiles = 100;
const clean = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
const validDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0,4)) < 1900) return false;
  const d = new Date(value + 'T00:00:00Z');
  return Number.isFinite(d.valueOf()) && d.toISOString().slice(0,10) === value;
};
const validZone = (zone) => {
  if (typeof zone !== 'string' || zone.length > 80 || !/^(?:UTC|[A-Za-z0-9_+.-]+(?:\/[A-Za-z0-9_+.-]+)+)$/.test(zone)) return false;
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); return true; } catch { return false; }
};

export function sanitizeBirth(birth, placeLabel = '') {
  if (!birth || !validDate(birth.date) || !validZone(birth.timeZone)) throw new Error('Birth date or time zone is invalid.');
  const precision = birth.timePrecision ?? (birth.time === null ? 'unknown' : 'exact');
  if (!['exact','approximate','unknown'].includes(precision) ||
      (precision === 'unknown' ? birth.time !== null : typeof birth.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(birth.time))) {
    throw new Error('Birth clock time or precision is invalid.');
  }
  const out = {date:birth.date,time:birth.time,timePrecision:precision,timeZone:birth.timeZone};
  if (birth.occurrence !== undefined) {
    if (precision !== 'exact' || !['earlier','later'].includes(birth.occurrence)) throw new Error('Birth time occurrence is invalid.');
    out.occurrence = birth.occurrence;
  }
  if (birth.coordinates !== undefined && birth.coordinates !== null) {
    const {latitude,longitude} = birth.coordinates;
    if (!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180) throw new Error('Birthplace coordinates are invalid.');
    const label=clean(placeLabel,160);
    if (!label) throw new Error('The matched birthplace label is missing.');
    out.coordinates={latitude,longitude};
    return {birth:out,placeLabel:label};
  }
  return {birth:out,placeLabel:''};
}

export function makeProfile({name,birth,placeLabel,permission,id=crypto.randomUUID()}) {
  if (permission !== true) throw new Error('Confirm permission before saving birth details.');
  const title=clean(name,80);
  if (!title) throw new Error('Enter a nickname for this profile.');
  if (typeof id !== 'string'||!id||id.length>100) throw new Error('Invalid profile ID.');
  return {id,name:title,...sanitizeBirth(birth,placeLabel)};
}

function validateProfiles(value) {
  if (!Array.isArray(value)||value.length>maxProfiles) throw new Error('Saved profiles are damaged or unsupported.');
  const ids=new Set();
  return value.map(record=>{
    if (!record || typeof record.id !== 'string'||ids.has(record.id)) throw new Error('Saved profiles are damaged or unsupported.');
    ids.add(record.id);
    return makeProfile({...record,permission:true});
  });
}

export function readProfiles(storage) {
  const raw=storage.getItem(profileStorageKey);
  if (raw===null) return [];
  return validateProfiles(JSON.parse(raw));
}

export function saveProfile(storage,profile,{replaceId,permission}={}) {
  const current=readProfiles(storage);
  const validated=makeProfile({...profile,permission,id:replaceId??profile.id});
  if (replaceId && !current.some(p=>p.id===replaceId)) throw new Error('That saved profile is no longer present. Save a new profile instead.');
  if (!replaceId && current.some(p=>p.id===validated.id)) throw new Error('Profile already exists. Select update to replace it.');
  const next=replaceId?current.map(p=>p.id===replaceId?validated:p):[...current,validated];
  if(next.length>maxProfiles)throw new Error('The library holds up to 100 profiles. Delete one before saving another.');
  storage.setItem(profileStorageKey,JSON.stringify(next));
  return next;
}

// A shortcut is explicit, separate from saved birth inputs, and never infers ownership.
export function readPreferredProfile(storage, records=readProfiles(storage)) {
  const id=storage.getItem(preferredProfileKey);
  return records.find(profile=>profile.id===id);
}
export function setPreferredProfile(storage,id) {
  if(id===null){storage.removeItem(preferredProfileKey);return;}
  if(!readProfiles(storage).some(profile=>profile.id===id))throw new Error('Choose an existing saved profile.');
  storage.setItem(preferredProfileKey,id);
}

export function deleteProfile(storage,id) {
  const next=readProfiles(storage).filter(profile=>profile.id!==id);
  if(next.length) storage.setItem(profileStorageKey,JSON.stringify(next));
  else storage.removeItem(profileStorageKey);
  if(storage.getItem(preferredProfileKey)===id)storage.removeItem(preferredProfileKey);
  return next;
}

export function deleteAllProfiles(storage) { storage.removeItem(profileStorageKey); storage.removeItem(preferredProfileKey); }

export function matchingOccurrence(saved,birth) {
  if(!saved||!birth||saved.timePrecision!=='exact'||birth.timePrecision!=='exact')return undefined;
  if(saved.date!==birth.date||saved.time!==birth.time||saved.timeZone!==birth.timeZone)return undefined;
  return ['earlier','later'].includes(saved.occurrence)?saved.occurrence:undefined;
}
