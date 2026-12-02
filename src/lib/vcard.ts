// Minimal vCard 3.0 (RFC 2426) writer. 3.0 rather than 4.0 because iOS
// Contacts and Android's contacts importers both handle 3.0 reliably.

export interface VCardInput {
  firstName: string;
  lastName: string;
  org: string;
  title: string;
  email: string;
  phone: string;
  urls: string[];
  // Base64 JPEG, embedded so the photo works offline and on iOS (which ignores PHOTO URIs).
  photoJpegBase64?: string;
}

// Escape text values: backslash, comma, semicolon and newlines (RFC 2426 section 4).
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;')
    .replace(/\r?\n/g, '\\n');
}

// Fold lines longer than 75 octets: continuation lines start with a single space.
export function foldLine(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let currentBytes = 0;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    const limit = parts.length === 0 ? 75 : 74; // leading space counts on continuation lines
    if (currentBytes + size > limit) {
      parts.push(current);
      current = '';
      currentBytes = 0;
    }
    current += char;
    currentBytes += size;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function buildVCard(input: VCardInput): string {
  const e = escapeText;
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${e(input.lastName)};${e(input.firstName)};;;`,
    `FN:${e(`${input.firstName} ${input.lastName}`)}`,
    `ORG:${e(input.org)}`,
    `TITLE:${e(input.title)}`,
    `EMAIL;TYPE=INTERNET,WORK:${input.email}`,
    `TEL;TYPE=CELL:${input.phone}`,
    ...input.urls.map((url) => `URL:${url}`),
  ];
  if (input.photoJpegBase64) {
    lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${input.photoJpegBase64}`);
  }
  lines.push('END:VCARD');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
