import { createHash } from 'node:crypto';

export function hashKey(...parts: unknown[]): string {
  return createHash('sha1')
    .update(JSON.stringify(parts))
    .digest('hex')
    .slice(0, 12);
}