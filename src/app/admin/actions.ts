'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { countWords, docToText, sanitizeDoc, slugify } from '../lib/content';
import { APPLICATION_LABEL } from '../lib/forms';
import type { Photo, PostKind, ProjectStatus, Stat } from '../lib/types';
import {
  createPost, deletePerson, deletePost, deleteProject, freeSlug, getPost, savePerson, savePost, saveProgramme, saveProject,
} from '../lib/server/admin-content';
import { getSessionMember, hasRole, signIn, signOut } from '../lib/server/auth';
import { isDatabaseConfigured } from '../lib/server/db';
import { decideApplication, deleteApplication, deleteMessage, deleteSubscriber, setMessageStatus } from '../lib/server/inbox';
import { sendMail } from '../lib/server/mail';
import { MIN_PASSWORD_LENGTH } from '../lib/server/password';
import { rateLimit } from '../lib/server/security';
import { getProgrammes } from '../lib/server/site-content';
import {
  checkPassword, createMember, isThrottled, listMembers, ownerCount, setPassword, updateMemberAdmin, updateProfile,
  type TeamMember, type TeamRole,
} from '../lib/server/team';

export interface FormState {
  ok?: boolean;
  error?: string;
  message?: string;
  /** Sign-in only: the email typed, so a failed attempt keeps it filled in. */
  email?: string;
}

const str = (form: FormData, key: string, max: number) => String(form.get(key) ?? '').replace(/\r\n/g, '\n').trim().slice(0, max);
const NOT_ALLOWED: FormState = { error: 'Your session has ended or your account cannot do this. Sign in again.' };

/** Every action checks the account itself, because actions can be called without opening the page. */
async function allowed(role: TeamRole): Promise<TeamMember | null> {
  const member = await getSessionMember();
  return member && hasRole(member, role) ? member : null;
}

// Every public page shows some of this content, so a change refreshes them all.
const refreshSite = () => revalidatePath('/', 'layout');

function saveError(err: unknown): FormState {
  console.error('Admin save failed:', (err as Error).message);
  return { error: 'That could not be saved. Try again in a moment.' };
}

// Photos are either built into the site or uploaded through the admin area.
const PHOTO_SRC = /^\/(photos\/[\w.-]+|api\/media\/[0-9a-f-]{36})$/i;

function photos(form: FormData, key: string, max: number): Photo[] {
  try {
    const raw: unknown = JSON.parse(String(form.get(key) || '[]'));
    if (!Array.isArray(raw)) return [];
    return raw
      .map(p => ({ src: String(p?.src ?? ''), alt: String(p?.alt ?? '').trim().slice(0, 300) }))
      .filter(p => PHOTO_SRC.test(p.src))
      .slice(0, max);
  } catch {
    return [];
  }
}

// Session ---------------------------------------------------------------------

export async function signInAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!isDatabaseConfigured()) return { error: 'The database is not connected yet.' };
  const email = str(form, 'email', 254).toLowerCase();
  const password = String(form.get('password') ?? '').slice(0, 200);
  if (!email || !password) return { error: 'Enter your email and password.', email };
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (!rateLimit(`signin:${ip}`, 10, 10 * 60 * 1000)) return { error: 'Too many attempts from this connection. Wait 10 minutes and try again.', email };
  if (await isThrottled(email)) return { error: 'Too many attempts. Wait 15 minutes and try again.', email };
  const member = await signIn(email, password);
  if (!member) return { error: 'That email and password do not match an active account.', email };
  redirect('/admin/dashboard');
}

export async function signOutAction(): Promise<void> {
  await signOut();
  redirect('/admin');
}

// Applications, messages, newsletter --------------------------------------------

