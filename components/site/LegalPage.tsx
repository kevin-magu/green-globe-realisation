import { PageHead } from './blocks';

/** Privacy and terms share a plain reading layout. */
export default function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { heading: string; body: React.ReactNode[] }[] }) {
  return (
    <main id="content">
      <PageHead title={title} lead={`Last changed on ${updated}.`} />
      <div className="wrap py-12 sm:py-16">
        <div className="max-w-[44rem] space-y-10">
          {sections.map(s => (
            <section key={s.heading}>
              <h2 className="title-3">{s.heading}</h2>
              <div className="mt-3 space-y-4 text-[1.0625rem] leading-[1.7]">{s.body.map((b, i) => <p key={i}>{b}</p>)}</div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
