import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '@/app/lib/site';
import { PROJECT_STATUS, type Photo, type Post, type Project, type Stat } from '@/app/lib/types';

/** Building blocks shared by the public pages. */

export function Paragraphs({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-5 text-[1.0625rem] leading-[1.7] sm:text-[1.125rem] ${className}`}>
      {text.split(/\n\s*\n/).filter(p => p.trim()).map((p, i) => <p key={i}>{p.trim()}</p>)}
    </div>
  );
}

/** Page opening: text on the left and, when there is one, a photo filling the right side. */
export function PageHead({ title, lead, photo, back, children }: {
  title: string; lead?: string; photo?: Photo | null; back?: { href: string; label: string }; children?: React.ReactNode;
}) {
  const text = (
    <>
      {back && <Link href={back.href} className="mb-6 inline-block py-1 font-medium text-leaf-tint underline decoration-leaf-tint/40 underline-offset-4 hover:decoration-leaf-tint">{back.label}</Link>}
      <h1 className="title-1 max-w-[18ch] break-words">{title}</h1>
      {lead && <p className="lead mt-5 max-w-[38rem] text-white/90">{lead}</p>}
      {children}
    </>
  );
  if (!photo) return <header className="bg-forest text-white"><div className="wrap py-14 sm:py-20 lg:py-24">{text}</div></header>;
  return (
    <header className="bg-forest text-white lg:grid lg:min-h-[34rem] lg:grid-cols-2">
      <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:order-2 lg:aspect-auto">
        <Image src={photo.src} alt={photo.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-col justify-center px-5 py-12 sm:px-8 sm:py-16 lg:py-20 lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:pr-14">
        <div>{text}</div>
      </div>
    </header>
  );
}

export function Stats({ stats, className = '' }: { stats: Stat[]; className?: string }) {
  if (!stats.length) return null;
  return (
    <dl className={`flex flex-wrap gap-x-10 gap-y-4 ${className}`}>
      {stats.map(s => (
        <div key={s.label} className="flex flex-col-reverse">
          <dt className="text-[15px]">{s.label}</dt>
          <dd className="text-[1.75rem] font-semibold leading-tight tracking-display">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  const cover = project.images[0];
  return (
    <article className={`group relative flex flex-col ${large ? 'flex-1' : ''}`}>
      <div className={`relative w-full overflow-hidden rounded-lg bg-mist ${large ? 'aspect-[4/3] lg:aspect-auto lg:min-h-[26rem] lg:flex-1' : 'aspect-[3/2]'}`}>
        {cover && <Image src={cover.src} alt={cover.alt} fill sizes={large ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw'} className="object-cover" />}
      </div>
      <h3 className={`mt-5 ${large ? 'title-2' : 'title-3'}`}>
        <Link href={`/projects/${project.slug}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{project.title}</Link>
      </h3>
      <p className="mt-1.5 text-[15px] text-ink/75">{[project.location, project.status !== 'complete' && PROJECT_STATUS[project.status].toLowerCase()].filter(Boolean).join(', ')}</p>
      {large && <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed">{project.summary}</p>}
    </article>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="group relative">
      {post.cover && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-mist">
          <Image src={post.cover.src} alt={post.cover.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
      )}
      <h3 className="title-3 mt-5">
        <Link href={`/${post.kind === 'story' ? 'stories' : 'news'}/${post.slug}`} className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline">{post.title}</Link>
      </h3>
      {post.dek && <p className="mt-2 leading-relaxed">{post.dek}</p>}
      <p className="mt-2 text-[15px] text-ink/75">{[post.location, formatDate(post.publishedAt)].filter(Boolean).join(', ')}</p>
    </article>
  );
}

export function Gallery({ photos, label }: { photos: Photo[]; label: string }) {
  if (!photos.length) return null;
  return (
    <section aria-label={label} className="wrap pb-16 sm:pb-24">
      <div className="gap-4 sm:columns-2 lg:columns-3">
        {photos.map(p => (
          // h-auto takes the shape from the file, so upright and wide photos are both shown whole.
          <Image key={p.src} src={p.src} alt={p.alt} width={1000} height={750} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="mb-4 h-auto w-full rounded-lg bg-mist" />
        ))}
      </div>
    </section>
  );
}

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="link inline-flex items-center gap-2 py-1">
      {children}<ArrowRight aria-hidden className="h-4 w-4" />
    </Link>
  );
}

export function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-baseline sm:justify-between">
      <h2 className="title-2">{title}</h2>
      {href && more && <MoreLink href={href}>{more}</MoreLink>}
    </div>
  );
}

export function JoinBand() {
  return (
    <section className="bg-mist">
      <div className="wrap flex flex-col gap-6 py-14 lg:flex-row lg:items-center lg:justify-between lg:py-16">
        <div>
          <h2 className="title-2">Come to a planting day</h2>
          <p className="mt-3 max-w-[52ch] text-[1.0625rem] leading-relaxed">Volunteers plant trees, look after nurseries and teach in schools. It is free to join.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/join/volunteer" className="btn btn-brand">Volunteer with us</Link>
          <Link href="/donate" className="btn btn-outline">Make a donation</Link>
        </div>
      </div>
    </section>
  );
}
