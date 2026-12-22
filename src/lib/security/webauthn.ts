import crypto from 'node:crypto';
import type { Request } from 'express';
import { resolveSafeAppOrigin } from './http.ts';

export type WebAuthnFlow = 'register' | 'auth';

export interface WebAuthnChallengeRecord {
  challenge: string;
  userId: number;
  flow: WebAuthnFlow;
  rpId: string;
  allowedOrigins: string[];
  expiresAt: number;
}

const CHALLENGE_TTL_MS = 2 * 60 * 1000;
const CHALLENGE_MAX_ENTRIES = 5000;
const activeChallenges = new Map<string, WebAuthnChallengeRecord>();

export function bufferToBase64Url(buf: Buffer | Uint8Array): string {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function base64UrlToBuffer(value: string): Buffer {
  const clean = value.trim().replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length === 0) {
    throw new Error('Invalid base64url encoding');
  }
  const padLen = (4 - (clean.length % 4)) % 4;
  return Buffer.from(clean + '='.repeat(padLen), 'base64');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function readUint(buf: Buffer, offset: number, additionalInfo: number): { value: number; nextOffset: number } {
  if (additionalInfo < 24) {
    return { value: additionalInfo, nextOffset: offset };
  }
  if (additionalInfo === 24) {
    if (offset + 1 > buf.length) throw new Error('Unexpected end of CBOR input');
    return { value: buf.readUInt8(offset), nextOffset: offset + 1 };
  }
  if (additionalInfo === 25) {
    if (offset + 2 > buf.length) throw new Error('Unexpected end of CBOR input');
    return { value: buf.readUInt16BE(offset), nextOffset: offset + 2 };
  }
  if (additionalInfo === 26) {
    if (offset + 4 > buf.length) throw new Error('Unexpected end of CBOR input');
    return { value: buf.readUInt32BE(offset), nextOffset: offset + 4 };
  }
  throw new Error('Unsupported CBOR integer length');
}

export function decodeCborValue(
  buf: Buffer,
  offset = 0,
  depth = 0
): { value: unknown; nextOffset: number } {
  if (depth > 8) throw new Error('CBOR nesting too deep');
  if (offset >= buf.length) throw new Error('Unexpected end of CBOR input');

  const initial = buf[offset]!;
  const majorType = initial >> 5;
  const additionalInfo = initial & 0x1f;
  let cursor = offset + 1;

  if (majorType === 0) {
    const { value, nextOffset } = readUint(buf, cursor, additionalInfo);
    return { value, nextOffset };
  }

  if (majorType === 1) {
    const { value, nextOffset } = readUint(buf, cursor, additionalInfo);
    return { value: -1 - value, nextOffset };
  }

  if (majorType === 2) {
    const { value: len, nextOffset } = readUint(buf, cursor, additionalInfo);
    cursor = nextOffset;
    if (cursor + len > buf.length) throw new Error('CBOR byte string out of bounds');
    return { value: buf.subarray(cursor, cursor + len), nextOffset: cursor + len };
  }

  if (majorType === 3) {
    const { value: len, nextOffset } = readUint(buf, cursor, additionalInfo);
    cursor = nextOffset;
    if (cursor + len > buf.length) throw new Error('CBOR text string out of bounds');
    return { value: buf.subarray(cursor, cursor + len).toString('utf8'), nextOffset: cursor + len };
  }

  if (majorType === 4) {
    const { value: count, nextOffset } = readUint(buf, cursor, additionalInfo);
    cursor = nextOffset;
    if (count > 256) throw new Error('CBOR array exceeds limit');
    const items: unknown[] = [];
    for (let i = 0; i < count; i += 1) {
      const decoded = decodeCborValue(buf, cursor, depth + 1);
      items.push(decoded.value);
      cursor = decoded.nextOffset;
    }
    return { value: items, nextOffset: cursor };
  }

  if (majorType === 5) {
    const { value: count, nextOffset } = readUint(buf, cursor, additionalInfo);
    cursor = nextOffset;
    if (count > 128) throw new Error('CBOR map exceeds limit');
    const map = new Map<unknown, unknown>();
    for (let i = 0; i < count; i += 1) {
      const key = decodeCborValue(buf, cursor, depth + 1);
      const val = decodeCborValue(buf, key.nextOffset, depth + 1);
      map.set(key.value, val.value);
      cursor = val.nextOffset;
    }
    return { value: map, nextOffset: cursor };
  }

  if (majorType === 6) {
    const { nextOffset } = readUint(buf, cursor, additionalInfo);
    return decodeCborValue(buf, nextOffset, depth + 1);
  }

  if (majorType === 7) {
    if (additionalInfo === 20) return { value: false, nextOffset: cursor };
    if (additionalInfo === 21) return { value: true, nextOffset: cursor };
    if (additionalInfo === 22) return { value: null, nextOffset: cursor };
    if (additionalInfo === 23) return { value: undefined, nextOffset: cursor };
  }

  throw new Error(`Unsupported CBOR major type ${majorType}`);
}

export function coseKeyToSpki(coseObj: unknown): { publicKeySpki: string; algorithm: number } {
  if (!(coseObj instanceof Map)) {
    throw new Error('Invalid COSE public key structure');
  }

  const kty = coseObj.get(1);
  const alg = coseObj.get(3);

  // EC2 (ES256 / P-256)
  if (kty === 2 && alg === -7) {
    const crv = coseObj.get(-1);
    const x = coseObj.get(-2);
    const y = coseObj.get(-3);
    if (crv !== 1 || !Buffer.isBuffer(x) || !Buffer.isBuffer(y) || x.length !== 32 || y.length !== 32) {
      throw new Error('Unsupported EC2 curve or key coordinates');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'EC',
        crv: 'P-256',
        x: bufferToBase64Url(x),
        y: bufferToBase64Url(y),
      },
      format: 'jwk',
    });
    const spkiDer = keyObj.export({ type: 'spki', format: 'der' }) as Buffer;
    return { publicKeySpki: bufferToBase64Url(spkiDer), algorithm: -7 };
  }

  // RSA (RS256)
  if (kty === 3 && alg === -257) {
    const n = coseObj.get(-1);
    const e = coseObj.get(-2);
    if (!Buffer.isBuffer(n) || !Buffer.isBuffer(e) || n.length < 128) {
      throw new Error('Invalid RSA COSE public key parameters');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'RSA',
        n: bufferToBase64Url(n),
        e: bufferToBase64Url(e),
      },
      format: 'jwk',
    });
    const spkiDer = keyObj.export({ type: 'spki', format: 'der' }) as Buffer;
    return { publicKeySpki: bufferToBase64Url(spkiDer), algorithm: -257 };
  }

  // OKP (Ed25519 / EdDSA)
  if (kty === 1 && alg === -8) {
    const crv = coseObj.get(-1);
    const x = coseObj.get(-2);
    if (crv !== 6 || !Buffer.isBuffer(x) || x.length !== 32) {
      throw new Error('Unsupported OKP curve or key parameter');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'OKP',
        crv: 'Ed25519',
        x: bufferToBase64Url(x),
      },
      format: 'jwk',
    });
    const spkiDer = keyObj.export({ type: 'spki', format: 'der' }) as Buffer;
    return { publicKeySpki: bufferToBase64Url(spkiDer), algorithm: -8 };
  }

  throw new Error('Unsupported WebAuthn key algorithm');
}

