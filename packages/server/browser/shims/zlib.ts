import { deflate, gzip } from 'pako';

// Same wire format as Node's zlib.deflateSync / gzipSync; the client already inflates with pako.
function wrap(bytes: Uint8Array) {
    return {
        toString(_enc?: string) {
            let s = '';
            for (let i = 0; i < bytes.length; i += 0x8000)
                s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            return btoa(s);
        }
    };
}
let zlib = { gzipSync: (d: string) => wrap(gzip(d)), deflateSync: (d: string) => wrap(deflate(d)) };
export default zlib;
export let { gzipSync, deflateSync } = zlib;
