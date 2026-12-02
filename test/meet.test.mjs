// Checks the built /meet page and vCard. Run `npm run build` first (`npm test` does).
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
