import Image from 'next/image';
import Link from 'next/link';
import PartnerLogos from '@components/site/PartnerLogos';
import { MoreLink, PostCard, ProjectCard, SectionHead, Stats } from '@components/site/blocks';
import { getPosts, getProgrammes, getProjects } from './lib/server/site-content';

export const revalidate = 300;

export default async function HomePage() {
  const [programmes, projects, stories, news] = await Promise.all([getProgrammes(), getProjects(), getPosts('story'), getPosts('news')]);
  const chosen = projects.filter(p => p.featured);
  const [lead, ...others] = (chosen.length ? chosen : projects).slice(0, 3);

  return (
    <main id="content">
      <section className="bg-forest text-white lg:grid lg:min-h-[min(46rem,calc(100dvh-72px))] lg:grid-cols-[1fr_1.15fr]">
        <div className="relative aspect-[5/4] sm:aspect-[16/9] lg:order-2 lg:aspect-auto">
          <Image src="/photos/wajir-planting-women-kdf.jpg" alt="A woman in an orange dress, a soldier and a Green Globe Realisation member press red soil around a new seedling in Wajir" fill priority sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-12 sm:px-8 sm:py-16 lg:py-20 lg:pl-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:pr-14">
          <h1 className="title-1 max-w-[13ch]">Planting trees in Kenya&apos;s dry north</h1>
          <p className="lead mt-6 max-w-[34rem] text-white/90">
            Green Globe Realisation works with schools, communities and government agencies to restore degraded land in Wajir and across Kenya.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/join/volunteer" className="btn btn-light">Volunteer with us</Link>
            <Link href="/projects" className="btn btn-outline-light">See our projects</Link>
          </div>
        </div>
      </section>

      <section className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <h2 className="title-2 max-w-[16ch]">A Kenyan organisation, started in 2021</h2>
        <div>
          <p className="text-[1.25rem] leading-[1.55] sm:text-[1.5rem] sm:leading-[1.5]">
            We began as a small community initiative in North Eastern Kenya. Today we plant trees, restore wetlands, help hospitals deal with their waste and teach in schools.
          </p>
          <p className="mt-6"><MoreLink href="/about">About us</MoreLink></p>
        </div>
      </section>

      {lead && (
        <section className="wrap pb-16 sm:pb-24">
          <SectionHead title="Recent projects" href="/projects" more="All projects" />
          <div className={`grid gap-12 lg:gap-10 ${others.length ? 'lg:grid-cols-[1.6fr_1fr]' : ''}`}>
            <div className="flex flex-col">
              <ProjectCard project={lead} large />
              <Stats stats={lead.stats} className="mt-5 text-brand" />
            </div>
            {others.length > 0 && <div className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1">{others.map(p => <ProjectCard key={p.slug} project={p} />)}</div>}
          </div>
        </section>
      )}

      <section className="border-y border-line bg-mist">
        <div className="wrap grid gap-8 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="title-2 max-w-[12ch] lg:sticky lg:top-28 lg:self-start">What we work on</h2>
          <ul className="border-t border-ink/20">
            {programmes.map(p => (
              <li key={p.slug} className="group relative border-b border-ink/20 py-6 sm:py-7">
                <h3 className="title-3 transition-colors group-hover:text-brand">
                  <Link href={`/programmes/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
                </h3>
                <p className="mt-2 max-w-[60ch] text-[1.0625rem] leading-relaxed">{p.tagline}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {stories.length > 0 && (
        <section className="wrap py-16 sm:py-24">
          <SectionHead title="Stories from the field" href="/stories" more="All stories" />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">{stories.slice(0, 3).map(s => <PostCard key={s.slug} post={s} />)}</div>
        </section>
      )}

      <section className="bg-soil text-white lg:grid lg:min-h-[32rem] lg:grid-cols-2">
        <div className="relative aspect-[3/2] lg:aspect-auto">
          <Image src="/photos/seedball-catapult.jpg" alt="A volunteer in a Green Globe Realisation shirt uses a catapult to fire a seedball over dry land" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:py-20 lg:pl-14 lg:pr-[max(3rem,calc((100vw-84rem)/2+3rem))]">
          <h2 className="title-2">Spend a day with us</h2>
          <p className="lead mt-5 max-w-[36rem]">
            Volunteers plant trees and look after nurseries, monitor wildlife, teach in communities and help collect data. You can give a few hours or stay for longer.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/join/volunteer" className="btn btn-light">Sign up to volunteer</Link>
            <Link href="/join" className="btn btn-outline-light">Other ways to join</Link>
          </div>
        </div>
      </section>

      {news.length > 0 && (
        <section className="wrap pt-16 sm:pt-24">
          <SectionHead title="News" href="/news" more="All news" />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">{news.slice(0, 3).map(s => <PostCard key={s.slug} post={s} />)}</div>
        </section>
      )}

      <section className="wrap py-16 sm:py-24">
        <SectionHead title="Who we work with" href="/partners" more="Our partners" />
        <PartnerLogos />
      </section>

      <section className="border-t border-line">
        <div className="wrap grid gap-8 py-16 sm:py-20 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <h2 className="title-2">What a donation pays for</h2>
          <div>
            <dl className="border-t border-ink/20">
              {[['$25', 'plants five native trees'], ['$50', 'supports wildlife monitoring'], ['$100', 'trains a conservation educator']].map(([amount, what]) => (
                <div key={amount} className="flex items-baseline gap-6 border-b border-ink/20 py-5">
                  <dt className="w-20 shrink-0 text-[1.75rem] font-semibold tracking-display text-brand">{amount}</dt>
                  <dd className="text-[1.125rem]">{what}</dd>
                </div>
              ))}
            </dl>
            <Link href="/donate" className="btn btn-brand mt-8 w-full sm:w-auto">How to donate</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
