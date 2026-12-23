import Image from 'next/image';
import { redirect } from 'next/navigation';
import SignInForm from '@components/admin/SignInForm';
import { getSessionMember } from '../lib/server/auth';
import { isDatabaseConfigured } from '../lib/server/db';

export const dynamic = 'force-dynamic';

export default async function AdminSignInPage() {
  if (isDatabaseConfigured() && (await getSessionMember())) redirect('/admin/dashboard');
  return (
    <main id="content" className="flex min-h-dvh items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-6 sm:p-9">
        <Image src="/logos/ggr-green.png" alt="" width={56} height={53} className="h-12 w-auto" />
        <h1 className="mb-7 mt-5 text-[1.75rem] leading-tight">Sign in to manage the website</h1>
        {isDatabaseConfigured() ? <SignInForm /> : <p className="border-l-4 border-soil bg-mist px-4 py-3">The database is not connected yet. Add DATABASE_URL and SESSION_SECRET to the hosting settings, then come back.</p>}
      </div>
    </main>
  );
}
