import { ApiError, apiRequest } from '../api.ts';
import type { WorkspacePatch } from '../../types/domain.ts';

export type WebAuthnErrorCode =
  | 'UNSUPPORTED'
  | 'CANCELLED'
  | 'ALREADY_REGISTERED'
  | 'SECURITY_ERROR'
  | 'NO_CREDENTIALS'
  | 'UNKNOWN';

export class WebAuthnClientError extends Error {
  code: WebAuthnErrorCode;

  constructor(code: WebAuthnErrorCode, message?: string) {
    super(message || code);
    this.name = 'WebAuthnClientError';
    this.code = code;
  }
}

const unlockedUidsInSession = new Set<string>();

export function markBiometricSessionUnlocked(uid: string): void {
  if (uid) unlockedUidsInSession.add(uid);
}

export function clearBiometricSessionUnlocked(uid?: string): void {
  if (uid) {
    unlockedUidsInSession.delete(uid);
  } else {
    unlockedUidsInSession.clear();
  }
}

export function isBiometricSessionUnlocked(uid: string): boolean {
  return Boolean(uid && unlockedUidsInSession.has(uid));
}

export function isWebAuthnSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.isSecureContext &&
      typeof window.PublicKeyCredential === 'function' &&
      navigator.credentials &&
      typeof navigator.credentials.create === 'function' &&
      typeof navigator.credentials.get === 'function'
  );
}

export async function detectPlatformBiometricAvailable(): Promise<boolean> {
  if (!isWebAuthnSupported()) return false;
  if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') {
    return false;
  }
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export function detectFriendlyDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Mobile device';
  const ua = navigator.userAgent || '';
  if (/iPhone/i.test(ua)) return 'iPhone · Face ID / Touch ID';
  if (/iPad/i.test(ua)) return 'iPad · Face ID / Touch ID';
  if (/Android/i.test(ua)) return 'Android · Biometrics';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac · Touch ID';
  if (/Windows/i.test(ua)) return 'Windows Hello';
  if (/Linux/i.test(ua)) return 'Linux Device';
  return 'Personal Device';
}

export function base64UrlToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const clean = value.trim().replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (clean.length % 4)) % 4;
  const base64 = clean + '='.repeat(padLen);
  const binary = window.atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function arrayBufferToBase64Url(input: ArrayBuffer | ArrayBufferView): string {
  const bytes =
    input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return window
    .btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function mapDomExceptionToWebAuthnError(err: unknown): WebAuthnClientError {
  if (err instanceof WebAuthnClientError) return err;
  if (err instanceof ApiError) {
    if (err.status === 404) {
      return new WebAuthnClientError('NO_CREDENTIALS', err.message);
    }
    return new WebAuthnClientError('UNKNOWN', err.message);
  }
  const name = (err as { name?: string })?.name || '';
  const message = (err as { message?: string })?.message || 'Biometric verification failed';
  if (name === 'NotAllowedError' || name === 'AbortError') {
    return new WebAuthnClientError('CANCELLED', message);
  }
  if (name === 'InvalidStateError') {
    return new WebAuthnClientError('ALREADY_REGISTERED', message);
  }
  if (name === 'SecurityError') {
    return new WebAuthnClientError('SECURITY_ERROR', message);
  }
  if (name === 'NotSupportedError') {
    return new WebAuthnClientError('UNSUPPORTED', message);
  }
  return new WebAuthnClientError('UNKNOWN', message);
}

interface ServerRegisterOptions {
  challenge: string;
  rp: { name: string; id: string };
  user: { id: string; name: string; displayName: string };
  pubKeyCredParams: PublicKeyCredentialParameters[];
  timeout: number;
  attestation: AttestationConveyancePreference;
  authenticatorSelection: AuthenticatorSelectionCriteria;
  excludeCredentials?: Array<{
    id: string;
    type: 'public-key';
    transports?: AuthenticatorTransport[];
  }>;
}

interface ServerAuthOptions {
  challenge: string;
  rpId: string;
  timeout: number;
  userVerification: UserVerificationRequirement;
  allowCredentials: Array<{
    id: string;
    type: 'public-key';
    transports?: AuthenticatorTransport[];
  }>;
}

export async function registerBiometricCredential(params: {
  deviceLabel?: string;
  enableLock?: boolean;
  uid?: string;
}): Promise<{ verified: boolean } & WorkspacePatch> {
  if (!isWebAuthnSupported()) {
    throw new WebAuthnClientError('UNSUPPORTED', 'WebAuthn is not available in this browser');
  }

  const label = (params.deviceLabel || detectFriendlyDeviceLabel()).trim().slice(0, 80);
  const enableLock = params.enableLock ?? true;

  try {
    const options = await apiRequest<ServerRegisterOptions>('/api/security/webauthn/register-options', {
      method: 'POST',
      body: JSON.stringify({ deviceLabel: label }),
    });

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge: base64UrlToUint8Array(options.challenge),
        rp: options.rp,
        user: {
          id: base64UrlToUint8Array(options.user.id),
          name: options.user.name,
          displayName: options.user.displayName,
        },
        pubKeyCredParams: options.pubKeyCredParams,
        timeout: options.timeout,
        attestation: options.attestation,
        authenticatorSelection: options.authenticatorSelection,
        excludeCredentials: (options.excludeCredentials || []).map((c) => ({
          id: base64UrlToUint8Array(c.id),
          type: 'public-key' as const,
          ...(c.transports && c.transports.length > 0 ? { transports: c.transports } : {}),
        })),
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      throw new WebAuthnClientError('CANCELLED', 'No biometric credential returned');
    }

    const response = credential.response as AuthenticatorAttestationResponse;
    const transports =
      typeof response.getTransports === 'function' ? response.getTransports().slice(0, 8) : [];

    const result = await apiRequest<{ verified: boolean } & WorkspacePatch>(
      '/api/security/webauthn/register-verify',
      {
        method: 'POST',
        body: JSON.stringify({
          id: credential.id,
          rawId: arrayBufferToBase64Url(credential.rawId),
          clientDataJSON: arrayBufferToBase64Url(response.clientDataJSON),
          attestationObject: arrayBufferToBase64Url(response.attestationObject),
          transports,
          deviceLabel: label,
          enableLock,
        }),
      }
    );

    if (result.verified && enableLock && params.uid) {
      markBiometricSessionUnlocked(params.uid);
    }

    return result;
  } catch (err) {
    throw mapDomExceptionToWebAuthnError(err);
  }
}

