const palettes = {
  Fire: { signs: ['Aries', 'Leo', 'Sagittarius'], sky: '#442440', glow: '#ffbd81', land: '#713f51', motif: 'radiant peaks' },
  Earth: { signs: ['Taurus', 'Virgo', 'Capricorn'], sky: '#253c44', glow: '#e9c891', land: '#3e5d57', motif: 'layered stone terraces' },
  Air: { signs: ['Gemini', 'Libra', 'Aquarius'], sky: '#292746', glow: '#c6d9ff', land: '#444c75', motif: 'open arches and wind-swept ridges' },
  Water: { signs: ['Cancer', 'Scorpio', 'Pisces'], sky: '#202c50', glow: '#95e2d5', land: '#2c5b71', motif: 'a tidal horizon' },
};

export function portraitInfluences(reading, theme = reading.themes[0]) {
  const ids = new Set(theme.evidenceReferences);
  return reading.sourceReferences.filter(({ id, kind, body, sign, bodies }) =>
    kind === 'calculated' && ids.has(id) && ((body && sign) || (id.startsWith('aspect-') && bodies?.length === 2)))
    .sort((a, b) => Number(b.id === theme.focusId) - Number(a.id === theme.focusId));
}

export function drawCelestialPortrait(ctx, influences, width, height) {
  const placements = influences.filter(({ sign }) => sign);
  const focal = placements[0];
  if (!focal) return;
  const [element, style] = Object.entries(palettes).find(([, palette]) => palette.signs.includes(focal.sign));
  const seedText = influences.map(({ label, longitude, orb }) => [label, longitude, orb].join('|')).join('/');
  let seed = 2166136261;
  for (const character of seedText) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#0a0d20');
  sky.addColorStop(.67, style.sky);
  sky.addColorStop(1, '#101626');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const horizon = height * .68;
  const cx = width * (.42 + random() * .16);
  const cy = height * .33;
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, height * .31);
  halo.addColorStop(0, style.glow + 'b6');
  halo.addColorStop(.25, style.glow + '42');
  halo.addColorStop(1, style.glow + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 160; i += 1) {
    const x = random() * width;
    const y = random() * horizon;
    ctx.fillStyle = i % 5 ? '#e7d7c37a' : style.glow;
    ctx.fillRect(x, y, i % 17 ? 1.2 : 3, i % 17 ? 1.2 : 3);
  }
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = style.glow + '98';
  for (const r of [height * .085, height * .12, height * .17]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r, 0, 0, Math.PI);
    ctx.ellipse(cx, cy, r, r, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  const stars = new Map();
  for (const [index, placement] of placements.entries()) {
    const angle = placement.longitude === undefined
      ? Math.PI * (1.22 + index * .42)
      : (placement.longitude - 90) * Math.PI / 180;
    const distance = height * (.12 + index * .05);
    stars.set(placement.body, { x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance });
  }
  for (const { bodies } of influences.filter((fact) => fact.bodies)) {
    const [a, b] = bodies.map((body) => stars.get(body));
    if (!a || !b) continue;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  for (const { x, y } of stars.values()) {
    ctx.fillStyle = '#fff0ca';
    ctx.fillRect(x - 4, y - 4, 8, 8);
  }

  for (let layer = 0; layer < 5; layer += 1) {
    const baseline = horizon + layer * height * .062;
    const relief = height * (element === 'Water' ? .03 : element === 'Fire' ? .19 : .12);
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i <= 24; i += 1) {
      const x = i * width / 24;
      const crest = Math.sin(i * .75 + layer * 1.15) * .29 + random() * .55;
      ctx.lineTo(x, baseline - crest * relief);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = layer < 2 ? style.land + (layer ? 'db' : '94') : ['#26283a', '#1e2132', '#131929'][layer - 2];
    ctx.fill();
    ctx.strokeStyle = style.glow + '48';
    ctx.stroke();
  }

  if (element === 'Air') {
    ctx.lineWidth = 3;
    ctx.strokeStyle = style.glow + 'a2';
    for (let i = 0; i < 3; i += 1) {
      const x = width * (.25 + i * .25);
      ctx.beginPath();
      ctx.arc(x, height * .79, height * .075, Math.PI, 0);
      ctx.stroke();
    }
  }
  if (element === 'Water') {
    for (let i = 0; i < 18; i += 1) {
      ctx.fillStyle = style.glow + '55';
      ctx.fillRect(cx - random() * width * .12, horizon + i * height * .015, random() * width * .24, 1.5);
    }
  }

  ctx.strokeStyle = '#d3ad738c';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, width - 32, height - 32);
  return { focal, element, motif: style.motif };
}
