// Siteyi dist/ klasörüne derler: dist/index.html + dist/data/*.json
import * as esbuild from 'esbuild';
import fs from 'node:fs/promises';

const r = await esbuild.build({ entryPoints: ['src/boot.js'], bundle: true, minify: true, format: 'iife', write: false, loader: { '.json': 'json' }, target: 'es2020', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
// yazı tipleri dosyanın içine gömülür (Türkçe harfler latin-ext'te)
const face = async (pkg, family) => (await Promise.all([['latin-ext', 'U+0100-02BA,U+1E00-1E9F,U+20A0-20C0'], ['latin', 'U+0000-00FF,U+0131,U+2000-206F,U+2122,U+2190-2193,U+2212']].map(async ([sub, range]) =>
  `@font-face{font-family:"${family}";font-weight:1 1000;font-display:swap;src:url(data:font/woff2;base64,${(await fs.readFile(`node_modules/@fontsource-variable/${pkg}/files/${pkg}-${sub}-wght-normal.woff2`)).toString('base64')}) format("woff2");unicode-range:${range}}`))).join('');
const fonts = (await face('sofia-sans', 'Sofia Sans')) + (await face('sofia-sans-extra-condensed', 'Sofia Sans XC'));
const html = (await fs.readFile('src/index.html', 'utf8')).replace('/*FONTS*/', () => fonts).replace('<script>/*APP*/</script>', () => '<script>' + js + '</script>');
await fs.mkdir('dist/data', { recursive: true });
await fs.writeFile('dist/index.html', html);
for (const f of ['season.json', 'events.json', 'demo.json']) { try { await fs.copyFile('data/' + f, 'dist/data/' + f); } catch { /* yoksa geç */ } }
await fs.writeFile('dist/.nojekyll', '');
console.log('dist/index.html', (html.length / 1024).toFixed(0), 'KB');
