// Entry point of the in-browser game server (runs in a Web Worker). Mirrors packages/server/src/main.ts
// minus the process/console handling that does not exist in a browser.
import World from '../src/game/world';
import Loader from '../src/info/loader';
import SocketHandler from '../src/network/sockethandler';

import log from '@kaetram/common/util/log';
import config from '@kaetram/common/config';
import Database from '@kaetram/common/database/database';

import type { Snapshot } from '@kaetram/common/database/filedb/filedb';
import type Connection from '../src/network/connection';
import type MongoDB from '@kaetram/common/database/mongodb/mongodb';

let socketHandler = new SocketHandler(),
    database!: MongoDB,
    world: World | undefined;

socketHandler.onConnection((connection: Connection) => {
    if (!world?.allowConnections) return connection.reject('disallowed');
    if (world.isFull()) return connection.reject('worldfull');

    world.connectionCallback?.(connection);
});

function start(snapshot: Snapshot | undefined): void {
    // Accounts persist through the page: load the snapshot it sent, post every change back to it.
    Database.fileStorage = {
        load: () => snapshot,
        save: (data) => (self as unknown as Worker).postMessage({ t: 'db', d: data })
    };

    database = new Database(config.database).getDatabase()!;

    new Loader();

    database.onReady(() => {
        if (world) return;

        log.info('Loading world in the browser...');
        world = new World(socketHandler, database);

        (self as unknown as Worker).postMessage({ t: 'ready' });
    });
    database.onFail(() => (self as unknown as Worker).postMessage({ t: 'close', code: 1011, reason: 'database' }));
}

// The page sends the saved snapshot first; nothing starts before that.
self.addEventListener('message', function onInit(event: MessageEvent) {
    if (event.data?.t !== 'init') return;

    self.removeEventListener('message', onInit);
    start(event.data.db as Snapshot | undefined);
});