export async function verifyBiometricUnlock(uid?: string): Promise<{
  verified: boolean;
  credentialId: string;
  lastUsedAt: string;
}> {
  if (!isWebAuthnSupported()) {
    throw new WebAuthnClientError('UNSUPPORTED', 'WebAuthn is not available in this browser');
  }

  try {
    const options = await apiRequest<ServerAuthOptions>('/api/security/webauthn/auth-options', {
      method: 'POST',
      body: JSON.stringify({}),
    });

    const credential = (await navigator.credentials.get({
      publicKey: {
        challenge: base64UrlToUint8Array(options.challenge),
        rpId: options.rpId,
        timeout: options.timeout,
        userVerification: options.userVerification,
        allowCredentials: options.allowCredentials.map((c) => ({
          id: base64UrlToUint8Array(c.id),
          type: 'public-key' as const,
          ...(c.transports && c.transports.length > 0 ? { transports: c.transports } : {}),
        })),
      },
    })) as PublicKeyCredential | null;

    if (!credential) {
      throw new WebAuthnClientError('CANCELLED', 'Biometric prompt was dismissed');
    }

    const response = credential.response as AuthenticatorAssertionResponse;
    const result = await apiRequest<{
      verified: boolean;
      credentialId: string;
      lastUsedAt: string;
    }>('/api/security/webauthn/auth-verify', {
      method: 'POST',
      body: JSON.stringify({
        id: credential.id,
        rawId: arrayBufferToBase64Url(credential.rawId),
        clientDataJSON: arrayBufferToBase64Url(response.clientDataJSON),
        authenticatorData: arrayBufferToBase64Url(response.authenticatorData),
        signature: arrayBufferToBase64Url(response.signature),
      }),
    });

    if (result.verified && uid) {
      markBiometricSessionUnlocked(uid);
    }

    return result;
  } catch (err) {
    throw mapDomExceptionToWebAuthnError(err);
  }
}

export async function removeBiometricCredential(
  id: number
): Promise<{ deleted: boolean } & WorkspacePatch> {
  return apiRequest<{ deleted: boolean } & WorkspacePatch>(
    `/api/security/webauthn/credentials/${id}`,
    {
      method: 'DELETE',
    }
  );
}
