// Creates the accounts listed in seed-users.json (private, git-ignored) when the server starts.
// Only creates accounts that do not exist yet; never overwrites a password or changes an existing account.
// Without the file nothing happens. Format: see seed-users.example.json.
import { existsSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';

export function seedUsers(db, file = process.env.SEED_USERS_PATH || './seed-users.json') {
  if (!existsSync(file)) return 0;
  const list = JSON.parse(readFileSync(file, 'utf8'));
  const exists = db.prepare('SELECT 1 FROM users WHERE email = ?');
  const insert = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, plan, is_admin, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  let created = 0;
  for (const u of list) {
    const email = String(u.email ?? '').trim().toLowerCase();
    if (!email || !u.password || exists.get(email)) continue;
    const plan = u.plan === 'PLUS' ? 'PLUS' : 'FREE';
    insert.run(randomUUID(), u.name ?? email.split('@')[0], email, bcrypt.hashSync(String(u.password), 10),
      plan, u.admin ? 1 : 0, Date.now());
    created++;
  }
  if (created) console.log(`Seeded ${created} account(s) from ${file}`);
  return created;
}
