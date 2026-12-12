// Build a self-contained playable file. All art, fonts, code and licenses
// travel with the HTML; no installation or network access needed to play.
const read = path => Bun.file(path).text();
const result = await Bun.build({
  entrypoints: ['src/main.js'],
  target: 'browser',
  format: 'esm',
  minify: true,
  splitting: false,
});
if (!result.success) throw new AggregateError(result.logs, 'Game bundle failed');
if (result.outputs.length !== 1) throw new Error('Expected a single game module');

const [template, styles, echoes, script, ...licenses] = await Promise.all([
  read('index.html'), read('styles.css'), read('src/echo.css'), result.outputs[0].text(),
  read('src/vendor/three.LICENSE'), read('art/pixel-license.txt'), read('art/spectral-license.txt'),
]);
let css = styles + '\n' + echoes;
const assets = new Set([...css.matchAll(/url\((art\/[^)]+)\)/g)].map(match => match[1]));
for (const path of assets) {
  const type = path.endsWith('.png') ? 'image/png' : 'font/ttf';
  const data = Buffer.from(await Bun.file(path).arrayBuffer()).toString('base64');
  css = css.replaceAll(`url(${path})`, `url(data:${type};base64,${data})`);
}
const html = template
  .replace(/<link rel="(?:preload|stylesheet)"[^>]*>/g, '')
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace('<script type="module" src="./src/main.js"></script>', () =>
    `<!--\n${licenses.join('\n\n')}\n-->\n<script type="module">${script.replaceAll('</script', '<\\/script')}</script>`);
const output = 'dist/Ecos-do-Eclipse-Anil.html';
console.log(`Wrote ${output} (${await Bun.write(output, html)} bytes)`);
