const { createServer } = require('node:http');
const bundle = require('./pack');
const port = Number(process.env.PORT || 4173);
const host = '127.0.0.1';
const server = createServer((req, res) => {
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404);
    res.end();
    return;
  }
  try {
    const page = bundle();
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(page);
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end('Build error');
  }
});
server.listen(port, host, () => console.log(`Coast Rush: http://${host}:${server.address().port}`));
