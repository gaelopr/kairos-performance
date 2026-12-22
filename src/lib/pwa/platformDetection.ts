export type MobileTargetPlatform = 'android' | 'ios';
export type DetectedClientPlatform = 'android' | 'ios' | 'desktop';

export interface PlatformEnvironmentInfo {
  platform: DetectedClientPlatform;
  isAndroid: boolean;
  isIOS: boolean;
  isSafariOnIOS: boolean;
  isInAppBrowser: boolean;
  recommendedTarget: MobileTargetPlatform;
}

export function detectClientPlatform(
  userAgent: string,
  navigatorPlatform = '',
  maxTouchPoints = 0
): PlatformEnvironmentInfo {
  const ua = userAgent.toLowerCase();
  const navPlat = navigatorPlatform.toLowerCase();

  const isAndroid = /android/.test(ua);
  const isIPadTouch = navPlat === 'macintel' && maxTouchPoints > 1;
  const isIOS = !isAndroid && (/iphone|ipad|ipod/.test(ua) || isIPadTouch);

  // On iOS, CriOS = Chrome, FxiOS = Firefox, EdgiOS = Edge, OPiOS = Opera, GSA = Google Search App
  const isThirdPartyIOSBrowser = /(crios|fxios|edgios|opios|duckduckgo|gsa|fbav|fban|instagram|line|micromessenger|tiktok|whatsapp)/.test(
    ua
  );
  const isSafariEngine = /safari/.test(ua) && /webkit/.test(ua);
  const isSafariOnIOS = isIOS && isSafariEngine && !isThirdPartyIOSBrowser;

  const isInAppBrowser = /(fbav|fban|instagram|line|micromessenger|tiktok|whatsapp|wv\))/.test(ua);

  const platform: DetectedClientPlatform = isAndroid ? 'android' : isIOS ? 'ios' : 'desktop';
  const recommendedTarget: MobileTargetPlatform = isIOS ? 'ios' : 'android';

  return {
    platform,
    isAndroid,
    isIOS,
    isSafariOnIOS,
    isInAppBrowser,
    recommendedTarget,
  };
}

export function checkStandaloneDisplay(
  matchMediaStandalone: boolean,
  navigatorStandalone: boolean | undefined,
  isNativeCapacitor: boolean
): boolean {
  return Boolean(matchMediaStandalone || navigatorStandalone === true || isNativeCapacitor);
}
