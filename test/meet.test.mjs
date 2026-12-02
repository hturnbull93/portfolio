// Checks the built /meet page and vCard. Needs `npm run build` first (CI runs it before `npm test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const read = (path) => readFileSync(new URL(path, dist), 'utf8');

test('vCard is valid 3.0 with the contact details', () => {
  const vcf = read('harry-turnbull.vcf');
  assert.ok(vcf.endsWith('\r\n'), 'ends with CRLF');
  const lines = vcf.slice(0, -2).split('\r\n');
  assert.ok(!vcf.replace(/\r\n/g, '').includes('\n'), 'only CRLF line breaks');
  assert.equal(lines[0], 'BEGIN:VCARD');
  assert.equal(lines[1], 'VERSION:3.0');
  assert.equal(lines.at(-1), 'END:VCARD');
  for (const line of lines) {
    assert.ok(Buffer.byteLength(line) <= 75, `line folded to 75 octets: ${line.slice(0, 40)}…`);
  }
  // Unfold continuation lines before checking properties.
  const unfolded = vcf.replace(/\r\n /g, '');
  for (const expected of [
    'N:Turnbull;Harry;;;',
    'FN:Harry Turnbull',
    'ORG:PauseAI',
    'TITLE:Head of Infrastructure',
    'EMAIL;TYPE=INTERNET,WORK:harry.turnbull@pauseai.info',
    'TEL;TYPE=CELL:+44 7788 161913',
    'URL:https://www.linkedin.com/in/harry-turnbull/',
    'URL:https://harryturnbull.com',
  ]) {
    assert.ok(unfolded.includes(`\r\n${expected}\r\n`), `has ${expected}`);
  }
});

test('/meet has a Netlify form with the event and page URL fields', () => {
  const html = read('meet/index.html');
  const form = html.match(/<form[^>]*>/)?.[0];
  assert.ok(form, 'has a form');
  assert.match(form, /name="meet"/);
  assert.match(form, /method="POST"/i);
  assert.match(form, /data-netlify="true"/);
  assert.match(form, /netlify-honeypot="bot-field"/);
  assert.match(html, /<input type="hidden" name="form-name" value="meet"/);
  assert.match(html, /name="bot-field"/);
  assert.match(html, /<input type="hidden" name="event"/);
  assert.match(html, /<input type="hidden" name="page_url"/);
  assert.match(html, /name="name"[^>]*required/);
  assert.match(html, /name="contact"[^>]*required/);
  assert.match(html, /name="message"/);
  assert.match(html, /type="checkbox" name="pauseai_updates"/);
  assert.match(html, /href="\/harry-turnbull.vcf"/);
});

test('/meet is noindex and not in the site nav', () => {
  assert.match(read('meet/index.html'), /<meta name="robots" content="noindex, nofollow">/);
  assert.match(read('meet/thanks/index.html'), /<meta name="robots" content="noindex, nofollow">/);
  assert.doesNotMatch(read('index.html'), /href="\/meet/);
  const toml = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
  assert.match(toml, /for = "\/meet\/\*"\s+\[headers.values\]\s+X-Robots-Tag = "noindex, nofollow"/);
});

test('foldLine keeps every line within 75 octets and unfolds back', async () => {
  const { foldLine, buildVCard } = await import('../src/lib/vcard.ts');
  const long = `NOTE:${'é'.repeat(60)}${'x'.repeat(200)}`;
  const folded = foldLine(long);
  for (const line of folded.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.equal(folded.replace(/\r\n /g, ''), long);

  const vcf = buildVCard({
    firstName: 'A', lastName: 'B', org: 'O', title: 'T', email: 'a@b.c', phone: '+1',
    urls: [], photoJpegBase64: 'A'.repeat(500),
  });
  for (const line of vcf.slice(0, -2).split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75);
  assert.match(vcf.replace(/\r\n /g, ''), new RegExp(`\r\nPHOTO;ENCODING=b;TYPE=JPEG:A{500}\r\n`));
});

test('contact field pattern accepts emails and phone numbers, rejects junk', () => {
  const html = read('meet/index.html');
  const source = html.match(/name="contact"[^>]*pattern="([^"]+)"/)[1].replace(/&amp;/g, '&');
  const pattern = new RegExp(`^(?:${source})$`, 'v'); // how browsers compile pattern=""
  for (const ok of ['ada@example.org', '07788 161913', '+44 7788 161913', '(020) 7946-0018']) {
    assert.ok(pattern.test(ok), ok);
  }
  for (const bad of ['nope', '-------', '       ', '(((())))', '12345']) {
    assert.ok(!pattern.test(bad), bad);
  }
});
