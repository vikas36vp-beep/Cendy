import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  BannerAdPosition,
  BannerAdSize,
  MaxAdContentRating,
} from '@capacitor-community/admob';

// Configured with your AdMob Android Ad Unit IDs (overridable via VITE_ADMOB_* env vars).
const DEFAULT_IDS = {
  banner: 'ca-app-pub-4424282761396749/5211737024',
  interstitial: '',
  rewarded: 'ca-app-pub-4424282761396749/2046371840',
};

const BANNER_AD_ID =
  (import.meta.env.VITE_ADMOB_BANNER_ID as string | undefined) || DEFAULT_IDS.banner;
const INTERSTITIAL_AD_ID =
  (import.meta.env.VITE_ADMOB_INTERSTITIAL_ID as string | undefined) || DEFAULT_IDS.interstitial;
const REWARDED_AD_ID =
  (import.meta.env.VITE_ADMOB_REWARDED_ID as string | undefined) || DEFAULT_IDS.rewarded;

const IS_TESTING = (import.meta.env.VITE_ADMOB_TESTING as string | undefined) === 'true';

let initialized = false;
let initializingPromise: Promise<void> | null = null;
let bannerVisible = false;
let interstitialReady = false;
let rewardedReady = false;
let levelsCompletedSinceInterstitial = 0;

export function isAdMobNativeAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

export async function initAdMob(): Promise<void> {
  if (!isAdMobNativeAvailable()) return;
  if (initialized) return;
  if (initializingPromise) return initializingPromise;

  initializingPromise = (async () => {
    try {
      await AdMob.initialize({
        initializeForTesting: IS_TESTING,
        maxAdContentRating: MaxAdContentRating.General,
      });
      initialized = true;
      if (INTERSTITIAL_AD_ID) {
        void preloadInterstitial();
      }
      if (REWARDED_AD_ID) {
        void preloadRewarded();
      }
    } catch {
      // Ignore AdMob init failures so gameplay never breaks
    } finally {
      initializingPromise = null;
    }
  })();

  return initializingPromise;
}

export async function showBottomBanner(): Promise<void> {
  if (!isAdMobNativeAvailable() || !BANNER_AD_ID || bannerVisible) return;
  await initAdMob();
  try {
    await AdMob.showBanner({
      adId: BANNER_AD_ID,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: IS_TESTING,
    });
    bannerVisible = true;
  } catch {
    // Ignore banner errors
  }
}

export async function hideBottomBanner(): Promise<void> {
  if (!isAdMobNativeAvailable() || !bannerVisible) return;
  try {
    await AdMob.hideBanner();
    bannerVisible = false;
  } catch {
    // Ignore
  }
}

export async function preloadInterstitial(): Promise<void> {
  if (!isAdMobNativeAvailable() || !INTERSTITIAL_AD_ID || interstitialReady) return;
  await initAdMob();
  try {
    await AdMob.prepareInterstitial({
      adId: INTERSTITIAL_AD_ID,
      isTesting: IS_TESTING,
    });
    interstitialReady = true;
  } catch {
    interstitialReady = false;
  }
}

export async function maybeShowInterstitialAfterLevel(): Promise<void> {
  if (!isAdMobNativeAvailable() || !INTERSTITIAL_AD_ID) return;
  levelsCompletedSinceInterstitial += 1;
  // Show an interstitial every 2 completed levels to keep gameplay enjoyable
  if (levelsCompletedSinceInterstitial < 2) {
    void preloadInterstitial();
    return;
  }

  try {
    if (!interstitialReady) {
      await preloadInterstitial();
    }
    if (interstitialReady) {
      levelsCompletedSinceInterstitial = 0;
      interstitialReady = false;
      await AdMob.showInterstitial();
      void preloadInterstitial();
    }
  } catch {
    interstitialReady = false;
    void preloadInterstitial();
  }
}

export async function preloadRewarded(): Promise<void> {
  if (!isAdMobNativeAvailable() || !REWARDED_AD_ID || rewardedReady) return;
  await initAdMob();
  try {
    await AdMob.prepareRewardVideoAd({
      adId: REWARDED_AD_ID,
      isTesting: IS_TESTING,
    });
    rewardedReady = true;
  } catch {
    rewardedReady = false;
  }
}

export async function showRewardedAd(): Promise<boolean> {
  if (!isAdMobNativeAvailable()) return false;
  await initAdMob();
  try {
    if (!rewardedReady) {
      await preloadRewarded();
    }
    if (!rewardedReady) return false;
    rewardedReady = false;
    const reward = await AdMob.showRewardVideoAd();
    void preloadRewarded();
    return Boolean(reward && reward.amount > 0);
  } catch {
    rewardedReady = false;
    void preloadRewarded();
    return false;
  }
}
