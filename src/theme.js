// Lig temaları: tek düz renk + tek motif. f1 zemin, on üstündeki yazı, tone motif, acc seçili gün.
export const THEMES = {
  ALL: { name: 'Tüm ligler', short: 'Tümü', f1: '#FFC72C', on: '#17191B', tone: '#F2B200', acc: '#17191B', accOn: '#FFC72C', brand: '#17191B' },
  SL: { name: 'Süper Lig', short: 'Süper Lig', f1: '#D3122A', on: '#FFFFFF', tone: '#B40B20', acc: '#FFFFFF', accOn: '#B40B20', brand: '#C8102E', country: 'TR' },
  PL: { name: 'Premier League', short: 'Premier League', f1: '#3D0A45', on: '#FFFFFF', tone: '#5A1465', acc: '#00F088', accOn: '#2A0330', brand: '#5A1465', country: 'GB' },
  LL: { name: 'LaLiga', short: 'LaLiga', f1: '#FF6B3D', on: '#1C0E08', tone: '#F4582A', acc: '#1C0E08', accOn: '#FFB89F', brand: '#C93E10', country: 'ES' },
  BL: { name: 'Bundesliga', short: 'Bundesliga', f1: '#1B1C1E', on: '#FFFFFF', tone: '#D3122A', acc: '#FFFFFF', accOn: '#1B1C1E', brand: '#1B1C1E', country: 'DE' },
  SA: { name: 'Serie A', short: 'Serie A', f1: '#1669C9', on: '#FFFFFF', tone: '#0F58AE', acc: '#FFFFFF', accOn: '#0F58AE', brand: '#0F58AE', country: 'IT' },
  L1: { name: 'Ligue 1', short: 'Ligue 1', f1: '#DDF247', on: '#0C2149', tone: '#CBE12B', acc: '#0C2149', accOn: '#DDF247', brand: '#0C2149', country: 'FR' },
  CL: { name: 'Şampiyonlar Ligi', short: 'Şampiyonlar Ligi', f1: '#14257E', on: '#FFFFFF', tone: '#2D42AE', acc: '#FFFFFF', accOn: '#14257E', brand: '#14257E', country: 'EU' },
};

function star(cx, cy, R, r) {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); }
  return d + 'z';
}
// Başlık bloğunun sağına, çapraz duran tek motif (430×220)
export function motif(lg) {
  const c = THEMES[lg].tone, line = `fill="none" stroke="${c}" stroke-width="5"`;
  const g = {
    // ceza sahası çizgileri
    ALL: `<g transform="translate(400 60) rotate(-18)" ${line}><rect x="-90" y="-150" width="300" height="300"/><rect x="60" y="-68" width="150" height="136"/><path d="M-90 -58a72 72 0 0 0 0 116"/><circle cx="-10" cy="0" r="3" fill="${c}"/></g>`,
    SL: `<g transform="translate(340 84) rotate(-18)" fill="${c}"><path d="M46 -86a108 108 0 1 0 0 172a88 88 0 1 1 0 -172z"/><path transform="rotate(18 66 0)" d="${star(66, 0, 42, 16)}"/></g>`,
    PL: `<g transform="translate(396 0) skewX(-28)" fill="${c}"><rect x="0" width="26" height="240"/><rect x="44" width="8" height="240" fill="#00F088"/><rect x="70" width="60" height="240"/><rect x="146" width="8" height="240" fill="#FF2D87"/><rect x="172" width="90" height="240"/></g>`,
    LL: `<g transform="translate(372 60)" fill="${c}"><circle r="46"/>${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M62 -9L240 -34V34L62 9z"/>`).join('')}</g>`,
    BL: `<g transform="translate(392 0) skewX(-28)" fill="${c}"><rect width="44" height="240"/><rect x="66" width="44" height="240"/><rect x="132" width="150" height="240"/></g>`,
    SA: `<g transform="translate(386 0) skewX(-28)"><rect width="230" height="240" fill="${c}"/><rect x="40" width="20" height="240" fill="#0B9A50"/><rect x="60" width="20" height="240" fill="#fff"/><rect x="80" width="20" height="240" fill="#D3222F"/></g>`,
    L1: `<g transform="translate(330 70) rotate(-18)" ${line}>${[[0, 0], [104, 0], [52, 90], [52, -90], [-52, 90], [156, 90]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 -60L52 -30V30L0 60L-52 30V-30z"/>`).join('')}</g>`,
    CL: `<g fill="${c}">${[[356, 70, 62], [262, 40, 18], [286, 142, 26], [404, 168, 20], [214, 104, 10], [230, 186, 13], [340, 196, 9], [300, 16, 8]].map(([x, y, R]) => `<path transform="rotate(-18 ${x} ${y})" d="${star(x, y, R, R * 0.42)}"/>`).join('')}</g>`,
  }[lg];
  return `<svg viewBox="0 0 430 220" aria-hidden="true">${g}</svg>`;
}
