import Link from 'next/link';
import { redirect } from 'next/navigation';
import ItemList from '@components/admin/ItemList';
import { PageHeader, primaryButton } from '@components/admin/ui';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { getProjects } from '../../../lib/server/site-content';
import { PROJECT_STATUS } from '../../../lib/types';

export default async function ProjectsAdminPage() {
  if (!hasRole(await requireMember(), 'editor')) redirect('/admin/dashboard');
  return (
    <>
      <PageHeader title="Projects"><Link href="/admin/projects/new" className={primaryButton}>Add a project</Link></PageHeader>
      <ItemList empty="There are no projects yet." items={(await getProjects()).map(p => ({ href: `/admin/projects/${p.slug}`, title: p.title, note: `${PROJECT_STATUS[p.status]}${p.featured ? ', on the home page' : ''}` }))} />
    </>
  );
}
