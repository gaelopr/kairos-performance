import { Capacitor } from '@capacitor/core';
import { getAdConfigStatus } from './adConfig.ts';

interface AdMobPluginLike {
  initialize?: (options?: Record<string, unknown>) => Promise<void>;
  prepareInterstitial?: (options: { adId: string; isTesting?: boolean }) => Promise<unknown>;
  showInterstitial?: () => Promise<unknown>;
  prepareRewardVideoAd?: (options: { adId: string; isTesting?: boolean }) => Promise<unknown>;
  showRewardVideoAd?: () => Promise<unknown>;
}

let admobInitialized = false;

function getNativeAdMobPlugin(): AdMobPluginLike | null {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return null;
  const capPlugins = (window as unknown as { Capacitor?: { Plugins?: Record<string, unknown> } })
    .Capacitor?.Plugins;
  const plugin = capPlugins?.AdMob as AdMobPluginLike | undefined;
  return plugin && typeof plugin === 'object' ? plugin : null;
}

async function ensureNativeAdMobReady(): Promise<AdMobPluginLike | null> {
  const plugin = getNativeAdMobPlugin();
  if (!plugin) return null;
  if (!admobInitialized && typeof plugin.initialize === 'function') {
    try {
      await plugin.initialize({ initializeForTesting: false });
      admobInitialized = true;
    } catch {
      return null;
    }
  }
  return plugin;
}

export async function tryShowNativeInterstitialAd(): Promise<boolean> {
  const cfg = getAdConfigStatus();
  const platform = Capacitor.getPlatform();
  const adId =
    platform === 'ios' ? cfg.admobIosInterstitialId : cfg.admobAndroidInterstitialId;
  if (!adId) return false;

  const plugin = await ensureNativeAdMobReady();
  if (!plugin || typeof plugin.prepareInterstitial !== 'function' || typeof plugin.showInterstitial !== 'function') {
    return false;
  }

  try {
    await plugin.prepareInterstitial({ adId, isTesting: false });
    await plugin.showInterstitial();
    return true;
  } catch {
    return false;
  }
}

export async function tryShowNativeRewardedAd(): Promise<boolean> {
  const cfg = getAdConfigStatus();
  if (!cfg.admobRewardedId) return false;

  const plugin = await ensureNativeAdMobReady();
  if (!plugin || typeof plugin.prepareRewardVideoAd !== 'function' || typeof plugin.showRewardVideoAd !== 'function') {
    return false;
  }

  try {
    await plugin.prepareRewardVideoAd({ adId: cfg.admobRewardedId, isTesting: false });
    await plugin.showRewardVideoAd();
    return true;
  } catch {
    return false;
  }
}
