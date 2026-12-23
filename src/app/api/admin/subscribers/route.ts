import { hasRole, getSessionMember } from '@/app/lib/server/auth';
import { listSubscribers } from '@/app/lib/server/inbox';

/** The newsletter list as a CSV file. */
export async function GET() {
  const member = await getSessionMember();
  if (!member || !hasRole(member, 'editor')) return new Response('Not found', { status: 404 });
  // A leading = + - or @ would be run as a formula by spreadsheet programs.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const rows = (await listSubscribers()).map(s => `${cell(s.email)},${s.createdAt.toISOString().slice(0, 10)}`);
  return new Response(['email,joined', ...rows].join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="newsletter.csv"', 'Cache-Control': 'private, no-store' },
  });
}
