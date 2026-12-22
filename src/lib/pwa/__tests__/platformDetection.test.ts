import assert from 'node:assert/strict';
import test from 'node:test';
import { checkStandaloneDisplay, detectClientPlatform } from '../platformDetection.ts';
import {
  deriveAiStudioSharedUrl,
  isPrivatePreviewOrigin,
  normalizeCustomPublicUrl,
} from '../shareUrl.ts';

test('detectClientPlatform identifies Android Chrome accurately', () => {
  const res = detectClientPlatform(
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    'Linux armv81',
    5
  );
  assert.equal(res.platform, 'android');
  assert.equal(res.isAndroid, true);
  assert.equal(res.isIOS, false);
  assert.equal(res.isSafariOnIOS, false);
  assert.equal(res.recommendedTarget, 'android');
});

test('detectClientPlatform identifies iPhone Safari vs iPhone Chrome', () => {
  const safari = detectClientPlatform(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    'iPhone',
    5
  );
  assert.equal(safari.platform, 'ios');
  assert.equal(safari.isIOS, true);
  assert.equal(safari.isSafariOnIOS, true);
  assert.equal(safari.recommendedTarget, 'ios');

  const chromeIOS = detectClientPlatform(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/125.0.6422.80 Mobile/15E148 Safari/604.1',
    'iPhone',
    5
  );
  assert.equal(chromeIOS.platform, 'ios');
  assert.equal(chromeIOS.isIOS, true);
  assert.equal(chromeIOS.isSafariOnIOS, false);
  assert.equal(chromeIOS.recommendedTarget, 'ios');
});

test('detectClientPlatform identifies modern iPadOS reporting MacIntel with touch points', () => {
  const ipad = detectClientPlatform(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    'MacIntel',
    5
  );
  assert.equal(ipad.platform, 'ios');
  assert.equal(ipad.isIOS, true);
  assert.equal(ipad.isSafariOnIOS, true);
  assert.equal(ipad.recommendedTarget, 'ios');
});

test('detectClientPlatform falls back to desktop with android recommended target', () => {
  const desktop = detectClientPlatform(
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
    'MacIntel',
    0
  );
  assert.equal(desktop.platform, 'desktop');
  assert.equal(desktop.isIOS, false);
  assert.equal(desktop.isAndroid, false);
  assert.equal(desktop.recommendedTarget, 'android');
});

test('checkStandaloneDisplay honors display-mode, navigator.standalone, and Capacitor', () => {
  assert.equal(checkStandaloneDisplay(false, undefined, false), false);
  assert.equal(checkStandaloneDisplay(true, undefined, false), true);
  assert.equal(checkStandaloneDisplay(false, true, false), true);
  assert.equal(checkStandaloneDisplay(false, undefined, true), true);
});

test('shareUrl helpers detect private dev previews and normalize public URLs safely', () => {
  assert.equal(
    isPrivatePreviewOrigin('https://ais-dev-kxa2rwaemdqngymwveq5tb-929050703552.us-east1.run.app'),
    true
  );
  assert.equal(isPrivatePreviewOrigin('http://localhost:3000'), true);
  assert.equal(
    isPrivatePreviewOrigin('https://ais-pre-kxa2rwaemdqngymwveq5tb-929050703552.us-east1.run.app'),
    false
  );
  assert.equal(
    deriveAiStudioSharedUrl('https://ais-dev-kxa2rwaemdqngymwveq5tb-929050703552.us-east1.run.app'),
    'https://ais-pre-kxa2rwaemdqngymwveq5tb-929050703552.us-east1.run.app'
  );
  assert.equal(deriveAiStudioSharedUrl('https://evil.example.com'), null);
  assert.equal(
    normalizeCustomPublicUrl('studio.kairos.app/dashboard?tab=1'),
    'https://studio.kairos.app'
  );
  assert.equal(
    normalizeCustomPublicUrl('https://ais-dev-kxa2rwaemdqngymwveq5tb-929050703552.us-east1.run.app'),
    null
  );
  assert.equal(normalizeCustomPublicUrl('javascript:alert(1)'), null);
});
