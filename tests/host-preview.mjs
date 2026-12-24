import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';

const HOST = '127.0.0.1';
const DEFAULT_PORT = 5196;
const PRODUCT_ROOT = new URL('../../weitibao-next/product-next/', import.meta.url);
const DEMO_ROOT = new URL('../../weitibao-next/product-demo/assets/', import.meta.url);
const LOCAL_ROOT = new URL('../', import.meta.url);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webp': 'image/webp'
};

const files = new Map();
const add = (prefix, root, names) => {
  for (const name of names.split(' ')) files.set(prefix + name, new URL(name, root));
};
add('/', PRODUCT_ROOT, 'index.html base.css desk.css tasks.css settle.css clients.css atlas.css case.css assistant.css clients.js atlas.js case.js settle.js desk.js tasks.js assistant.js app.js assets/marks.js assets/portrait.webp assets/sky.webp assets/wei.webp');
add('/product-demo/assets/', DEMO_ROOT, 'vue.global.prod.js estate.webp tower.webp block.webp office.webp map.webp');
files.set('/__host/aurora-tokens.css', new URL('public/aurora-tokens.css', LOCAL_ROOT));
files.set('/__host/host-theme.css', new URL('tests/host-theme.css', LOCAL_ROOT));
files.set('/', files.get('/index.html'));

let port = DEFAULT_PORT;
const argv = process.argv.slice(2);
for (let index = 0; index < argv.length; index += 1) {
  if (argv[index] === '--port') port = Number(argv[++index]);
  else if (argv[index].startsWith('--port=')) port = Number(argv[index].slice('--port='.length));
}
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('端口无效');
  process.exit(1);
}

for (const file of new Set(files.values())) {
  try {
    if (!(await stat(file)).isFile()) throw new Error('不是文件');
  } catch (error) {
    console.error(`静态资源缺失或不可读：${file.pathname}（${error.code ?? error.message}）`);
    process.exit(1);
  }
}

const inject = (html, palette) => {
  const root = '<html lang="zh-CN">';
  if (!html.includes(root) || !html.includes('</head>')) throw new Error('原仓入口结构不符合预期');
  const links = '  <link rel="stylesheet" href="/__host/aurora-tokens.css">\n  <link rel="stylesheet" href="/__host/host-theme.css">\n</head>';
  return html
    .replace(root, `<html lang="zh-CN" data-ag-palette="${palette}">`)
    .replace('</head>', links);
};

const send = (res, status, body, type = 'text/plain; charset=utf-8', head = false) => {
  const data = Buffer.isBuffer(body) ? body : Buffer.from(body);
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': data.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(head ? undefined : data);
};

const server = createServer(async (req, res) => {
  const head = req.method === 'HEAD';
  if (req.method !== 'GET' && !head) return send(res, 405, '只支持 GET 和 HEAD\n', undefined, head);
  let url;
  try {
    url = new URL(req.url, `http://${HOST}`);
  } catch {
    return send(res, 400, '请求地址无效\n', undefined, head);
  }
  const file = files.get(url.pathname);
  if (!file) return send(res, 404, '路径不在静态资源白名单内\n', undefined, head);
  const type = TYPES[url.pathname.slice(url.pathname.lastIndexOf('.'))] ?? TYPES['.html'];
  try {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const values = url.searchParams.getAll('palette');
      if (values.length > 1 || (values.length && !['aurora-light', 'aurora-dark'].includes(values[0]))) {
        return send(res, 400, 'palette 仅支持 aurora-light 或 aurora-dark\n', undefined, head);
      }
      let html = await readFile(file, 'utf8');
      if (values[0]) html = inject(html, values[0]);
      return send(res, 200, html, type, head);
    }
    send(res, 200, await readFile(file), type, head);
  } catch (error) {
    console.error(error.message);
    send(res, 500, `读取失败：${error.code ?? error.message}\n`, undefined, head);
  }
});

server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `端口 ${HOST}:${port} 已被占用` : `启动失败：${error.message}`);
  process.exit(1);
});

server.listen(port, HOST, () => {
  console.log(`http://${HOST}:${port}/ 原版`);
  console.log(`http://${HOST}:${port}/?palette=aurora-light 浅色`);
  console.log(`http://${HOST}:${port}/?palette=aurora-dark 深色`);
});

const stop = () => server.close(() => process.exit(0));
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
