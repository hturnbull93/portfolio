import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { meet } from '../config/meet';
import { buildVCard } from '../lib/vcard';

// Built once at build time into dist/harry-turnbull.vcf (static output).
export const GET: APIRoute = async () => {
  let photoJpegBase64: string | undefined;
  if (meet.photo) {
    if (!/\.jpe?g$/i.test(meet.photo)) throw new Error(`meet.photo must be a JPEG (the vCard embeds it as TYPE=JPEG): ${meet.photo}`);
    // Builds run from the repo root; import.meta.url points into Astro's bundle, so not used here.
    photoJpegBase64 = (await readFile(join(process.cwd(), 'public', meet.photo))).toString('base64');
  }

  const body = buildVCard({
    firstName: meet.firstName,
    lastName: meet.lastName,
    org: meet.org,
    title: meet.title,
    email: meet.email,
    phone: meet.phoneIntl,
    urls: [meet.linkedinUrl, meet.siteUrl, meet.pauseaiUrl],
    photoJpegBase64,
  });

  return new Response(body, {
    headers: { 'Content-Type': 'text/vcard; charset=utf-8' },
  });
};
