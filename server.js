import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import reading from './api/reading.js';
import natal from './api/natal.js';
import synastry from './api/synastry.js';
import livingSky from './api/living-sky.js';
import places from './api/places.js';

const routes = { '/api/reading': reading, '/api/natal': natal, '/api/living-sky': livingSky, '/api/places': places, '/api/synastry': synastry };

const assets = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/angle-learning.js': ['angle-learning.js', 'text/javascript'],
  '/node-learning.js': ['node-learning.js', 'text/javascript'],
  '/learning.js': ['learning.js', 'text/javascript'],
  '/learning-lessons.js': ['learning-lessons.js', 'text/javascript'],
  '/birth-date.js': ['birth-date.js', 'text/javascript'],
  '/birth-entry-flow.js': ['birth-entry-flow.js', 'text/javascript'],
  '/connected-narrative.js': ['connected-narrative.js', 'text/javascript'],
  '/chart-signatures.js': ['chart-signatures.js', 'text/javascript'],
  '/personal-natal-portrait.js': ['personal-natal-portrait.js', 'text/javascript'],
  '/personal-natal-portrait.css': ['personal-natal-portrait.css', 'text/css'],
  '/birth-profiles.js': ['birth-profiles.js', 'text/javascript'],
  '/celestial-portrait.js': ['celestial-portrait.js', 'text/javascript'],
  '/birthplace.js': ['birthplace.js', 'text/javascript'],
  '/house-insights.js': ['house-insights.js', 'text/javascript'],
  '/placement-definitions.js': ['placement-definitions.js', 'text/javascript'],
  '/placement-expression.js': ['placement-expression.js', 'text/javascript'],
  '/aspect-narrative.js': ['aspect-narrative.js', 'text/javascript'],
 '/placement-narrative.js': ['placement-narrative.js', 'text/javascript'],
  '/point-reading.js': ['point-reading.js', 'text/javascript'],
  '/compass-study.js': ['compass-study.js', 'text/javascript'],
  '/alchemical-compass.svg': ['alchemical-compass.svg', 'image/svg+xml'],
  '/reading-practice.js': ['reading-practice.js', 'text/javascript'],
  '/convergence.js': ['convergence.js', 'text/javascript'],
  '/transit-phase.js': ['transit-phase.js', 'text/javascript'],
  '/jupiter-phase.js': ['jupiter-phase.js', 'text/javascript'],
  '/transit-aspects.js': ['transit-aspects.js', 'text/javascript'],
  '/living-sky-reflection.js': ['living-sky-reflection.js', 'text/javascript'],
  '/sky-lens.js': ['sky-lens.js', 'text/javascript'],
  '/sky-lens-teaching.js': ['sky-lens-teaching.js', 'text/javascript'],
  '/one-sky-sample.js': ['one-sky-sample.js', 'text/javascript'],
  '/sky-reflection-export.js': ['sky-reflection-export.js', 'text/javascript'],
  '/sky-lens-sample.js': ['sky-lens-sample.js', 'text/javascript'],
  '/chronosphere.js': ['chronosphere.js', 'text/javascript'],
  '/seals.css': ['seals.css', 'text/css'],
  '/seals.js': ['seals.js', 'text/javascript'],
  '/instrument.css': ['instrument.css', 'text/css'],
  '/instrument-stone.webp': ['instrument-stone.webp', 'image/webp'],
  '/observatory-alchemical.webp': ['observatory-alchemical.webp', 'image/webp'],
  '/synastry-reading.js': ['synastry-reading.js', 'text/javascript'],
  '/learning-foundations.js': ['learning-foundations.js', 'text/javascript'],
  '/observatory.webp': ['observatory.webp', 'image/webp'],
  '/celestial-orbit.webp': ['celestial-orbit.webp', 'image/webp'],
  '/styles.css': ['styles.css', 'text/css'],
  '/chronosphere-nebula.webp': ['chronosphere-nebula.webp', 'image/webp'],
  '/sample-chart.svg': ['sample-chart.svg', 'image/svg+xml'],
  '/inner-star.webp': ['inner-star.webp', 'image/webp'],
  '/basalt.webp': ['basalt.webp', 'image/webp'],
};

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (Object.hasOwn(routes, path)) {
    await routes[path](req, res);
    return;
  }
  if (!Object.hasOwn(assets, path)) {
    res.writeHead(404).end('Page unavailable.');
    return;
  }
  const [file, type] = assets[path];
  try {
    const bytes = await readFile(new URL('./public/' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': type.startsWith('image/') ? type : type + '; charset=utf-8' }).end(bytes);
  } catch {
    res.writeHead(500).end('Page unavailable.');
  }
}).listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
