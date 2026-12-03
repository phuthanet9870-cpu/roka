// Stub for Node-only packages that the in-browser server never uses (hub, Discord, API, MongoDB, uWS).
let handler: ProxyHandler<any> = {
    get: (_t, p) => (p === 'then' ? undefined : stub),
    apply: () => stub,
    construct: () => stub
};
let stub: any = new Proxy(function () {}, handler);
export default stub;
export let App = stub, DISABLED = 0, MongoClient = stub, Client = stub, IntentsBitField = stub, client = stub;
