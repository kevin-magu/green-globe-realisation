import { db } from './db';
import { hashPassword, verifyPasswordHash } from './password';

export type TeamRole = 'owner' | 'editor' | 'writer';

export const ROLE_RANK: Record<TeamRole, number> = { writer: 1, editor: 2, owner: 3 };

export const ROLE_LABELS: Record<TeamRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  writer: 'Writer',
};

export interface TeamMember {
  id: string;
  email: string;
  displayName: string;
  title: string;
  bio: string;
  role: TeamRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

interface Row {
  id: string;
  email: string;
  display_name: string;
  title: string;
  bio: string;
  role: TeamRole;
  active: boolean;
  created_at: Date;
  last_login_at: Date | null;
}

const COLUMNS = 'id, email, display_name, title, bio, role, active, created_at, last_login_at';

function toMember(row: Row): TeamMember {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    title: row.title,
    bio: row.bio,
    role: row.role,
    active: row.active,
    createdAt: row.created_at.toISOString(),
    lastLoginAt: row.last_login_at ? row.last_login_at.toISOString() : null,
  };
}

export async function getMemberById(id: string): Promise<TeamMember | undefined> {
  const rows = await db().unsafe<Row[]>(`select ${COLUMNS} from public.team_members where id = $1`, [id]);
  return rows[0] ? toMember(rows[0]) : undefined;
}

export async function listMembers(): Promise<TeamMember[]> {
  const rows = await db().unsafe<Row[]>(
    `select ${COLUMNS} from public.team_members
     order by active desc, case role when 'owner' then 0 when 'editor' then 1 else 2 end, display_name`,
  );
  return rows.map(toMember);
}

const FAIL_WINDOW_MIN = 15;
const FAIL_LIMIT = 8;

/** True when this email has had too many failed sign-ins in the last 15 minutes. */
export async function isThrottled(email: string): Promise<boolean> {
  const rows = await db().unsafe<{ n: number }[]>(
    `select count(*)::int as n from public.auth_failures
     where email = $1 and created_at > now() - make_interval(mins => $2)`,
    [email, FAIL_WINDOW_MIN],
  );
  return (rows[0]?.n ?? 0) >= FAIL_LIMIT;
}

export async function verifyCredentials(emailInput: string, password: string): Promise<TeamMember | null> {
  const email = emailInput.toLowerCase().trim();
  const rows = await db().unsafe<(Row & { password_hash: string })[]>(
    `select ${COLUMNS}, password_hash from public.team_members where email = $1`,
    [email],
  );
  const row = rows[0];
  // Hash even for unknown emails so the response time does not reveal which exist.
  const ok = verifyPasswordHash(password, row?.password_hash ?? `${'0'.repeat(32)}:${'0'.repeat(128)}`);
  if (!row || !ok || !row.active) {
    await db().unsafe(`insert into public.auth_failures (email) values ($1)`, [email.slice(0, 254)]);
    // Keep the table small: failures older than a day are no longer useful.
    await db().unsafe(`delete from public.auth_failures where created_at < now() - interval '1 day'`);
    return null;
  }
  await db().unsafe(
    `update public.team_members set last_login_at = now() where id = $1;`,
    [row.id],
  );
  await db().unsafe(`delete from public.auth_failures where email = $1`, [email]);
  return toMember(row);
}

export async function createMember(input: {
  email: string;
  displayName: string;
  title: string;
  role: TeamRole;
  password: string;
  createdBy: string | null;
}): Promise<TeamMember> {
  const rows = await db().unsafe<Row[]>(
    `insert into public.team_members (email, display_name, title, role, password_hash, created_by)
     values ($1, $2, $3, $4, $5, $6) returning ${COLUMNS}`,
    [
      input.email.toLowerCase().trim(),
      input.displayName.trim(),
      input.title.trim(),
      input.role,
      hashPassword(input.password),
      input.createdBy,
    ],
  );
  return toMember(rows[0]);
}

export async function updateProfile(
  id: string,
  input: { displayName: string; title: string; bio: string },
): Promise<void> {
  await db().unsafe(
    `update public.team_members set display_name = $2, title = $3, bio = $4 where id = $1`,
    [id, input.displayName.trim(), input.title.trim(), input.bio.trim()],
  );
}

export async function updateMemberAdmin(
  id: string,
  input: { role: TeamRole; active: boolean; title: string },
): Promise<void> {
  await db().unsafe(
    `update public.team_members set role = $2, active = $3, title = $4 where id = $1`,
    [id, input.role, input.active, input.title.trim()],
  );
}

export async function setPassword(id: string, password: string): Promise<void> {
  await db().unsafe(`update public.team_members set password_hash = $2 where id = $1`, [id, hashPassword(password)]);
}

export async function checkPassword(id: string, password: string): Promise<boolean> {
  const rows = await db().unsafe<{ password_hash: string }[]>(
    `select password_hash from public.team_members where id = $1`,
    [id],
  );
  return rows[0] ? verifyPasswordHash(password, rows[0].password_hash) : false;
}

export async function ownerCount(): Promise<number> {
  const rows = await db().unsafe<{ n: number }[]>(
    `select count(*)::int as n from public.team_members where role = 'owner' and active`,
  );
  return rows[0]?.n ?? 0;
}
