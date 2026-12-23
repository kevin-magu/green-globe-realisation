import Link from 'next/link';
import { redirect } from 'next/navigation';
import ItemList from '@components/admin/ItemList';
import { PageHeader, primaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { getPeople } from '../../../lib/server/site-content';

export default async function PeopleAdminPage() {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  return (
    <>
      <PageHeader title="Team page"><Link href="/admin/people/new" className={primaryButton}>Add a person</Link></PageHeader>
      <ItemList empty="Nobody is on the team page yet." items={(await getPeople()).map(p => ({ href: `/admin/people/${p.slug}`, title: p.name, note: p.role }))} />
    </>
  );
}