export async function decideApplicationAction(form: FormData): Promise<void> {
  const member = await allowed('editor');
  if (!member) redirect('/admin');
  const status = str(form, 'status', 10);
  if (status !== 'approved' && status !== 'declined') return;
  const a = await decideApplication(str(form, 'id', 36), status, member.id);
  if (a) {
    const kind = APPLICATION_LABEL[a.kind].toLowerCase();
    after(() => sendMail(a.email, `Your application (${a.reference})`, status === 'approved'
      ? [`Dear ${a.name},`, `We have accepted your application to join Green Globe Realisation as ${kind === 'organisation' ? 'an organisation' : `a ${kind}`}.`, 'We will write to you again about the first activity you can take part in. If you have questions before then, reply to this email.']
      : [`Dear ${a.name},`, 'Thank you for applying to Green Globe Realisation. We cannot take your application further at the moment.', 'You are welcome to apply again later.']));
  }
  revalidatePath('/admin', 'layout');
}

export async function deleteApplicationAction(form: FormData): Promise<void> {
  if (!(await allowed('editor'))) redirect('/admin');
  await deleteApplication(str(form, 'id', 36));
  revalidatePath('/admin', 'layout');
}

export async function messageStatusAction(form: FormData): Promise<void> {
  const member = await allowed('editor');
  if (!member) redirect('/admin');
  await setMessageStatus(str(form, 'id', 36), form.get('status') === 'answered' ? 'answered' : 'new', member.id);
  revalidatePath('/admin', 'layout');
}

export async function deleteMessageAction(form: FormData): Promise<void> {
  if (!(await allowed('editor'))) redirect('/admin');
  await deleteMessage(str(form, 'id', 36));
  revalidatePath('/admin', 'layout');
}

export async function deleteSubscriberAction(form: FormData): Promise<void> {
  if (!(await allowed('editor'))) redirect('/admin');
  await deleteSubscriber(str(form, 'id', 36));
  revalidatePath('/admin', 'layout');
}

// Projects and programmes -------------------------------------------------------

export async function saveProjectAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('editor'))) return NOT_ALLOWED;
  const original = str(form, 'original', 120) || null;
  const title = str(form, 'title', 200);
  const programme = str(form, 'programme', 120);
  const status = str(form, 'status', 10) as ProjectStatus;
  if (title.length < 2) return { error: 'Give the project a title.' };
  if (!['planned', 'ongoing', 'complete'].includes(status)) return { error: 'Choose a status.' };
  if (!(await getProgrammes()).some(p => p.slug === programme)) return { error: 'Choose a programme.' };
  const images = photos(form, 'images', 30);
  if (images.some(p => !p.alt)) return { error: 'Describe every photo, for readers who cannot see it.' };
  const stats: Stat[] = [1, 2, 3]
    .map(n => ({ value: str(form, `value${n}`, 30), label: str(form, `label${n}`, 60) }))
    .filter(s => s.value && s.label);
  let slug = original;
  try {
    // The address stays the same when a title changes, so shared links keep working.
    slug = original ?? await freeSlug('projects', slugify(title) || 'project', null);
    await saveProject(original, {
      slug, programme, title, status, images, stats, featured: form.get('featured') === 'on',
      location: str(form, 'location', 160), summary: str(form, 'summary', 500), body: str(form, 'body', 8000),
    });
  } catch (err) {
    return saveError(err);
  }
  refreshSite();
  if (!original) redirect(`/admin/projects/${slug}?saved=1`);
  return { ok: true, message: 'Saved. The website shows the change now.' };
}

export async function deleteProjectAction(form: FormData): Promise<void> {
  if (!(await allowed('editor'))) redirect('/admin');
  await deleteProject(str(form, 'id', 120));
  refreshSite();
  redirect('/admin/projects');
}

export async function saveProgrammeAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('editor'))) return NOT_ALLOWED;
  const name = str(form, 'name', 120);
  if (name.length < 2) return { error: 'Give the programme a name.' };
  const [photo] = photos(form, 'image', 1);
  if (photo && !photo.alt) return { error: 'Describe the photo, for readers who cannot see it.' };
  const original = str(form, 'original', 120) || null;
  let slug = original;
  try {
    slug = original ?? await freeSlug('programmes', slugify(name) || 'programme', null);
    await saveProgramme(original, {
      slug, name, tagline: str(form, 'tagline', 300), body: str(form, 'body', 6000), image: photo?.src ?? null, imageAlt: photo?.alt ?? '',
      objectives: str(form, 'objectives', 4000).split('\n').map(o => o.trim()).filter(Boolean).slice(0, 12),
    });
  } catch (err) {
    return saveError(err);
  }
  refreshSite();
  if (!original) redirect(`/admin/programmes/${slug}?saved=1`);
  return { ok: true, message: 'Saved. The website shows the change now.' };
}

