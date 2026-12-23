/** Shared by the public forms, their server actions and the admin area. */

export type ApplicationKind = 'volunteer' | 'partner' | 'organisation';
export type ApplicationStatus = 'new' | 'approved' | 'declined';

export const APPLICATION_LABEL: Record<ApplicationKind, string> = {
  volunteer: 'Volunteer', partner: 'Partner', organisation: 'Organisation',
};

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'textarea' | 'select' | 'checks';
  required?: boolean;
  hint?: string;
  autoComplete?: string;
  options?: string[];
  max?: number;
  /** Two short fields share a row on wider screens. */
  half?: boolean;
}

const ORG_TYPES = ['Non-governmental organisation', 'Community-based organisation', 'Non-profit', 'Business', 'Research institution', 'School, college or university', 'Government agency', 'Other'];
const PHONE_HINT = 'With the country code, for example +254 712 345 678.';

const address: FieldDef[] = [
  { name: 'address', label: 'Street address', required: true, autoComplete: 'street-address', max: 200 },
  { name: 'city', label: 'Town or city', required: true, half: true, autoComplete: 'address-level2', max: 100 },
  { name: 'country', label: 'Country', required: true, half: true, autoComplete: 'country-name', max: 100 },
];

const contact: FieldDef[] = [
  { name: 'organisation', label: 'Name of the organisation', required: true, autoComplete: 'organization', max: 200 },
  { name: 'organisationType', label: 'Type of organisation', type: 'select', required: true, options: ORG_TYPES },
  { name: 'name', label: 'Contact person', required: true, half: true, autoComplete: 'name', max: 160 },
  { name: 'position', label: 'Their position', required: true, half: true, autoComplete: 'organization-title', max: 120 },
  { name: 'email', label: 'Email address', type: 'email', required: true, half: true, autoComplete: 'email', max: 254 },
  { name: 'phone', label: 'Phone number', type: 'tel', required: true, half: true, autoComplete: 'tel', hint: PHONE_HINT, max: 40 },
  { name: 'website', label: 'Website', type: 'url', autoComplete: 'url', max: 300 },
];

export const APPLICATION_FORMS: Record<ApplicationKind, { imageLabel: string; fields: FieldDef[] }> = {
  volunteer: {
    imageLabel: 'A photo of you',
    fields: [
      { name: 'name', label: 'Full name', required: true, autoComplete: 'name', max: 160 },
      { name: 'email', label: 'Email address', type: 'email', required: true, half: true, autoComplete: 'email', max: 254 },
      { name: 'phone', label: 'Phone number', type: 'tel', half: true, autoComplete: 'tel', hint: PHONE_HINT, max: 40 },
      { name: 'address', label: 'Street address', half: true, autoComplete: 'street-address', max: 200 },
      { name: 'city', label: 'Town or city', half: true, autoComplete: 'address-level2', max: 100 },
      { name: 'skills', label: 'Skills and experience', type: 'textarea', hint: 'Anything that would help us place you, such as farming, teaching or first aid.', max: 2000 },
    ],
  },
  partner: {
    imageLabel: 'Your logo',
    fields: [
      ...contact,
      ...address,
      { name: 'mission', label: 'What your organisation does', type: 'textarea', max: 2000 },
      { name: 'interest', label: 'How you would like to work with us', type: 'select', required: true, options: ['Funding or sponsorship', 'A joint project', 'Sharing equipment or resources', 'Sharing knowledge or expertise', 'Other'] },
      { name: 'proposal', label: 'Tell us more', type: 'textarea', required: true, hint: 'What you have in mind and what you can bring to it.', max: 4000 },
    ],
  },
  organisation: {
    imageLabel: 'Your logo',
    fields: [
      ...contact,
      ...address,
      { name: 'mission', label: 'What your organisation does', type: 'textarea', required: true, max: 2000 },
      { name: 'focus', label: 'What you work on', type: 'checks', required: true, options: ['Conservation', 'Climate change', 'Environmental education', 'Waste management', 'Water', 'Other'] },
      { name: 'collaboration', label: 'How you would like to take part', type: 'textarea', required: true, max: 4000 },
    ],
  },
};

export const MESSAGE_TOPICS = {
  general: 'A general question',
  donation: 'Making a donation',
  partnership: 'Working together',
  membership: 'Volunteering or membership',
  media: 'Press and media',
} as const;
export type MessageTopic = keyof typeof MESSAGE_TOPICS;

export interface FormResult {
  ok?: boolean;
  message?: string;
  error?: string;
  fields?: Record<string, string>;
}
