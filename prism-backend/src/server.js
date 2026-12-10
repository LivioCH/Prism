<<<<<<< HEAD
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { openDb } from './db.js';
import { seedUsers } from './seedUsers.js';
import { createApp } from './app.js';

const db = openDb(config.databasePath);
seedUsers(db);
// The Google key lives in prism-backend/.env (next to package.json), whatever folder the server starts from.
const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.env');
const app = createApp(db, { envFile });
=======
import { config } from './config.js';
import { openDb } from './db.js';
import { createApp } from './app.js';

const db = openDb(config.databasePath);
const app = createApp(db);
>>>>>>> e0142cf2ca36b2f9271df54e3d623688c8c95afa
app.listen(config.port, () => console.log(`Prism API listening on :${config.port}`));