export interface ParsedAuthenticatorData {
  rpIdHash: Buffer;
  flags: number;
  userPresent: boolean;
  userVerified: boolean;
  attestedDataIncluded: boolean;
  signCount: number;
  credentialId?: Buffer;
  publicKeySpki?: string;
  algorithm?: number;
}

export function parseAuthenticatorData(
  authData: Buffer,
  expectAttestedData: boolean
): ParsedAuthenticatorData {
  if (authData.length < 37) {
    throw new Error('Authenticator data is too short');
  }
  const rpIdHash = authData.subarray(0, 32);
  const flags = authData[32]!;
  const userPresent = (flags & 0x01) !== 0;
  const userVerified = (flags & 0x04) !== 0;
  const attestedDataIncluded = (flags & 0x40) !== 0;
  const signCount = authData.readUInt32BE(33);

  const parsed: ParsedAuthenticatorData = {
    rpIdHash,
    flags,
    userPresent,
    userVerified,
    attestedDataIncluded,
    signCount,
  };

  if (expectAttestedData) {
    if (!attestedDataIncluded || authData.length < 55) {
      throw new Error('Missing attested credential data');
    }
    const credIdLen = authData.readUInt16BE(53);
    if (credIdLen === 0 || 55 + credIdLen >= authData.length) {
      throw new Error('Invalid credential ID length in authenticator data');
    }
    const credentialId = authData.subarray(55, 55 + credIdLen);
    const coseOffset = 55 + credIdLen;
    const decoded = decodeCborValue(authData, coseOffset);
    const { publicKeySpki, algorithm } = coseKeyToSpki(decoded.value);
    parsed.credentialId = credentialId;
    parsed.publicKeySpki = publicKeySpki;
    parsed.algorithm = algorithm;
  }

  return parsed;
}

