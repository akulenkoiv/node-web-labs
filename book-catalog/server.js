const { execFile } = require('node:child_process');
const { readFile } = require('node:fs/promises');
const { createServer } = require('node:http');
const { join } = require('node:path');

const assets = new Map([
  ['/', ['html/index.html', 'text/html; charset=utf-8']],
  ['/html/index.html', ['html/index.html', 'text/html; charset=utf-8']],
  ['/css/style.css', ['css/style.css', 'text/css; charset=utf-8']],
  ['/lib/handlebars.js', [require.resolve('handlebars/dist/handlebars.min.js'), 'text/javascript; charset=utf-8']],
  ['/template/template.js', ['template/template.js', 'text/javascript; charset=utf-8']],
  ['/business/catalog.js', ['business/catalog.js', 'text/javascript; charset=utf-8']],
  ['/js/app.js', ['js/app.js', 'text/javascript; charset=utf-8']],
  ['/resource/books.jpg', ['resource/books.jpg', 'image/jpeg']],
  ['/resource/book.png', ['resource/book.png', 'image/png']]
]);

const port = Number(process.env.PORT || 3006);
const url = `http://localhost:${port}/`;

createServer(async (request, response) => {
  const asset = assets.get(request.url);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }

  const [name, type] = asset;
  const file = name.startsWith('/') ? name : join(__dirname, name);
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': type }).end(content);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => {
  console.log(url);
  if (process.argv.includes('--open')) {
    execFile('open', [url]);
  }
});
