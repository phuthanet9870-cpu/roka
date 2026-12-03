import fs from 'node:fs';
import path from 'node:path';

import type { Snapshot, Storage } from './filedb';

/** JSON-file storage for the Node server. Writes to a temp file then renames, so a crash never leaves a half file. */
export default class NodeFileStorage implements Storage {
    public constructor(private file: string) {}

    public load(): Snapshot | undefined {
        try {
            return JSON.parse(fs.readFileSync(this.file, 'utf8')) as Snapshot;
        } catch {
            return undefined;
        }
    }

    public save(data: Snapshot): void {
        fs.mkdirSync(path.dirname(this.file), { recursive: true });

        let temporary = `${this.file}.tmp`;

        fs.writeFileSync(temporary, JSON.stringify(data));
        fs.renameSync(temporary, this.file);
    }
}
