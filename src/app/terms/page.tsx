import type { Metadata } from 'next';
import LegalPage from '@components/site/LegalPage';
import { CONTACT } from '../lib/site';

export const metadata: Metadata = { title: 'Terms', description: 'The terms for using this website and for applying to join Green Globe Realisation.' };

export default function TermsPage() {
  return (
    <LegalPage title="Terms" updated="23 December 2026" sections={[
      { heading: 'Using this website', body: [
        'Anyone may read this website and share links to it. Please do not try to break it, get into accounts that are not yours, or send forms with false details.',
      ] },
      { heading: 'Applying to join', body: [
        'Joining as a volunteer, a partner or an organisation is free. Sending an application does not make you a member. We read each one and write to tell you whether it has been accepted.',
        'If you apply for an organisation, you confirm that it has allowed you to do so and that we may use the logo you send to identify it.',
        'You can leave at any time by writing to us.',
      ] },
      { heading: 'Donations', body: [
        'We do not take payments on this website. If you want to give, contact us first and we will send you the details.',
      ] },
      { heading: 'Text and photos', body: [
        'The text and photos on this website belong to Green Globe Realisation or to the people who let us use them. Ask us before you publish them somewhere else. Partner logos belong to the partners.',
      ] },
      { heading: 'Mistakes and other websites', body: [
        'We try to keep everything here correct, but there may be mistakes. We are not responsible for other websites that we link to.',
      ] },
      { heading: 'Law and contact', body: [
        <>The law of Kenya applies to these terms. Questions can go to <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</>,
      ] },
    ]} />
  );
}
