import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);

function detectMime(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (
    buf.slice(0, 4).toString('ascii') === 'RIFF' &&
    buf.slice(8, 12).toString('ascii') === 'WEBP'
  )
    return 'webp';
  return null;
}

export async function saveImage(file: File): Promise<string> {
  if (!ALLOWED.has(file.type)) {
    throw new Error('Only JPEG, PNG, or WEBP images are allowed');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image must be smaller than 2 MB');
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const detected = detectMime(buf);
  if (!detected) throw new Error('File is not a valid image');

  const dir = path.join(process.cwd(), 'public', 'uploads');
  await fs.mkdir(dir, { recursive: true });

  const name = `${crypto.randomBytes(12).toString('hex')}.${detected}`;
  await fs.writeFile(path.join(dir, name), buf);

  return `/uploads/${name}`;
}
