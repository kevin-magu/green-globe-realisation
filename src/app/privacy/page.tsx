import type { Metadata } from 'next';
import LegalPage from '@components/site/LegalPage';
import { CONTACT } from '../lib/site';

export const metadata: Metadata = { title: 'Privacy notice', description: 'What Green Globe Realisation does with the personal details you send through this website.' };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy notice" updated="23 December 2026" sections={[
      { heading: 'Who we are', body: [
        <>Green Globe Realisation runs this website and decides how the details you send through it are used. Our office is at {CONTACT.address}. You can reach us at <a className="link" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> or on {CONTACT.phone}.</>,
      ] },
      { heading: 'What we collect', body: [
        'When you apply to volunteer, we keep your name and email address. If you give them, we also keep your phone number, address, skills and photo.',
        'When an organisation applies, we keep its name, address and logo, what it does, and the name, position, email address and phone number of the contact person.',
        'When you send a message, we keep your name, your email address and what you wrote. When you sign up for the newsletter, we keep your email address and the date.',
      ] },
      { heading: 'What we use it for', body: [
        'We use applications and messages to answer you and to arrange the work you asked to join. We use newsletter addresses only to send the newsletter. We do not sell personal details.',
      ] },
      { heading: 'Who can see it', body: [
        'Only members of our team with an account on this website can open applications and messages. The companies that host the website, its database and our email store the data on our behalf, and their servers may be outside Kenya.',
      ] },
      { heading: 'How long we keep it', body: [
        'We keep your details for as long as you are a member, a partner or a subscriber, or until you ask us to delete them.',
      ] },
      { heading: 'Cookies', body: [
        'If you accept, Google Analytics sets cookies and counts your visit. If you say no, it is never loaded. Your choice is stored in your browser and you can change it with the “Cookie choices” link at the bottom of any page.',
        'Members of our team who sign in get one more cookie that keeps them signed in for up to 12 hours.',
      ] },
      { heading: 'Your rights', body: [
        'Under the Data Protection Act, 2019, you can ask to see the details we hold about you, have them corrected or deleted, or object to how we use them. Write to us and we will do it.',
        <>If you are not satisfied with our answer you can complain to the <a className="link" href="https://www.odpc.go.ke" target="_blank" rel="noopener noreferrer">Office of the Data Protection Commissioner</a>.</>,
      ] },
    ]} />
  );
}
