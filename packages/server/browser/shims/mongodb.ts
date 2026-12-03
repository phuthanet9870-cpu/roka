// The browser has no MongoDB. The real MongoDB wrapper class (common/database/mongodb) is kept, and its
// "connection failed" path (which the upstream code already handles via SKIP_DATABASE) is taken.
export class MongoClient {
    public constructor(..._a: unknown[]) {}
    public connect(): Promise<never> {
        return Promise.reject(new Error('No database in the browser build'));
    }
}
export class ObjectId {}
export default { MongoClient, ObjectId };