export function resolveWebAuthnRpAndOrigins(req: Request): {
  rpId: string;
  allowedOrigins: string[];
} {
  const safeAppOrigin = resolveSafeAppOrigin(req);
  const allowedSet = new Set<string>([safeAppOrigin]);

  const rawOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const rawForwardedHost = typeof req.headers['x-forwarded-host'] === 'string'
    ? req.headers['x-forwarded-host'].split(',')[0]?.trim() || ''
    : '';
  const rawHost = rawForwardedHost || (typeof req.headers.host === 'string' ? req.headers.host.trim() : '');

  let rpId = 'localhost';
  try {
    rpId = new URL(safeAppOrigin).hostname;
  } catch {
    rpId = 'localhost';
  }

  if (rawOrigin) {
    try {
      const originUrl = new URL(rawOrigin);
      const isHttps = originUrl.protocol === 'https:';
      const isLocalHttp =
        originUrl.protocol === 'http:' &&
        (originUrl.hostname === 'localhost' || originUrl.hostname === '127.0.0.1');
      if ((isHttps || isLocalHttp) && /^[a-z0-9.-]+$/i.test(originUrl.hostname)) {
        rpId = originUrl.hostname;
        allowedSet.add(originUrl.origin);
      }
    } catch {
      // ignore invalid origin header
    }
  } else if (rawHost && /^[a-z0-9.-]+(:\d{1,5})?$/i.test(rawHost)) {
    const hostname = rawHost.split(':')[0] || 'localhost';
    rpId = hostname;
    const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
    allowedSet.add(`${isLocal ? 'http' : 'https'}://${rawHost}`);
  }

  return {
    rpId,
    allowedOrigins: Array.from(allowedSet),
  };
}

function challengeKey(userId: number, flow: WebAuthnFlow): string {
  return `${userId}:${flow}`;
}

export function issueWebAuthnChallenge(params: {
  userId: number;
  flow: WebAuthnFlow;
  rpId: string;
  allowedOrigins: string[];
}): WebAuthnChallengeRecord {
  const now = Date.now();
  if (activeChallenges.size >= CHALLENGE_MAX_ENTRIES) {
    for (const [k, v] of activeChallenges.entries()) {
      if (v.expiresAt <= now) activeChallenges.delete(k);
    }
    if (activeChallenges.size >= CHALLENGE_MAX_ENTRIES) {
      const oldest = activeChallenges.keys().next().value;
      if (oldest) activeChallenges.delete(oldest);
    }
  }

  const record: WebAuthnChallengeRecord = {
    challenge: bufferToBase64Url(crypto.randomBytes(32)),
    userId: params.userId,
    flow: params.flow,
    rpId: params.rpId,
    allowedOrigins: params.allowedOrigins,
    expiresAt: now + CHALLENGE_TTL_MS,
  };
  activeChallenges.set(challengeKey(params.userId, params.flow), record);
  return record;
}

export function consumeWebAuthnChallenge(
  userId: number,
  flow: WebAuthnFlow
): WebAuthnChallengeRecord | null {
  const key = challengeKey(userId, flow);
  const record = activeChallenges.get(key) ?? null;
  activeChallenges.delete(key);
  if (!record || record.expiresAt <= Date.now()) {
    return null;
  }
  return record;
}

function parseAndValidateClientData(params: {
  clientDataJSON: string;
  expectedType: 'webauthn.create' | 'webauthn.get';
  expectedChallenge: string;
  allowedOrigins: string[];
}): Buffer {
  const clientDataBuf = base64UrlToBuffer(params.clientDataJSON);
  let parsed: { type?: unknown; challenge?: unknown; origin?: unknown };
  try {
    parsed = JSON.parse(clientDataBuf.toString('utf8')) as {
      type?: unknown;
      challenge?: unknown;
      origin?: unknown;
    };
  } catch {
    throw new Error('Malformed WebAuthn clientDataJSON');
  }

  if (parsed.type !== params.expectedType) {
    throw new Error('Unexpected WebAuthn clientData type');
  }
  if (typeof parsed.challenge !== 'string' || !timingSafeStringEqual(parsed.challenge, params.expectedChallenge)) {
    throw new Error('WebAuthn challenge mismatch');
  }
  if (typeof parsed.origin !== 'string' || !params.allowedOrigins.includes(parsed.origin)) {
    throw new Error('WebAuthn origin mismatch');
  }
  return clientDataBuf;
}

