import { json, readJson } from '../lib/json-request.js';

export default async function handler(req, res) {
  const input = await readJson(req, res);
  if (input === undefined) return;
  const place = typeof input?.place === 'string' ? input.place.trim() : '';
  if (place.length < 2 || place.length > 160) {
    return json(res, 400, { message: 'Enter the city or town where you were born.' });
  }
  const city = place.split(',')[0].trim();
  if (city.length < 2) return json(res, 400, { message: 'Enter a city or town before the region and country.' });

  try {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.search = new URLSearchParams({ name: city, count: '15', language: 'en', format: 'json' });
    const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!response.ok) throw new Error('Location lookup unavailable');
    const { results = [] } = await response.json();
    const places = results.filter((item) => item.name && item.timezone).map((item) => ({
      label: [...new Set([item.name, item.admin1, item.country].filter(Boolean))].join(', '),
      timeZone: item.timezone,
    }));
    const unique = [...new Map(places.map((item) => [item.label + '|' + item.timeZone, item])).values()];
    return json(res, 200, { places: unique });
  } catch {
    return json(res, 503, { message: 'Birthplace search is temporarily unavailable. You can enter the birth time zone directly.' });
  }
}