// Stories and news --------------------------------------------------------------

export async function newPostAction(form: FormData): Promise<void> {
  const member = await allowed('writer');
  if (!member) redirect('/admin');
  const kind: PostKind = form.get('kind') === 'news' ? 'news' : 'story';
  redirect(`/admin/posts/${await createPost(kind, member.id)}`);
}

export async function savePostAction(_prev: FormState, form: FormData): Promise<FormState> {
  const member = await allowed('writer');
  if (!member) return NOT_ALLOWED;
  const id = str(form, 'id', 36);
  const post = await getPost(id);
  if (!post) return { error: 'This story has been deleted.' };
  // Writers work on their own drafts. Editors publish.
  const editor = hasRole(member, 'editor');
  if (!editor && (post.authorId !== member.id || post.status === 'published')) return { error: 'Only an editor can change this one.' };

  const intent = str(form, 'intent', 10);
  if (!editor && intent === 'publish') return { error: 'Only an editor can publish.' };
  const published = intent === 'publish' ? true : intent === 'unpublish' ? false : post.status === 'published';
  const title = str(form, 'title', 200);
  const programme = str(form, 'programme', 120);
  let raw: unknown = null;
  try { raw = JSON.parse(String(form.get('body') || 'null')); } catch { return { error: 'The text could not be read. Reload the page and try again.' }; }
  const body = sanitizeDoc(raw);
  const [cover] = photos(form, 'cover', 1);
  const gallery = photos(form, 'gallery', 30);
  if (published) {
    if (title.length < 2) return { error: 'Add a title before publishing.' };
    if (countWords(docToText(body)) < 10) return { error: 'Write the text before publishing.' };
    if ([cover, ...gallery].some(p => p && !p.alt)) return { error: 'Describe every photo before publishing.' };
  }
  try {
    // A draft's address follows its title. Once published it stays the same.
    const slug = post.publishedAt || !title ? post.slug : await freeSlug('posts', slugify(title) || 'story', post.slug);
    await savePost(id, {
      kind: form.get('kind') === 'news' ? 'news' : 'story', slug, title, dek: str(form, 'dek', 400), location: str(form, 'location', 160),
      programme: (await getProgrammes()).some(p => p.slug === programme) ? programme : null, body, cover: cover ?? null, gallery, published,
    });
  } catch (err) {
    return saveError(err);
  }
  refreshSite();
  return { ok: true, message: intent === 'publish' ? 'Published.' : intent === 'unpublish' ? 'Taken off the website and saved as a draft.' : 'Saved.' };
}

export async function deletePostAction(form: FormData): Promise<void> {
  const member = await allowed('writer');
  if (!member) redirect('/admin');
  const post = await getPost(str(form, 'id', 36));
  if (post && (hasRole(member, 'editor') || (post.authorId === member.id && post.status === 'draft'))) await deletePost(post.id);
  refreshSite();
  redirect('/admin/posts');
}

// Team page ---------------------------------------------------------------------

export async function savePersonAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('editor'))) return NOT_ALLOWED;
  const original = str(form, 'original', 120) || null;
  const name = str(form, 'name', 120);
  if (name.length < 2) return { error: 'Enter a full name.' };
  const linkedin = str(form, 'linkedin', 300);
  const twitter = str(form, 'twitter', 300);
  if ([linkedin, twitter].some(u => u && !/^https:\/\/\S+$/.test(u))) return { error: 'Links must start with https://' };
  let slug = original;
  try {
    slug = original ?? await freeSlug('people', slugify(name) || 'member', null);
    await savePerson(original, { slug, name, role: str(form, 'role', 120), bio: str(form, 'bio', 4000), photo: photos(form, 'photo', 1)[0]?.src ?? null, linkedin, twitter });
  } catch (err) {
    return saveError(err);
  }
  refreshSite();
  if (!original) redirect(`/admin/people/${slug}?saved=1`);
  return { ok: true, message: 'Saved. The website shows the change now.' };
}

