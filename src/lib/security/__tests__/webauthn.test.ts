import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import test from 'node:test';
import {
  base64UrlToBuffer,
  bufferToBase64Url,
  consumeWebAuthnChallenge,
  coseKeyToSpki,
  decodeCborValue,
  issueWebAuthnChallenge,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '../webauthn.ts';

function encodeCborUint(majorType: number, value: number): Buffer {
  const prefix = majorType << 5;
  if (value < 24) return Buffer.from([prefix | value]);
  if (value <= 0xff) return Buffer.from([prefix | 24, value]);
  if (value <= 0xffff) {
    const out = Buffer.alloc(3);
    out[0] = prefix | 25;
    out.writeUInt16BE(value, 1);
    return out;
  }
  const out = Buffer.alloc(5);
  out[0] = prefix | 26;
  out.writeUInt32BE(value, 1);
  return out;
}

function encodeCborInt(value: number): Buffer {
  if (value >= 0) return encodeCborUint(0, value);
  return encodeCborUint(1, -1 - value);
}

function encodeCborBytes(buf: Buffer): Buffer {
  return Buffer.concat([encodeCborUint(2, buf.length), buf]);
}

function encodeCborText(text: string): Buffer {
  const utf8 = Buffer.from(text, 'utf8');
  return Buffer.concat([encodeCborUint(3, utf8.length), utf8]);
}

function encodeCborMap(entries: Array<[Buffer, Buffer]>): Buffer {
  return Buffer.concat([
    encodeCborUint(5, entries.length),
    ...entries.flatMap(([k, v]) => [k, v]),
  ]);
}

function generateEs256CredentialFixture(rpId = 'app.kairos.local', origin = 'https://app.kairos.local') {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ec', {
    namedCurve: 'P-256',
  });
  const jwk = publicKey.export({ format: 'jwk' }) as { x: string; y: string };
  const xBuf = base64UrlToBuffer(jwk.x);
  const yBuf = base64UrlToBuffer(jwk.y);

  const coseKey = encodeCborMap([
    [encodeCborInt(1), encodeCborInt(2)], // kty: EC2
    [encodeCborInt(3), encodeCborInt(-7)], // alg: ES256
    [encodeCborInt(-1), encodeCborInt(1)], // crv: P-256
    [encodeCborInt(-2), encodeCborBytes(xBuf)],
    [encodeCborInt(-3), encodeCborBytes(yBuf)],
  ]);

  const credentialIdBuf = crypto.randomBytes(32);
  const rpIdHash = crypto.createHash('sha256').update(rpId, 'utf8').digest();
  const regFlags = Buffer.from([0x01 | 0x04 | 0x40]); // UP | UV | AT
  const regSignCount = Buffer.alloc(4);
  regSignCount.writeUInt32BE(1, 0);
  const aaguid = Buffer.alloc(16, 0);
  const credLen = Buffer.alloc(2);
  credLen.writeUInt16BE(credentialIdBuf.length, 0);

  const regAuthData = Buffer.concat([
    rpIdHash,
    regFlags,
    regSignCount,
    aaguid,
    credLen,
    credentialIdBuf,
    coseKey,
  ]);

  const attestationObject = encodeCborMap([
    [encodeCborText('fmt'), encodeCborText('none')],
    [encodeCborText('attStmt'), encodeCborMap([])],
    [encodeCborText('authData'), encodeCborBytes(regAuthData)],
  ]);

  return {
    rpId,
    origin,
    privateKey,
    coseKey,
    credentialIdBuf,
    credentialId: bufferToBase64Url(credentialIdBuf),
    attestationObject: bufferToBase64Url(attestationObject),
  };
}

function buildAssertion(params: {
  rpId: string;
  origin: string;
  challenge: string;
  privateKey: crypto.KeyObject;
  signCount: number;
  flags?: number;
  typeOverride?: string;
}) {
  const clientDataJSON = Buffer.from(
    JSON.stringify({
      type: params.typeOverride ?? 'webauthn.get',
      challenge: params.challenge,
      origin: params.origin,
      crossOrigin: false,
    }),
    'utf8'
  );
  const rpIdHash = crypto.createHash('sha256').update(params.rpId, 'utf8').digest();
  const flags = Buffer.from([params.flags ?? (0x01 | 0x04)]);
  const signCountBuf = Buffer.alloc(4);
  signCountBuf.writeUInt32BE(params.signCount, 0);
  const authData = Buffer.concat([rpIdHash, flags, signCountBuf]);

  const clientDataHash = crypto.createHash('sha256').update(clientDataJSON).digest();
  const signedData = Buffer.concat([authData, clientDataHash]);
  const signature = crypto.sign('sha256', signedData, {
    key: params.privateKey,
    dsaEncoding: 'der',
  });

  return {
    clientDataJSON: bufferToBase64Url(clientDataJSON),
    authenticatorData: bufferToBase64Url(authData),
    signature: bufferToBase64Url(signature),
  };
}

test('CBOR decoder and COSE P-256 converter extract deterministic SPKI public key', () => {
  const fixture = generateEs256CredentialFixture();
  const decoded = decodeCborValue(fixture.coseKey);
  assert.ok(decoded.value instanceof Map);
  const { publicKeySpki, algorithm } = coseKeyToSpki(decoded.value);
  assert.equal(algorithm, -7);
  assert.ok(publicKeySpki.length > 40);
});

