import asset from '../utils/asset';

const DB_KEY = 'roka-db-v1';

/**
 * Local modification: a WebSocket look-alike that talks to the Kaetram server code running in a
 * Web Worker in this same page (public/offline/server-worker.js), so no server process is needed.
 * Enabled with `?offline=1`. Only the transport differs; packets are the same JSON strings.
 */
export default class LocalSocket extends EventTarget {
    public static readonly OPEN = 1;

    public readyState = 0; // CONNECTING

    private worker: Worker;
    private id = Math.random().toString(36).slice(2);

    public constructor() {
        super();

        this.worker = new Worker(asset('/offline/server-worker.js'), { type: 'module' });

        // ROKA P1-01: accounts live in the worker's file-database; the page keeps the snapshot in localStorage.
        let snapshot: unknown;

        try {
            snapshot = JSON.parse(globalThis.localStorage?.getItem(DB_KEY) ?? 'null');
        } catch {
            // Storage blocked (private window, sandbox): accounts last until the page is closed.
        }

        this.worker.postMessage({ t: 'init', db: snapshot });

        this.worker.addEventListener('error', () => this.dispatchEvent(new Event('error')));
        this.worker.addEventListener('message', (event: MessageEvent) => {
            let { t, d, code, reason } = event.data;

            if (t === 'db') {
                try {
                    globalThis.localStorage?.setItem(DB_KEY, JSON.stringify(event.data.d));
                } catch {
                    // Storage full or blocked; keep playing, saving is skipped.
                }
            } else if (t === 'ready') {
                this.readyState = 1;
                this.worker.postMessage({ t: 'open', id: this.id });
                this.dispatchEvent(new Event('open'));
            } else if (t === 'msg') {
                this.dispatchEvent(new MessageEvent('message', { data: d }));
            } else if (t === 'close') {
                this.readyState = 3;
                this.dispatchEvent(Object.assign(new Event('close'), { code, reason }));
            }
        });
    }

    public send(data: string): void {
        this.worker.postMessage({ t: 'msg', id: this.id, d: data });
    }

    public close(): void {
        this.readyState = 3;
        this.worker.postMessage({ t: 'close', id: this.id });
        this.worker.terminate();
    }
}