export async function deletePersonAction(form: FormData): Promise<void> {
  if (!(await allowed('editor'))) redirect('/admin');
  await deletePerson(str(form, 'id', 120));
  refreshSite();
  redirect('/admin/people');
}

// Accounts ----------------------------------------------------------------------

function passwordProblem(password: string, email: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  if (password.length > 200) return 'That password is too long.';
  if (password.toLowerCase().includes(email.split('@')[0].toLowerCase())) return 'Do not use your email name in the password.';
  if (/^(.)\1+$/.test(password) || /^(password|greenglobe|1234567890)/i.test(password)) return 'Choose a password that is harder to guess.';
  return null;
}

export async function updateProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  const member = await allowed('writer');
  if (!member) return NOT_ALLOWED;
  const displayName = str(form, 'displayName', 80);
  if (displayName.length < 2) return { error: 'Enter your full name.' };
  await updateProfile(member.id, { displayName, title: str(form, 'title', 80), bio: member.bio });
  revalidatePath('/admin', 'layout');
  return { ok: true, message: 'Saved.' };
}

export async function changePasswordAction(_prev: FormState, form: FormData): Promise<FormState> {
  const member = await allowed('writer');
  if (!member) return NOT_ALLOWED;
  if (!rateLimit(`password:${member.id}`, 8, 15 * 60 * 1000)) return { error: 'Too many attempts. Wait 15 minutes and try again.' };
  const next = String(form.get('next') ?? '');
  if (!(await checkPassword(member.id, String(form.get('current') ?? '').slice(0, 200)))) return { error: 'Your current password is not right.' };
  const problem = passwordProblem(next, member.email);
  if (problem) return { error: problem };
  if (next !== String(form.get('confirm') ?? '')) return { error: 'The new passwords do not match.' };
  await setPassword(member.id, next);
  return { ok: true, message: 'Password changed.' };
}

const ROLES: TeamRole[] = ['writer', 'editor', 'owner'];

export async function addMemberAction(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await allowed('owner');
  if (!me) return NOT_ALLOWED;
  const email = str(form, 'email', 254).toLowerCase();
  const displayName = str(form, 'displayName', 80);
  const role = str(form, 'role', 10) as TeamRole;
  const password = String(form.get('password') ?? '');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Enter a valid email address.' };
  if (displayName.length < 2) return { error: 'Enter their full name.' };
  if (!ROLES.includes(role)) return { error: 'Choose a role.' };
  const problem = passwordProblem(password, email);
  if (problem) return { error: `Temporary password: ${problem}` };
  if ((await listMembers()).some(m => m.email === email)) return { error: 'There is already an account with that email address.' };
  await createMember({ email, displayName, title: '', role, password, createdBy: me.id });
  revalidatePath('/admin/accounts');
  return { ok: true, message: `${displayName} can now sign in. Give them the temporary password in private.` };
}

export async function updateMemberAction(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await allowed('owner'))) return NOT_ALLOWED;
  const role = str(form, 'role', 10) as TeamRole;
  const active = form.get('active') === 'on';
  const password = String(form.get('password') ?? '');
  if (!ROLES.includes(role)) return { error: 'Choose a role.' };
  const target = (await listMembers()).find(m => m.id === str(form, 'id', 36));
  if (!target) return { error: 'That account no longer exists.' };
  const losingOwner = target.role === 'owner' && target.active && (role !== 'owner' || !active);
  if (losingOwner && (await ownerCount()) <= 1) return { error: 'The site needs at least one active owner.' };
  const problem = password ? passwordProblem(password, target.email) : null;
  if (problem) return { error: problem };
  await updateMemberAdmin(target.id, { role, active, title: target.title });
  if (password) await setPassword(target.id, password);
  revalidatePath('/admin/accounts');
  return { ok: true, message: `Saved${password ? ', and the new password is set' : ''}.` };
}
