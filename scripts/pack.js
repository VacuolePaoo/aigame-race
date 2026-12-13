// The source also works directly via file://. This build just makes it easy to share one file.
const { readFileSync, mkdirSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const root = resolve(__dirname, '..');
const read = (name) => readFileSync(resolve(root, name), 'utf8');
function bundle() {
  return read('index.html')
    .replace(/<link rel="stylesheet" href="style.css"\s*\/?>/, () => `<style>\n${read('style.css')}\n</style>`)
    .replace(/<script src="([\w./-]+\.js)"><\/script>/g, (_, name) => `<script>\n${read(name)}\n</script>`)
    .replace(
      /"art\/(logo|icon)\.svg"/g,
      (_, name) => `"data:image/svg+xml;base64,${Buffer.from(read(`art/${name}.svg`)).toString('base64')}"`,
    );
}
if (require.main === module) {
  const dir = resolve(root, 'dist');
  mkdirSync(dir, { recursive: true });
  const html = bundle();
  if (/<script\s+src=|href="style.css"|"art\/(logo|icon)\.svg"/.test(html))
    throw new Error('Non-inline asset in portable file');
  const filename = resolve(dir, 'Coast-Rush.html');
  writeFileSync(filename, html);
  console.log(`Built ${filename} (${Buffer.byteLength(html)} bytes)`);
}
module.exports = bundle;
