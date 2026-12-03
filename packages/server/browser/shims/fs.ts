// No filesystem in the browser: nothing is cached or logged to disk.
let fs = {
    existsSync: () => false,
    readFile: (_p: string, _e: string, cb: (e: Error | null, d?: string) => void) => cb(new Error('no fs')),
    mkdir: (_p: string, _o: unknown, cb: (e: Error | null) => void) => cb(null),
    mkdirSync: () => undefined,
    writeFile: (_p: string, _d: string, cb: (e: Error | null) => void) => cb(null),
    createWriteStream: () => ({ write: () => true, end: () => undefined }),
    stat: () => Promise.reject(new Error('no fs'))
};
export default fs;
export let { existsSync, readFile, mkdir, mkdirSync, writeFile, createWriteStream, stat } = fs;
