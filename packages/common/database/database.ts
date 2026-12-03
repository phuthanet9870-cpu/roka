import MongoDB from './mongodb/mongodb';
import { FileClient } from './filedb/filedb';
import NodeFileStorage from './filedb/node-storage';

import config from '@kaetram/common/config';
import log from '@kaetram/common/util/log';

import type { DatabaseTypes } from '@kaetram/common/types/database';

export type DatabaseType = MongoDB | null;

export default class Database {
    // Storage override for non-Node hosts (the in-browser build injects its own).
    public static fileStorage?: import('./filedb/filedb').Storage;

    private database: DatabaseType = null;

    public constructor(databaseType: DatabaseTypes) {
        switch (databaseType) {
            case 'mongo':
            case 'mongodb': {
                this.database = new MongoDB(
                    config.mongodbHost,
                    config.mongodbPort,
                    config.mongodbUser,
                    config.mongodbPassword,
                    config.mongodbDatabase,
                    config.mongodbTls,
                    config.mongodbSrv,
                    config.mongodbAuthSource
                );
                break;
            }

            case 'file': {
                this.database = new MongoDB(
                    '',
                    0,
                    '',
                    '',
                    'roka',
                    false,
                    false,
                    '',
                    () =>
                        new FileClient(
                            Database.fileStorage ?? new NodeFileStorage(config.filedbPath)
                        ) as never
                );
                break;
            }

            default: {
                log.error(`The database ${databaseType} could not be found.`);
                break;
            }
        }
    }

    public getDatabase(): DatabaseType {
        if (!this.database)
            log.error(
                '[Database] No database is currently present. It is advised against proceeding in this state.'
            );

        return this.database;
    }
}
