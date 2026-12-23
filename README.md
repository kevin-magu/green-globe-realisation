# Green Globe Realisation website

The website and admin area of Green Globe Realisation, built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Lucide, Tiptap 3 and Supabase Postgres. It is hosted on Vercel.

## Run it on your computer

You need Node.js 22.

```
npm install
npm run dev
```

Open http://localhost:3000. The public pages work straight away, using the text in `src/app/data/content.json`. The forms and the admin area need the database.

## Connect the database

1. Create a new project on Supabase for this website only.
2. Open the SQL editor, paste in the file from `supabase/migrations` and run it. Running it twice does no harm.
3. In the same editor, give the website its own login. Use a long random password:

   ```
   alter role ggr_app with login password 'your-long-random-password';
   ```

4. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL` and `SESSION_SECRET`. The comments in the file explain each value. `.env.local` stays on your computer and is never committed.
5. Load the starting content, then create the first admin account:

   ```
   npm run db:seed
   npm run admin:create -- you@example.com "Your Name" owner
   ```

Loading the content again adds only what is missing. It does not overwrite edits made in the admin area. Once the database is connected, the website reads from it and `content.json` is no longer used for the live pages.

## Put it on Vercel

1. Import this repository in Vercel and set the production branch to `main` under Settings, Environments.
2. Add the values from `.env.example` under Settings, Environment Variables.
3. Deploy.

| Name | Needed for |
| --- | --- |
| `DATABASE_URL` | Forms, admin area and editable content |
| `SESSION_SECRET` | Signing in to the admin area |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Emails to applicants and the office |
| `NOTIFY_EMAIL` | The inbox that hears about new applications and messages |
| `NEXT_PUBLIC_SITE_URL` | The address used in the sitemap, shared links and emails |

Without a database the site still deploys. The forms then tell visitors to write to the office by email.

## The admin area

Sign in at `/admin`. There are three kinds of account:

- A writer drafts stories and news.
- An editor can also publish, answer applications and messages, and change projects, programmes and the team page.
- An owner can also add and close accounts.

Changes show on the website as soon as they are saved.

## Where things are

- `src/app`: the pages, with the admin area in `src/app/admin`
- `src/app/lib`: shared code, with database code in `src/app/lib/server`
- `components`: the header, footer, forms, page blocks and admin controls
- `public/photos` and `public/logos`: pictures
- `next.config.ts`: security headers and the redirects from the old `.php` addresses

Before committing a change, run `npm run lint` and `npm run build`.
