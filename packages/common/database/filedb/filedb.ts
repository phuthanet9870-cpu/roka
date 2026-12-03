/**
 * ROKA P1-01: small MongoDB-driver-compatible document store (subset used by common/database/mongodb).
 * Supports: collection(name).find(filter).toArray(), findOne, insertOne, updateOne($set/$unset, upsert),
 * deleteOne, countDocuments, aggregate (returns [] - leaderboards are not implemented here).
 * Filters are top-level equality only (that is all the game code uses). Documents persist through a
 * `Storage` adapter so the same code runs on Node (JSON file) and in the browser worker (snapshot messages).
 */

export type Doc = Record<string, unknown>;
export type Snapshot = { [collection: string]: Doc[] };

export interface Storage {
    load(): Snapshot | undefined;
    save(data: Snapshot): void;
}

let counter = 0;

function newId(): string {
    counter++;

    return (
        Date.now().toString(16).padStart(12, '0') +
        Math.floor(Math.random() * 0xff_ff_ff_ff_ff)
            .toString(16)
            .padStart(10, '0') +
        counter.toString(16).padStart(2, '0').slice(-2)
    );
}

// ObjectId instances (real or ours) and plain strings compare by their string form.
let same = (a: unknown, b: unknown): boolean =>
    a === b || (a != undefined && b != undefined && typeof a === 'object' && String(a) === String(b)) ||
    (typeof b === 'object' && b != undefined && String(a) === String(b));

let matches = (doc: Doc, filter: Doc): boolean => {
    for (let key in filter) if (!same(doc[key], filter[key])) return false;

    return true;
};

let clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

class Cursor {
    public constructor(private docs: Doc[]) {}

    public toArray(): Promise<Doc[]> {
        return Promise.resolve(this.docs);
    }
}

export class FileCollection {
    public constructor(
        public collectionName: string,
        private docs: Doc[],
        private changed: () => void
    ) {}

    public find(filter: Doc = {}): Cursor {
        return new Cursor(this.docs.filter((d) => matches(d, filter)).map((d) => clone(d)));
    }

    public findOne(filter: Doc = {}): Promise<Doc | null> {
        let found = this.docs.find((d) => matches(d, filter));

        return Promise.resolve(found ? clone(found) : null);
    }

    public insertOne(doc: Doc): Promise<{ acknowledged: boolean; insertedId: string }> {
        let copy = clone(doc);

        copy._id ??= newId();
        this.docs.push(copy);
        this.changed();

        return Promise.resolve({ acknowledged: true, insertedId: copy._id as string });
    }

    public updateOne(
        filter: Doc,
        update: { $set?: Doc; $unset?: Doc },
        options: { upsert?: boolean } = {}
    ): Promise<{ acknowledged: boolean; matchedCount: number; upsertedCount: number }> {
        let doc = this.docs.find((d) => matches(d, filter)),
            upserted = 0;

        if (!doc) {
            if (!options.upsert) return Promise.resolve({ acknowledged: true, matchedCount: 0, upsertedCount: 0 });

            doc = { _id: newId() };
            for (let key in filter) if (typeof filter[key] !== 'object') doc[key] = filter[key];
            this.docs.push(doc);
            upserted = 1;
        }

        for (let [key, value] of Object.entries(clone(update.$set ?? {}))) doc[key] = value;
        for (let key in update.$unset ?? {}) delete doc[key];

        this.changed();

        return Promise.resolve({ acknowledged: true, matchedCount: upserted ? 0 : 1, upsertedCount: upserted });
    }

    public deleteOne(filter: Doc): Promise<{ acknowledged: boolean; deletedCount: number }> {
        let index = this.docs.findIndex((d) => matches(d, filter));

        if (index !== -1) {
            this.docs.splice(index, 1);
            this.changed();
        }

        return Promise.resolve({ acknowledged: true, deletedCount: index === -1 ? 0 : 1 });
    }

    public countDocuments(filter: Doc = {}): Promise<number> {
        return Promise.resolve(this.docs.filter((d) => matches(d, filter)).length);
    }

    public aggregate(): Cursor {
        return new Cursor([]);
    }
}

export class FileDb {
    private collections: { [name: string]: FileCollection } = {};

    public constructor(
        private data: Snapshot,
        private changed: () => void
    ) {}

    public collection(name: string): FileCollection {
        this.data[name] ??= [];

        return (this.collections[name] ??= new FileCollection(name, this.data[name], this.changed));
    }
}

export class FileClient {
    private data: Snapshot = {};
    private timer?: ReturnType<typeof setTimeout>;

    public constructor(private storage: Storage) {}

    public connect(): Promise<this> {
        this.data = this.storage.load() ?? {};

        return Promise.resolve(this);
    }

    public db(_name?: string): FileDb {
        return new FileDb(this.data, () => this.scheduleSave());
    }

    /** Writes immediately (used by tests and on shutdown). */
    public flush(): void {
        if (this.timer) clearTimeout(this.timer);
        this.timer = undefined;
        this.storage.save(this.data);
    }

    private scheduleSave(): void {
        this.timer ??= setTimeout(() => this.flush(), 200);
    }
}
