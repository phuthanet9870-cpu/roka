// Replaces packages/server/src/network/sockets/uws.ts. Instead of listening on a TCP port, the
// "socket" is the message channel between this worker and the page (postMessage).
import WebSocket from '../websocket';
import Connection from '../connection';

import Utils from '@kaetram/common/util/utils';
import { Modules } from '@kaetram/common/network';

import type SocketHandler from '../sockethandler';
import type { HeaderWebSocket } from '../connection';

declare let self: any;

export default class LoopbackSocket extends WebSocket {
    private connections: Record<string, Connection> = {};

    public constructor(socketHandler: SocketHandler) {
        super('local', 0, socketHandler);

        self.onmessage = (event: MessageEvent) => {
            let { t, id, d } = event.data;

            if (t === 'open') this.open(id);
            else if (t === 'msg') this.message(id, d);
            else if (t === 'close') this.close(id);
        };

        queueMicrotask(() => this.initializedCallback?.());
    }

    private open(id: string): void {
        let socket = {
                remoteAddress: '127.0.0.1',
                getRemoteAddressAsText: () => new TextEncoder().encode('127.0.0.1').buffer,
                send: (message: string) => self.postMessage({ t: 'msg', id, d: message }),
                end: (code: number, reason: string) => self.postMessage({ t: 'close', id, code, reason })
            },
            instance = Utils.createInstance(Modules.EntityType.Player),
            connection = new Connection(instance, socket as unknown as HeaderWebSocket);

        this.connections[id] = connection;
        (connection as unknown as { clientId: string }).clientId = id;

        this.addCallback?.(connection);
    }

    private message(id: string, data: string): void {
        let connection = this.connections[id];

        if (!connection || connection.closed) return;

        if (connection.isDuplicate(data)) return;

        try {
            connection.messageCallback?.(JSON.parse(data));
        } catch (error) {
            console.error('Message could not be parsed', data, error);
        }
    }

    private close(id: string): void {
        let connection = this.connections[id];

        if (!connection) return;

        connection.closed = true;
        delete this.connections[id];

        this.socketHandler.remove(connection.instance);
        connection.handleClose();
    }
}