test('WebAuthn challenges are single-use and consumed cleanly', () => {
  const issued = issueWebAuthnChallenge({
    userId: 42,
    flow: 'register',
    rpId: 'app.kairos.local',
    allowedOrigins: ['https://app.kairos.local'],
  });
  const first = consumeWebAuthnChallenge(42, 'register');
  const second = consumeWebAuthnChallenge(42, 'register');

  assert.ok(first);
  assert.equal(first.challenge, issued.challenge);
  assert.equal(second, null);
});

test('verifyRegistrationResponse and verifyAuthenticationResponse verify ES256 passkey flow end-to-end', () => {
  const fixture = generateEs256CredentialFixture();
  const regChallenge = issueWebAuthnChallenge({
    userId: 7,
    flow: 'register',
    rpId: fixture.rpId,
    allowedOrigins: [fixture.origin],
  });

  const regClientData = bufferToBase64Url(
    Buffer.from(
      JSON.stringify({
        type: 'webauthn.create',
        challenge: regChallenge.challenge,
        origin: fixture.origin,
      }),
      'utf8'
    )
  );

  const registered = verifyRegistrationResponse({
    id: fixture.credentialId,
    rawId: fixture.credentialId,
    clientDataJSON: regClientData,
    attestationObject: fixture.attestationObject,
    expectedChallenge: regChallenge.challenge,
    rpId: fixture.rpId,
    allowedOrigins: [fixture.origin],
  });

  assert.equal(registered.credentialId, fixture.credentialId);
  assert.equal(registered.algorithm, -7);
  assert.equal(registered.signCount, 1);

  const authChallenge = issueWebAuthnChallenge({
    userId: 7,
    flow: 'auth',
    rpId: fixture.rpId,
    allowedOrigins: [fixture.origin],
  });

  const assertion = buildAssertion({
    rpId: fixture.rpId,
    origin: fixture.origin,
    challenge: authChallenge.challenge,
    privateKey: fixture.privateKey,
    signCount: 2,
  });

  const verifiedAuth = verifyAuthenticationResponse({
    ...assertion,
    expectedChallenge: authChallenge.challenge,
    rpId: fixture.rpId,
    allowedOrigins: [fixture.origin],
    publicKeySpki: registered.publicKeySpki,
    algorithm: registered.algorithm,
    storedSignCount: registered.signCount,
  });

  assert.equal(verifiedAuth.newSignCount, 2);
});

test('verifyAuthenticationResponse rejects wrong origin, missing UV flag, tampered signature, and stale signCount', () => {
  const fixture = generateEs256CredentialFixture();
  const regChallenge = 'reg_challenge_1234567890';
  const regClientData = bufferToBase64Url(
    Buffer.from(
      JSON.stringify({
        type: 'webauthn.create',
        challenge: regChallenge,
        origin: fixture.origin,
      }),
      'utf8'
    )
  );
  const registered = verifyRegistrationResponse({
    id: fixture.credentialId,
    rawId: fixture.credentialId,
    clientDataJSON: regClientData,
    attestationObject: fixture.attestationObject,
    expectedChallenge: regChallenge,
    rpId: fixture.rpId,
    allowedOrigins: [fixture.origin],
  });

  const validChallenge = 'auth_challenge_1234567890';

  const wrongOrigin = buildAssertion({
    rpId: fixture.rpId,
    origin: 'https://evil.example.com',
    challenge: validChallenge,
    privateKey: fixture.privateKey,
    signCount: 5,
  });
  assert.throws(
    () =>
      verifyAuthenticationResponse({
        ...wrongOrigin,
        expectedChallenge: validChallenge,
        rpId: fixture.rpId,
        allowedOrigins: [fixture.origin],
        publicKeySpki: registered.publicKeySpki,
        algorithm: registered.algorithm,
        storedSignCount: 1,
      }),
    /origin mismatch/i
  );

  const missingUv = buildAssertion({
    rpId: fixture.rpId,
    origin: fixture.origin,
    challenge: validChallenge,
    privateKey: fixture.privateKey,
    signCount: 5,
    flags: 0x01, // UP only, missing UV
  });
  assert.throws(
    () =>
      verifyAuthenticationResponse({
        ...missingUv,
        expectedChallenge: validChallenge,
        rpId: fixture.rpId,
        allowedOrigins: [fixture.origin],
        publicKeySpki: registered.publicKeySpki,
        algorithm: registered.algorithm,
        storedSignCount: 1,
      }),
    /user verification/i
  );

  const staleCount = buildAssertion({
    rpId: fixture.rpId,
    origin: fixture.origin,
    challenge: validChallenge,
    privateKey: fixture.privateKey,
    signCount: 1,
  });
  assert.throws(
    () =>
      verifyAuthenticationResponse({
        ...staleCount,
        expectedChallenge: validChallenge,
        rpId: fixture.rpId,
        allowedOrigins: [fixture.origin],
        publicKeySpki: registered.publicKeySpki,
        algorithm: registered.algorithm,
        storedSignCount: 1,
      }),
    /sign count/i
  );

  const tampered = buildAssertion({
    rpId: fixture.rpId,
    origin: fixture.origin,
    challenge: validChallenge,
    privateKey: fixture.privateKey,
    signCount: 5,
  });
  const sigBytes = base64UrlToBuffer(tampered.signature);
  sigBytes[sigBytes.length - 1] = sigBytes[sigBytes.length - 1]! ^ 0xff;
  assert.throws(
    () =>
      verifyAuthenticationResponse({
        ...tampered,
        signature: bufferToBase64Url(sigBytes),
        expectedChallenge: validChallenge,
        rpId: fixture.rpId,
        allowedOrigins: [fixture.origin],
        publicKeySpki: registered.publicKeySpki,
        algorithm: registered.algorithm,
        storedSignCount: 1,
      }),
    /invalid biometric assertion signature/i
  );
});
