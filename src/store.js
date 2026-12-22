// Çalışma anında doldurulan veri deposu. boot.js, data/season.json dosyasını okuyup burayı doldurur.
import { KNOWN_STADIUMS, matchVenue } from './known.js';
import { autoModel } from './automodel.js';

export const TEAMS = {};
export const STADIUMS = {};
export const MATCHES = [];
export const LEAGUE_TEAMS = {};
export const CL_TEAMS = [];
export const ROUNDS = {};
export const ROUND_LABELS = {};
export const TABLES = {};
export const SCORERS = {};
export const META = {};
export let SEASON = '';

const STATUS = (s) => (['FT', 'AET', 'PEN', 'AWD', 'WO'].includes(s) ? 'ft' : ['NS', 'TBD'].includes(s) ? 'pre' : ['PST', 'CANC', 'ABD'].includes(s) ? 'pst' : 'live');

// API, sezondan sonra transfer olan oyuncuları iki kez sayabiliyor (38 haftalık ligde "66 maç, 30 gol") ve
// yeni kulübünü yazıyor. Oynanabilecek maçtan fazlası görünüyorsa yarıya böl, kulübü gol kayıtlarından bul.
function fixDoubled(list, lg, d, events) {
  const per = {}, ms = d.matches.filter((m) => m.lg === lg);
  for (const m of ms) for (const t of [m.home, m.away]) per[t] = (per[t] || 0) + 1;
  const max = Math.max(...Object.values(per)), last = (n) => String(n || '').split(' ').pop();
  return list.map((p) => {
    if (!p.apps || p.apps <= max) return p;
    const teams = {};
    for (const m of ms) for (const [t, pl, , , type] of events[m.id] || []) if (type !== 'O' && last(pl) === last(p.name) && String(pl)[0] === p.name[0]) teams[t] = (teams[t] || 0) + 1;
    const best = Object.entries(teams).sort((a, b) => b[1] - a[1])[0];
    return { ...p, n: Math.round(p.n / 2), pen: Math.round(p.pen / 2), apps: Math.round(p.apps / 2), team: best ? best[0] : null };
  }).sort((a, b) => b.n - a.n || a.pen - b.pen);
}

export function fill(d, events = {}) {
  Object.assign(META, d.meta || {});
  SEASON = d.meta.label;
  // stat kimliği → anahtar. Elle modellenmiş statlar tek anahtarda (k:...) birleşir.
  const key = {};
  for (const [id, v] of Object.entries(d.venues)) key[id] = v.known ? 'k:' + v.known : 'v' + id;
  const alias = (vid, team) => {
    const v = d.venues[vid], t = d.teams[team];
    if (!v || v.known || !t) return;
    const k = matchVenue(v.name, t.known); if (k) key[vid] = 'k:' + k;
  };
  for (const [id, t] of Object.entries(d.teams)) alias(t.venue, id);
  for (const m of d.matches) alias(m.venue, m.home);

  for (const [id, t] of Object.entries(d.teams)) {
    TEAMS[id] = { id, name: t.name, short: t.short, c: t.c, logo: t.logo || null, home: t.venue != null ? key[t.venue] : null };
  }
  for (const [id, v] of Object.entries(d.venues)) {
    const kk = key[id];
    if (kk.startsWith('k:')) {
      const s = KNOWN_STADIUMS[kk.slice(2)];
      const renamed = Object.entries(s.names || {}).filter(([y]) => +y <= d.meta.season).pop();
      STADIUMS[kk] = STADIUMS[kk] || { name: renamed ? renamed[1] : s.name, country: s.country, city: s.city, lon: s.lon, lat: s.lat, cap: v.cap || s.cap, area: s.area, model: s.model };
      if (v.cap) STADIUMS[kk].cap = v.cap;
      continue;
    }
    if (v.lat == null || v.lon == null) continue;
    STADIUMS[kk] = {
      name: v.name, country: v.country || 'XX', city: v.city || '', lon: v.lon, lat: v.lat, cap: v.cap || 0,
      model: autoModel(String(id), v.cap || 20000, v.colors || ['#888888', '#ffffff']),
    };
  }
  for (const [lg, L] of Object.entries(d.leagues)) {
    if (lg === 'CL') CL_TEAMS.push(...L.teams); else LEAGUE_TEAMS[lg] = L.teams;
    ROUNDS[lg] = L.maxRound; ROUND_LABELS[lg] = L.roundLabels || {};
    TABLES[lg] = L.table || [];
    (TABLES.__zones = TABLES.__zones || {})[lg] = L.zones || [];
    SCORERS[lg] = fixDoubled(L.scorers || [], lg, d, events);
  }
  let i = 0;
  for (const m of d.matches) {
    const venue = key[m.venue];
    const st = STADIUMS[venue] || (TEAMS[m.home] && STADIUMS[TEAMS[m.home].home]);
    if (!st || !TEAMS[m.home] || !TEAMS[m.away]) continue;
    const ev = events[m.id];
    MATCHES.push({
      id: i++, fid: m.id, date: m.date, time: m.time, lg: m.lg, round: m.round, home: m.home, away: m.away, venue: STADIUMS[venue] ? venue : TEAMS[m.home].home,
      status: STATUS(m.s), elapsed: m.el ?? null, hs: m.hs ?? null, as: m.as ?? null,
      goals: ev ? ev.map(([team, pl, min, extra, type]) => ({ team: String(team), pl: type === 'O' ? null : pl, min, extra: extra || 0, own: type === 'O', pen: type === 'P' })) : null,
    });
  }
  MATCHES.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  MATCHES.forEach((m, k) => { m.id = k; });
}
