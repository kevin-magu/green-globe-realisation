import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import ConfirmButton from '@components/admin/ConfirmButton';
import PostEditor from '@components/admin/PostEditor';
import { PageHeader, secondaryButton } from '@components/admin/ui';
import { getPost } from '../../../../lib/server/admin-content';
import { hasRole, requireMember } from '../../../../lib/server/auth';
import { getProgrammes } from '../../../../lib/server/site-content';
import { deletePostAction } from '../../../actions';

export default async function PostEditPage({ params }: { params: Promise<{ id: string }> }) {
  const member = await requireMember();
  const post = await getPost((await params).id);
  if (!post) notFound();
  const editor = hasRole(member, 'editor');
  if (!editor && (post.authorId !== member.id || post.status === 'published')) redirect('/admin/posts');
  const programmes = (await getProgrammes()).map(({ slug, name }) => ({ slug, name }));
  return (
    <div className="max-w-4xl">
      <PageHeader title={post.title || (post.kind === 'news' ? 'New news item' : 'New story')}>
        {post.status === 'published' && <Link href={`/${post.kind === 'news' ? 'news' : 'stories'}/${post.slug}`} target="_blank" className={secondaryButton}>View</Link>}
        <form action={deletePostAction}><input type="hidden" name="id" value={post.id} /><ConfirmButton question="Delete this for good?" className={`${secondaryButton} text-red-700`}>Delete</ConfirmButton></form>
      </PageHeader>
      <PostEditor key={post.id} canPublish={editor} programmes={programmes} post={{
        id: post.id, kind: post.kind, title: post.title, dek: post.dek, location: post.location, programme: post.programme,
        body: post.body, cover: post.cover, gallery: post.gallery, published: post.status === 'published',
      }} />
    </div>
  );
}
