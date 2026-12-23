import Link from 'next/link';
import { redirect } from 'next/navigation';
import ItemList from '@components/admin/ItemList';
import { PageHeader, primaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { getProgrammes } from '../../../lib/server/site-content';

export default async function ProgrammesAdminPage() {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  return (
    <>
      <PageHeader title="Programmes"><Link href="/admin/programmes/new" className={primaryButton}>Add a programme</Link></PageHeader>
      <ItemList empty="There are no programmes yet." items={(await getProgrammes()).map(p => ({ href: `/admin/programmes/${p.slug}`, title: p.name, note: p.image ? undefined : 'No photo yet' }))} />
    </>
  );
}
