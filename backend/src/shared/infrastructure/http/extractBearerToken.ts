import { Maybe } from '@app/common/src/Maybe';

export function extractBearerToken(authHeader: string): Maybe<string> {
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return Maybe.none();
  return Maybe.some(parts[1]);
}
