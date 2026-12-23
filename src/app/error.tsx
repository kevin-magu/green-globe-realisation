'use client';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="content" className="bg-forest text-white">
      <div className="wrap py-20 lg:py-28">
        <h1 className="title-1 max-w-[18ch]">This page did not load</h1>
        <p className="lead mt-5 max-w-[38rem] text-white/90">Something went wrong on our side. Please try again in a moment.</p>
        <button type="button" onClick={reset} className="btn btn-light mt-8">Try again</button>
      </div>
    </main>
  );
}
