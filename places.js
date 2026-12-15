import { json, readJson } from '../lib/json-request.js';

const normalizeCode = (value) => value.toUpperCase().replace(/[\s-]/g, '');

async function searchPlaces(query, signal) {
  const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
  url.search = new URLSearchParams({ name: query, count: '14', language: 'en', format: 'json' });
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Location lookup unavailable');
  const { results = [] } = await response.json();
  return results.filter((item) => item.name && item.timezone);
}

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  const query = typeof input?.place === 'string' ? input.place.trim().replace(/\s+/g, ' ') : '';
  if (query.length < 3 || query.length > 160) {
    return json(res, 400, { message: 'Enter at least three characters of a city or postal code.' });
  }

  try {
    const signal = AbortSignal.timeout(5000);
    let results = await searchPlaces(query, signal);
    const city = query.split(',')[0].trim();
    if (!results.length && city !== query && city.length >= 3) results = await searchPlaces(city, signal);
    const places = results.map((item) => {
      const postalCode = item.postcodes?.find((code) => normalizeCode(code) === normalizeCode(query));
      const label = [...new Set([item.name, item.admin1, item.country, postalCode].filter(Boolean))].join(', ');
      const coordinates = Number.isFinite(item.latitude) && Number.isFinite(item.longitude)
        ? { latitude: item.latitude, longitude: item.longitude }
        : undefined;
      return { label, timeZone: item.timezone, coordinates, ...(postalCode ? { postalCode } : {}) };
    });
    const unique = [...new Map(places.map((item) => [item.label + '|' + item.timeZone, item])).values()];
    return json(res, 200, { places: unique.slice(0, 9) });
  } catch {
    return json(res, 503, { message: 'Birthplace search is temporarily unavailable. Enter the birth time zone to continue.' });
  }
}
