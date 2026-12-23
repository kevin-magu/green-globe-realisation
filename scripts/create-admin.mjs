#!/usr/bin/env node
/**
 * Create an admin account (normally the first owner).
 *
 *   node --env-file=.env.local scripts/create-admin.mjs you@example.com "Your Name" owner "Editor"
 *
 * The password is asked for with hidden input, so it never lands in your
 * shell history. Role is owner, editor or writer. The last argument (title,
 * job title) is optional. Hashing mirrors src/app/lib/server/password.ts.
 */
import { randomBytes, scryptSync } from 'node:crypto';
import postgres from 'postgres';

const [email, displayName, role = 'owner', title = ''] = process.argv.slice(2);
if (!email || !displayName || !['owner', 'editor', 'writer'].includes(role)) {
  console.error('Usage: node --env-file=.env.local scripts/create-admin.mjs <email> "<Full Name>" [owner|editor|writer] ["Title"]');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Run with --env-file=.env.local');
  process.exit(1);
}

function ask(question) {
  return new Promise(resolve => {
    const stdin = process.stdin;
    process.stdout.write(question);
    let value = '';
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const onData = ch => {
      if (ch === '\r' || ch === '\n' || ch === '\u0004') {
        stdin.setRawMode?.(false);
        stdin.pause();
        stdin.off('data', onData);
        process.stdout.write('\n');
        resolve(value);
      } else if (ch === '\u0003') {
        process.exit(130);
      } else if (ch === '\u007f') {
        value = value.slice(0, -1);
      } else {
        value += ch;
      }
    };
    stdin.on('data', onData);
  });
}

const password = process.env.ADMIN_PASSWORD ?? (await ask('Password (hidden): '));
if (password.length < 10) {
  console.error('Use at least 10 characters.');
  process.exit(1);
}
if (!process.env.ADMIN_PASSWORD && (await ask('Repeat password: ')) !== password) {
  console.error('The passwords do not match.');
  process.exit(1);
}

const salt = randomBytes(16);
const hash = `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`;
const url = process.env.DATABASE_URL;
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const sql = postgres(url, { ssl: local ? false : 'require', prepare: false, max: 1 });

try {
  const rows = await sql`
    insert into public.team_members (email, display_name, title, role, password_hash)
    values (${email.toLowerCase().trim()}, ${displayName.trim()}, ${title.trim()}, ${role}, ${hash})
    on conflict (email) do update set password_hash = excluded.password_hash, role = excluded.role, active = true
    returning id, email, role`;
  console.log(`Ready: ${rows[0].email} (${rows[0].role}). Sign in at /admin.`);
} catch (err) {
  console.error('Could not create the account:', err.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