export function verifyRegistrationResponse(params: {
  id: string;
  rawId: string;
  clientDataJSON: string;
  attestationObject: string;
  expectedChallenge: string;
  rpId: string;
  allowedOrigins: string[];
}): {
  credentialId: string;
  publicKeySpki: string;
  algorithm: number;
  signCount: number;
} {
  parseAndValidateClientData({
    clientDataJSON: params.clientDataJSON,
    expectedType: 'webauthn.create',
    expectedChallenge: params.expectedChallenge,
    allowedOrigins: params.allowedOrigins,
  });

  const attestationBuf = base64UrlToBuffer(params.attestationObject);
  const decodedAttestation = decodeCborValue(attestationBuf).value;
  if (!(decodedAttestation instanceof Map)) {
    throw new Error('Invalid attestationObject CBOR');
  }
  const authData = decodedAttestation.get('authData');
  if (!Buffer.isBuffer(authData)) {
    throw new Error('Missing authData in attestationObject');
  }

  const parsedAuth = parseAuthenticatorData(authData, true);
  const expectedRpIdHash = crypto.createHash('sha256').update(params.rpId, 'utf8').digest();
  if (!crypto.timingSafeEqual(parsedAuth.rpIdHash, expectedRpIdHash)) {
    throw new Error('WebAuthn RP ID mismatch');
  }
  if (!parsedAuth.userPresent || !parsedAuth.userVerified) {
    throw new Error('Biometric user verification is required');
  }
  if (!parsedAuth.credentialId || !parsedAuth.publicKeySpki || typeof parsedAuth.algorithm !== 'number') {
    throw new Error('Incomplete credential data');
  }

  const rawIdBuf = base64UrlToBuffer(params.rawId);
  if (
    rawIdBuf.length !== parsedAuth.credentialId.length ||
    !crypto.timingSafeEqual(rawIdBuf, parsedAuth.credentialId)
  ) {
    throw new Error('Credential ID mismatch');
  }

  const normalizedCredId = bufferToBase64Url(parsedAuth.credentialId);
  if (!timingSafeStringEqual(params.id, normalizedCredId) && !timingSafeStringEqual(params.rawId, normalizedCredId)) {
    throw new Error('Credential identifier mismatch');
  }

  return {
    credentialId: normalizedCredId,
    publicKeySpki: parsedAuth.publicKeySpki,
    algorithm: parsedAuth.algorithm,
    signCount: parsedAuth.signCount,
  };
}

export function verifyAuthenticationResponse(params: {
  clientDataJSON: string;
  authenticatorData: string;
  signature: string;
  expectedChallenge: string;
  rpId: string;
  allowedOrigins: string[];
  publicKeySpki: string;
  algorithm: number;
  storedSignCount: number;
}): { newSignCount: number } {
  const clientDataBuf = parseAndValidateClientData({
    clientDataJSON: params.clientDataJSON,
    expectedType: 'webauthn.get',
    expectedChallenge: params.expectedChallenge,
    allowedOrigins: params.allowedOrigins,
  });

  const authDataBuf = base64UrlToBuffer(params.authenticatorData);
  const parsedAuth = parseAuthenticatorData(authDataBuf, false);

  const expectedRpIdHash = crypto.createHash('sha256').update(params.rpId, 'utf8').digest();
  if (!crypto.timingSafeEqual(parsedAuth.rpIdHash, expectedRpIdHash)) {
    throw new Error('WebAuthn RP ID mismatch');
  }
  if (!parsedAuth.userPresent || !parsedAuth.userVerified) {
    throw new Error('Biometric user verification is required');
  }

  if ((params.storedSignCount > 0 || parsedAuth.signCount > 0) && parsedAuth.signCount <= params.storedSignCount) {
    throw new Error('WebAuthn authenticator sign count did not increment');
  }

  const clientDataHash = crypto.createHash('sha256').update(clientDataBuf).digest();
  const signedData = Buffer.concat([authDataBuf, clientDataHash]);
  const signatureBuf = base64UrlToBuffer(params.signature);
  const keyObj = crypto.createPublicKey({
    key: base64UrlToBuffer(params.publicKeySpki),
    format: 'der',
    type: 'spki',
  });

  let isValid = false;
  if (params.algorithm === -7) {
    isValid = crypto.verify('sha256', signedData, { key: keyObj, dsaEncoding: 'der' }, signatureBuf);
  } else if (params.algorithm === -257) {
    isValid = crypto.verify('sha256', signedData, keyObj, signatureBuf);
  } else if (params.algorithm === -8) {
    isValid = crypto.verify(null, signedData, keyObj, signatureBuf);
  } else {
    throw new Error('Unsupported stored WebAuthn algorithm');
  }

  if (!isValid) {
    throw new Error('Invalid biometric assertion signature');
  }

  return { newSignCount: parsedAuth.signCount };
}
