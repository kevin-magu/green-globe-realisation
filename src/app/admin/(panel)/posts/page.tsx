import ItemList from '@components/admin/ItemList';
import { PageHeader, primaryButton, secondaryButton } from '@components/admin/ui';
import { listPosts } from '../../../lib/server/admin-content';
import { hasRole, requireMember } from '../../../lib/server/auth';
import { formatDate } from '../../../lib/site';
import { newPostAction } from '../../actions';

export default async function PostsAdminPage() {
  const member = await requireMember();
  const posts = (await listPosts()).filter(p => hasRole(member, 'editor') || p.authorId === member.id);
  return (
    <>
      <PageHeader title="Stories and news">
        <form action={newPostAction}><input type="hidden" name="kind" value="story" /><button type="submit" className={primaryButton}>Write a story</button></form>
        <form action={newPostAction}><input type="hidden" name="kind" value="news" /><button type="submit" className={secondaryButton}>Write a news item</button></form>
      </PageHeader>
      <ItemList empty="Nothing has been written yet." items={posts.map(p => ({
        href: `/admin/posts/${p.id}`, title: p.title || 'Untitled',
        note: `${p.kind === 'news' ? 'News' : 'Story'}, ${p.status === 'draft' ? 'draft' : p.publishedAt ? formatDate(p.publishedAt.toISOString()) : 'published'}`,
      }))} />
    </>
  );
}
