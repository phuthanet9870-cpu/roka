/**
 * Packs the built client (packages/client/dist) into a handful of files for hosting as a single
 * self-contained page (e.g. a claude.ai Artifact): index.html + index.json + pack*.wasm (binary container; .wasm is one of the binary types artifacts serve).
 * Usage: node artifact/pack.mjs <outDir>
 */
import fs from 'node:fs';
import path from 'node:path';
import esbuild from '../../../node_modules/esbuild/lib/main.js';

let dist = path.resolve(import.meta.dirname, '../dist'),
    out = path.resolve(process.argv[2] ?? './artifact-out'),
    MAX = 14 * 1024 * 1024;

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8'),
    entry = html.match(/src=\/_astro\/(hoisted\.[a-z0-9]+\.js)/)[1],
    cssFile = html.match(/href=\/_astro\/(index\.[a-z0-9]+\.css)/)[1];

// 1. Whole client (hoisted entry + its chunks) as one ES module.
let bundle = await esbuild.build({
    entryPoints: [path.join(dist, '_astro', entry)],
    bundle: true, write: false, format: 'esm', minify: true, logLevel: 'warning'
});

let entries = new Map(); // published path -> Buffer
entries.set('client.js', Buffer.from(bundle.outputFiles[0].text));
entries.set('app.css', fs.readFileSync(path.join(dist, '_astro', cssFile)));
entries.set('app.html', Buffer.from(html.slice(html.indexOf('<body')).replace(/^<body[^>]*>/, '').replace(/<script[\s\S]*$/, '')));
entries.set('/offline/server-worker.js', fs.readFileSync(path.join(dist, 'offline/server-worker.js')));

let bodyClass = html.match(/<body class=([^ >]+)/)?.[1] ?? '';

// 2. Static assets used by the game.
for (let dir of ['img', 'audio', 'fonts'])
    (function walk(d) {
        for (let f of fs.readdirSync(d, { withFileTypes: true })) {
            let p = path.join(d, f.name);
            if (f.isDirectory()) walk(p);
            else if (!/\.(br|gz|map)$/.test(f.name)) entries.set('/' + path.relative(dist, p), fs.readFileSync(p));
        }
    })(path.join(dist, dir));

let mime = (p) => ({ png: 'image/png', mp3: 'audio/mpeg', ttf: 'font/ttf', woff: 'font/woff', svg: 'image/svg+xml', js: 'text/javascript',
    css: 'text/css', html: 'text/html', json: 'application/json', gif: 'image/gif', jpg: 'image/jpeg', ogg: 'audio/ogg' })[p.split('.').pop()] ?? 'application/octet-stream';

// 3. Pack into <= 14 MB binary files.
let files = {}, packs = [], cur = [], size = 0;
let flush = () => {
    if (!cur.length) return;
    let name = `pack${packs.length}.wasm`;
    fs.writeFileSync(path.join(out, name), Buffer.concat(cur));
    packs.push(name); cur = []; size = 0;
};
for (let [p, buf] of entries) {
    if (size + buf.length > MAX) flush();
    files[p] = [packs.length, size, buf.length, mime(p)];
    cur.push(buf); size += buf.length;
}
flush();
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ packs, files, bodyClass }));

// 4. The page itself.
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.resolve(import.meta.dirname, 'page.html'), 'utf8'));
console.log(`Packed ${entries.size} files into ${packs.length} packs:`, packs.map((n) => (fs.statSync(path.join(out, n)).size / 1048576).toFixed(1) + 'MB').join(' '));
