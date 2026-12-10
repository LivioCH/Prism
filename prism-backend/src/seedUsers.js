// Creates the accounts listed in seed-users.json (private, git-ignored) when the server starts.
// Only creates accounts that do not exist yet; never overwrites a password or changes an existing account
// (use `npm run admin -- create-admin <email> <password>` to change an existing one).
// Format: see seed-users.example.json. Always prints a "[seed] ..." line so you can see what happened.
import { existsSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

// prism-backend/ (next to package.json), whatever folder the server is started from.
const BACKEND_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// Where to look, in order. Besides seed-users.json it also accepts the common mistakes of a
// missing extension ("seed-users") or a hidden .txt ("seed-users.json.txt") on Windows.
function candidates() {
  const list = [];
  if (process.env.SEED_USERS_PATH) list.push(path.resolve(process.env.SEED_USERS_PATH));
  for (const name of ['seed-users.json', 'seed-users', 'seed-users.json.txt']) list.push(path.join(BACKEND_DIR, name));
  return list;
}

export function seedUsers(db, file) {
  const tried = file ? [file] : candidates();
  const found = tried.find((f) => existsSync(f));
  if (!found) {
    console.log(`[seed] Not connected: no seed file found. Looked for:\n${tried.map((f) => `         - ${f}`).join('\n')}\n       Create prism-backend/seed-users.json (see seed-users.example.json). Continuing without it.`);
    return 0;
  }

  let list;
  try {
    list = JSON.parse(readFileSync(found, 'utf8').replace(/^\uFEFF/, '')); // tolerate a BOM from Windows editors
    if (!Array.isArray(list)) throw new Error('the file must be a list: [ { ... }, { ... } ]');
  } catch (e) {
    console.log(`[seed] Not connected: ${found} is not valid JSON (${e.message}). Continuing without it.`);
    return 0;
  }
  console.log(`[seed] Connected: ${found} (${list.length} account(s) listed)`);

  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?');
  const insert = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, plan, is_admin, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  let created = 0, existing = 0, skipped = 0;
  for (const u of list) {
    const email = String(u?.email ?? '').trim().toLowerCase();
    if (!email || !u?.password) { skipped++; console.log('[seed]   skipped an entry: it needs "email" and "password"'); continue; }
    if (exists.get(email)) { existing++; console.log(`[seed]   ${email}: already exists, left unchanged`); continue; }
    const plan = u.plan === 'PLUS' ? 'PLUS' : 'FREE';
    insert.run(randomUUID(), u.name ?? email.split('@')[0], email, bcrypt.hashSync(String(u.password), 10),
      plan, u.admin ? 1 : 0, Date.now());
    created++;
    console.log(`[seed]   ${email}: created (${plan}${u.admin ? ', admin' : ''})`);
  }
  console.log(`[seed] Done: ${created} created, ${existing} already existed, ${skipped} skipped`);
  return created;
}
