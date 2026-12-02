# harryturnbull.com

Personal portfolio site for Harry Turnbull.

## Stack

- [Astro](https://astro.build/) — static site generator
- CSS — styling
- Deployed on [Netlify](https://app.netlify.com/projects/harryturnbull/overview) (sign in with GitHub)

## Pages

- `/` — About/home
- `/projects` — Project showcase (currently suspended)
- `/meet` — Contact page for people Harry meets at events (QR codes point here). Not in the nav, `noindex`. Its details (name, role, email, phone, links, photo) all live in `src/config/meet.ts`, which also feeds the vCard at `/harry-turnbull.vcf`. The form uses [Netlify Forms](https://docs.netlify.com/manage/forms/setup/) (form name `meet`).

## QR codes for /meet

```bash
npm run qr -- eagx-berlin
```

Writes `qr-codes/meet-eagx-berlin.svg` and `.png` (1200px) for `https://harryturnbull.com/meet?e=eagx-berlin`. The `e` value is stored with each form submission, so use one slug per event (lowercase letters, digits and hyphens).

## Content

Project content lives in `src/content/projects/` as Markdown files with YAML frontmatter. Project images are in `public/projects/`.

## Dev

```bash
npm install
npm run dev       # localhost:4321
npm run build     # production build to dist/
npm run preview   # preview production build locally
npm test          # checks the built /meet page and vCard (run after npm run build)
```
