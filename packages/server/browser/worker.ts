// Entry point of the in-browser game server (runs in a Web Worker). Mirrors packages/server/src/main.ts
// minus the process/console handling that does not exist in a browser.
import World from '../src/game/world';
import Loader from '../src/info/loader';
import SocketHandler from '../src/network/sockethandler';

import log from '@kaetram/common/util/log';
import config from '@kaetram/common/config';
import Database from '@kaetram/common/database/database';

import type Connection from '../src/network/connection';
import type MongoDB from '@kaetram/common/database/mongodb/mongodb';

let socketHandler = new SocketHandler(),
    database: MongoDB = new Database(config.database).getDatabase()!,
    world: World | undefined;

socketHandler.onConnection((connection: Connection) => {
    if (!world?.allowConnections) return connection.reject('disallowed');
    if (world.isFull()) return connection.reject('worldfull');

    world.connectionCallback?.(connection);
});

new Loader();

// config.skipDatabase is true: a failed connection means "continue without a database".
database.onFail(() => {
    if (world) return;

    log.info('Loading world in the browser...');
    world = new World(socketHandler, database);

    (self as unknown as Worker).postMessage({ t: 'ready' });
});
