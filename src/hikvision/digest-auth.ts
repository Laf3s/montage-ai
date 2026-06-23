import crypto from 'crypto';

export function md5(value: string): string {
  return crypto.createHash('md5').update(value).digest('hex');
}

export function parseDigestParams(header: string): Record<string, string> {
  const result: Record<string, string> = {};
  const regex = /(\w+)="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(header)) !== null) {
    result[m[1]] = m[2];
  }
  return result;
}

export function buildDigestHeader(
  method: string,
  uri: string,
  username: string,
  password: string,
  params: Record<string, string>
): string {
  const realm = params['realm'] ?? '';
  const nonce = params['nonce'] ?? '';
  const qop = params['qop'];
  const ha1 = md5(`${username}:${realm}:${password}`);
  const ha2 = md5(`${method.toUpperCase()}:${uri}`);
  const nc = '00000001';
  const cnonce = crypto.randomBytes(8).toString('hex');
  const response =
    qop === 'auth'
      ? md5(`${ha1}:${nonce}:${nc}:${cnonce}:${qop}:${ha2}`)
      : md5(`${ha1}:${nonce}:${ha2}`);
  let header = `Digest username="${username}", realm="${realm}", nonce="${nonce}", uri="${uri}", response="${response}"`;
  if (qop === 'auth') {
    header += `, qop=${qop}, nc=${nc}, cnonce="${cnonce}"`;
  }
  return header;
}
