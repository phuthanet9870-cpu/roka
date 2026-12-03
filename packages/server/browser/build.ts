/**
 * Bundles the REAL Kaetram server code (packages/server/src + packages/common) into a Web Worker
 * that runs inside the browser, so the game can be played with no server process.
 * Only the transport (uWebSockets), database (MongoDB), hub/Discord/Express and a few Node built-ins
 * are replaced by browser shims; all game logic is the unmodified upstream code.
 *
 *   yarn tsx browser/build.ts   ->  ../client/public/offline/server-worker.js
 */
import fs from 'node:fs';
import path from 'node:path';

import esbuild from 'esbuild';
import dotenv from 'dotenv-extended';
import dotenvParseVariables from 'dotenv-parse-variables';

let root = path.resolve(import.meta.dirname ?? '.', '../../..'),
    here = path.resolve(root, 'packages/server/browser'),
    outfile = path.resolve(root, 'packages/client/public/offline/server-worker.js');

// Build the config the same way packages/common/config.ts does, but at build time.
let env = dotenv.load({ path: path.join(root, '.env'), defaults: path.join(root, '.env.defaults') }),
    parsed = dotenvParseVariables(env) as Record<string, unknown>,
    config: Record<string, unknown> = {};

for (let key in parsed)
    config[
        key.toLowerCase().replace(/([_-][a-z])/g, (g) => g.toUpperCase().replace('-', '').replace('_', ''))
    ] = parsed[key];

Object.assign(config, {
    database: 'file',
    skipDatabase: false,
    hubEnabled: false,
    apiEnabled: false,
    discordEnabled: false,
    tutorialEnabled: false, // offline build: spawn in the real world instead of the locked tutorial room
    debugging: false
});
config.hubHost ||= config.host;
config.hubWsHost ||= config.hubHost;
config.adminHost ||= config.hubHost;
config.remoteServerHost ||= config.host;

if (!config.acceptLicense) throw new Error('Set ACCEPT_LICENSE=true in .env (see LICENSE and LICENSE_OPL).');

let shim = (name: string) => fs.readFileSync(path.join(here, 'shims', name), 'utf8');

let stubs: Record<string, string> = {
    'node:fs': 'fs.ts',
    'node:fs/promises': 'fs.ts',
    'node:path': 'path.ts',
    'node:process': 'process.ts',
    'node:crypto': 'crypto.ts',
    'node:zlib': 'zlib.ts',
    uws: 'empty.ts',
    mongodb: 'mongodb.ts',
    websocket: 'empty.ts',
    express: 'empty.ts',
    'discord.js': 'empty.ts',
    axios: 'empty.ts',
    '@sentry/node': 'empty.ts',
    '@sentry/tracing': 'empty.ts',
    'dotenv-extended': 'empty.ts',
    'dotenv-parse-variables': 'empty.ts'
};

await esbuild.build({
    entryPoints: [path.join(here, 'worker.ts')],
    outfile,
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
    sourcemap: false,
    logLevel: 'warning',
    loader: { '.json': 'json' },
    define: { 'process.env.NODE_ENV': '"production"', global: 'globalThis' },
    plugins: [
        {
            name: 'kaetram-browser',
            setup(build) {
                build.onResolve({ filter: /.*/ }, (args) => {
                    if (stubs[args.path])
                        return { path: path.join(here, 'shims', stubs[args.path]) };
                });

                // Replacement modules, matched by the file that would otherwise be loaded.
                build.onLoad({ filter: /packages\/common\/config\.ts$/ }, () => ({
                    contents: `let config = ${JSON.stringify(config)};
export default config;
export function exposedConfig(...keys) { let o = {}; for (let k of keys) o[k] = config[k]; return o; }`,
                    loader: 'ts'
                }));
                build.onLoad({ filter: /packages\/common\/util\/log\.ts$/ }, () => ({
                    contents: shim('log.ts'),
                    loader: 'ts',
                    resolveDir: path.join(here, 'shims')
                }));
                build.onLoad({ filter: /packages\/server\/src\/network\/sockets\/uws\.ts$/ }, () => ({
                    contents: shim('loopback-socket.ts'),
                    loader: 'ts',
                    resolveDir: path.join(root, 'packages/server/src/network/sockets')
                }));
            }
        }
    ]
});

console.log(`Wrote ${outfile} (${Math.round(fs.statSync(outfile).size / 1024)} KB)`);
