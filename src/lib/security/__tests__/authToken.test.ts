import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyFirebaseVerifyError,
  extractBearerToken,
  isLikelyJwt,
} from '../authToken.ts';
import { executeAuthorizedFetch } from '../clientAuthFetch.ts';

test('extractBearerToken parses case-insensitive Bearer tokens and rejects malformed values', () => {
  assert.equal(extractBearerToken('Bearer abc.def.ghi'), 'abc.def.ghi');
  assert.equal(extractBearerToken('bearer   abc.def.ghi  '), 'abc.def.ghi');
  assert.equal(extractBearerToken(['Bearer token-123']), 'token-123');
  assert.equal(extractBearerToken(undefined), null);
  assert.equal(extractBearerToken('Basic abc123'), null);
  assert.equal(extractBearerToken('Bearer '), null);
  assert.equal(extractBearerToken('Bearer null'), null);
  assert.equal(extractBearerToken('Bearer undefined'), null);
  assert.equal(extractBearerToken('Bearer two tokens'), null);
});

test('isLikelyJwt validates 3-segment base64url JWT shape', () => {
  assert.equal(isLikelyJwt('aaa.bbb.ccc'), true);
  assert.equal(isLikelyJwt('eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjMifQ.sig_nature-1'), true);
  assert.equal(isLikelyJwt('not-a-jwt'), false);
  assert.equal(isLikelyJwt('only.two'), false);
  assert.equal(isLikelyJwt('a..c'), false);
  assert.equal(isLikelyJwt('a.b.c!'), false);
});

test('classifyFirebaseVerifyError distinguishes expired, revoked, and invalid tokens', () => {
  assert.deepEqual(
    classifyFirebaseVerifyError({ code: 'auth/id-token-expired' }),
    { code: 'TOKEN_EXPIRED', authErrorCode: 'auth/id-token-expired' }
  );
  assert.deepEqual(
    classifyFirebaseVerifyError({ code: 'auth/id-token-revoked' }),
    { code: 'TOKEN_REVOKED', authErrorCode: 'auth/id-token-revoked' }
  );
  assert.deepEqual(
    classifyFirebaseVerifyError({ code: 'auth/argument-error' }),
    { code: 'TOKEN_INVALID', authErrorCode: 'auth/argument-error' }
  );
});

test('executeAuthorizedFetch retries once with force-refreshed token after 401', async () => {
  const tokenCalls: boolean[] = [];
  const authHeaders: string[] = [];

  const response = await executeAuthorizedFetch({
    url: '/api/bootstrap',
    options: { method: 'POST', body: JSON.stringify({ ok: true }) },
    getToken: async (forceRefresh) => {
      tokenCalls.push(forceRefresh);
      return forceRefresh ? 'fresh-token' : 'stale-token';
    },
    fetchImpl: (async (_url, init) => {
      const headers = new Headers(init?.headers);
      authHeaders.push(headers.get('Authorization') || '');
      assert.equal(headers.get('Content-Type'), 'application/json');
      if (authHeaders.length === 1) {
        return new Response(JSON.stringify({ error: 'Unauthorized: Invalid or expired token' }), {
          status: 401,
        });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as typeof fetch,
    onMissingAuth: () => new Error('Authentication required'),
  });

  assert.equal(response.status, 200);
  assert.deepEqual(tokenCalls, [false, true]);
  assert.deepEqual(authHeaders, ['Bearer stale-token', 'Bearer fresh-token']);
});

test('executeAuthorizedFetch does not loop when already forced or on non-401 status', async () => {
  let fetchCount = 0;
  const res401 = await executeAuthorizedFetch({
    url: '/api/bootstrap',
    forceRefresh: true,
    getToken: async () => 'fresh-token',
    fetchImpl: (async () => {
      fetchCount += 1;
      return new Response(null, { status: 401 });
    }) as typeof fetch,
    onMissingAuth: () => new Error('Authentication required'),
  });
  assert.equal(res401.status, 401);
  assert.equal(fetchCount, 1);

  await assert.rejects(
    () =>
      executeAuthorizedFetch({
        url: '/api/bootstrap',
        getToken: async () => null,
        fetchImpl: (async () => new Response(null, { status: 200 })) as typeof fetch,
        onMissingAuth: () => new Error('Authentication required'),
      }),
    /Authentication required/
  );
});
