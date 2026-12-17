import { useCallback, useEffect, useState } from 'react';
import type { ModalConfig, PlayerProgress, Screen, StartBoosters } from './types/game';
import { TRANSLATIONS } from './i18n/translations';
import { soundEngine } from './utils/audio';
import {
  hideBottomBanner,
  initAdMob,
  isAdMobNativeAvailable,
  showBottomBanner,
  showRewardedAd,
} from './utils/admob';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { HomeScreen } from './components/HomeScreen';
import { LevelMapScreen } from './components/LevelMapScreen';
import { SpinWheelScreen } from './components/SpinWheelScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { RecordScreen } from './components/RecordScreen';
import { GameBoard } from './components/GameBoard';
import { GameModal } from './components/GameModal';
import { CandyGuideModal } from './components/CandyGuideModal';
import { ShareModal } from './components/ShareModal';
import { LevelPrepModal } from './components/LevelPrepModal';

const STORAGE_KEY = 'sweet_crush_world_v2';
const EMPTY_BOOSTERS: StartBoosters = {
  startBomb: false,
  startStripes: false,
  extraMoves: false,
};

function getShareBaseUrl(): string {
  const envUrl = import.meta.env.VITE_PUBLIC_APP_URL as string | undefined;
  if (envUrl && /^https?:\/\//.test(envUrl) && !envUrl.includes('ais-dev-')) {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const origin = window.location.origin;
    const sharedOrigin = origin.startsWith('https://ais-dev-')
      ? origin.replace('https://ais-dev-', 'https://ais-pre-')
      : origin;
    return `${sharedOrigin}${window.location.pathname}`.replace(/\/+$/, '');
  }
  return '';
}

function loadInitialProfile(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
      return {
        name: parsed.name || '',
        avatar: parsed.avatar || '🦄',
        xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
        coins: typeof parsed.coins === 'number' ? parsed.coins : 100,
        bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
        highestLevel: typeof parsed.highestLevel === 'number' ? parsed.highestLevel : 1,
        levelStars: parsed.levelStars || {},
        shareCount: typeof parsed.shareCount === 'number' ? parsed.shareCount : 0,
        lastSpinDate: parsed.lastSpinDate || '',
        lastDailyGiftDate: parsed.lastDailyGiftDate || '',
        lastChestDate: parsed.lastChestDate || '',
        language: parsed.language === 'hi' ? 'hi' : 'en',
        musicOn: parsed.musicOn ?? false,
        soundOn: parsed.soundOn ?? true,
        testUnlockAll: parsed.testUnlockAll ?? false,
      };
    }
  } catch {
    // Ignore storage errors
  }

  // Migrate legacy keys if present
  const legacyName = localStorage.getItem('scw_name') || '';
  const hasRef =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).has('ref');
  const defaultCoins = hasRef ? 150 : 100;

  return {
    name: legacyName,
    avatar: localStorage.getItem('scw_avatar') || '🦄',
    xp: Number(localStorage.getItem('scw_xp') || 0),
    coins: Number(localStorage.getItem('scw_coins') || defaultCoins),
    bestScore: Number(localStorage.getItem('scw_best') || 0),
    highestLevel: Number(localStorage.getItem('scw_level') || 1),
    levelStars: {},
    shareCount: Number(localStorage.getItem('scw_shares') || 0),
    lastSpinDate: localStorage.getItem('scw_lastspin') || '',
    lastDailyGiftDate: localStorage.getItem('scw_daily') || '',
    lastChestDate: localStorage.getItem('scw_chest') || '',
    language: localStorage.getItem('scw_language') === 'hi' ? 'hi' : 'en',
    musicOn: localStorage.getItem('scw_music') === '1',
    soundOn: localStorage.getItem('scw_sound') !== '0',
    testUnlockAll: false,
  };
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProgress>(loadInitialProfile);
  const [screen, setScreen] = useState<Screen>(() => (profile.name ? 'loading' : 'welcome'));
  const [activeLevel, setActiveLevel] = useState<number>(() => profile.highestLevel || 1);
  const [activeBoosters, setActiveBoosters] = useState<StartBoosters>(EMPTY_BOOSTERS);
  const [prepLevel, setPrepLevel] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalConfig | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const t = TRANSLATIONS[profile.language];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors
    }
  }, [profile]);

  useEffect(() => {
    document.documentElement.lang = profile.language;
  }, [profile.language]);

  useEffect(() => {
    soundEngine.setSoundEnabled(profile.soundOn);
    soundEngine.setMusicEnabled(profile.musicOn);
  }, [profile.soundOn, profile.musicOn]);

  useEffect(() => {
    const unlockOnce = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    return () => window.removeEventListener('pointerdown', unlockOnce);
  }, []);

  const showBannerForScreen =
    screen === 'home' ||
    screen === 'levels' ||
    screen === 'spin' ||
    screen === 'profile' ||
    screen === 'record';

  useEffect(() => {
    void initAdMob();
  }, []);

  useEffect(() => {
    if (!isAdMobNativeAvailable()) return;
    if (showBannerForScreen) {
      void showBottomBanner();
    } else {
      void hideBottomBanner();
    }
  }, [showBannerForScreen]);

  const handleToggleLanguage = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'hi' : 'en',
    }));
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundEngine.unlock();
    setProfile((prev) => ({ ...prev, musicOn: !prev.musicOn }));
  }, []);

  const handleToggleSound = useCallback(() => {
    soundEngine.unlock();
    setProfile((prev) => {
      const next = !prev.soundOn;
      soundEngine.setSoundEnabled(next);
      if (next) soundEngine.playSelect();
      return { ...prev, soundOn: next };
    });
  }, []);

  const handleStartFromWelcome = useCallback((playerName: string) => {
    soundEngine.unlock();
    soundEngine.playSelect();
    setProfile((prev) => ({ ...prev, name: playerName }));
    setScreen('loading');
  }, []);

  const handleOpenPrep = useCallback((lvl: number) => {
    soundEngine.unlock();
    soundEngine.playSelect();
    setPrepLevel(lvl);
  }, []);

  const handleLaunchLevel = useCallback(
    (lvl: number, boosters: StartBoosters, cost: number) => {
      if (cost > 0 && profile.coins < cost) {
        soundEngine.playInvalid();
        return;
      }
      if (cost > 0) {
        setProfile((prev) => ({ ...prev, coins: Math.max(0, prev.coins - cost) }));
      }
      soundEngine.unlock();
      soundEngine.playLevelStart();
      setPrepLevel(null);
      setActiveBoosters(boosters);
      setActiveLevel(lvl);
      setScreen('game');
    },
    [profile.coins]
  );

  const handleToggleTestMode = useCallback(() => {
    soundEngine.playSelect();
    setProfile((prev) => ({ ...prev, testUnlockAll: !prev.testUnlockAll }));
  }, []);

  const handleRequestReset = useCallback(() => {
    setModal({
      emoji: '🔄',
      title: t.resetConfirmTitle,
      message: t.resetConfirmMsg,
      primaryLabel: t.resetConfirmYes,
      onPrimary: () => {
        try {
          [
            STORAGE_KEY,
            'scw_name',
            'scw_avatar',
            'scw_xp',
            'scw_coins',
            'scw_best',
            'scw_level',
            'scw_shares',
            'scw_lastspin',
            'scw_daily',
            'scw_chest',
            'scw_music',
            'scw_sound',
          ].forEach((k) => localStorage.removeItem(k));
        } catch {
          // Ignore
        }
        setProfile((prev) => ({
          name: prev.name,
          avatar: prev.avatar,
          xp: 0,
          coins: 100,
          bestScore: 0,
          highestLevel: 1,
          levelStars: {},
          shareCount: 0,
          lastSpinDate: '',
          lastDailyGiftDate: '',
          lastChestDate: '',
          language: prev.language,
          musicOn: prev.musicOn,
          soundOn: prev.soundOn,
          testUnlockAll: false,
        }));
        setActiveBoosters(EMPTY_BOOSTERS);
        setActiveLevel(1);
        setModal(null);
        soundEngine.playSelect();
      },
      secondaryLabel: t.cancelBtn,
      onSecondary: () => setModal(null),
    });
  }, [t]);

  const handleSpendCoins = useCallback(
    (amount: number) => {
      if (profile.coins < amount) return false;
      setProfile((prev) => {
        if (prev.coins < amount) return prev;
        return { ...prev, coins: prev.coins - amount };
      });
      return true;
    },
    [profile.coins]
  );

  const handleUpdateBestScore = useCallback((score: number) => {
    setProfile((prev) => (score > prev.bestScore ? { ...prev, bestScore: score } : prev));
  }, []);

  const handleLevelComplete = useCallback(
    ({
      level,
      score,
      stars,
      coinReward,
      xpReward,
    }: {
      level: number;
      score: number;
      stars: number;
      coinReward: number;
      xpReward: number;
    }) => {
      setProfile((prev) => {
        const prevStars = prev.levelStars[level] || 0;
        return {
          ...prev,
          coins: prev.coins + coinReward,
          xp: prev.xp + xpReward,
          bestScore: Math.max(prev.bestScore, score),
          highestLevel:
            prev.testUnlockAll && level > prev.highestLevel
              ? prev.highestLevel
              : Math.min(100, Math.max(prev.highestLevel, level + 1)),
          levelStars: {
            ...prev.levelStars,
            [level]: Math.max(prevStars, stars),
          },
        };
      });
    },
    []
  );

  const handleClaimDailyGift = useCallback(() => {
    const today = new Date().toLocaleDateString('en-CA');
    if (profile.lastDailyGiftDate === today) {
      setModal({
        emoji: '🎀',
        title: t.alreadyClaimed,
        message: t.dailyGiftClaimedMsg,
        primaryLabel: t.ok,
        onPrimary: () => setModal(null),
      });
      return;
    }

    soundEngine.playWin();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + 75,
      xp: prev.xp + 25,
      lastDailyGiftDate: today,
    }));
    setModal({
      emoji: '🎀',
      title: t.dailyGiftTitle,
      message: t.dailyGiftMsg,
      primaryLabel: t.awesome,
      onPrimary: () => setModal(null),
    });
  }, [profile.lastDailyGiftDate, t]);

  const handleClaimChest = useCallback(() => {
    const today = new Date().toLocaleDateString('en-CA');
    if (profile.lastChestDate === today) {
      setModal({
        emoji: '🧰',
        title: t.alreadyClaimed,
        message: t.chestEmptyMsg,
        primaryLabel: t.ok,
        onPrimary: () => setModal(null),
      });
      return;
    }

    const prize = 100 + Math.floor(Math.random() * 151);
    soundEngine.playWin();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + prize,
      xp: prev.xp + 40,
      lastChestDate: today,
    }));
    setModal({
      emoji: '💎',
      title: t.chestTitle,
      message: t.chestMsg(prize),
      primaryLabel: t.awesome,
      onPrimary: () => setModal(null),
    });
  }, [profile.lastChestDate, t]);

  const handleWinSpin = useCallback(
    (reward: number) => {
      const today = new Date().toLocaleDateString('en-CA');
      setProfile((prev) => ({
        ...prev,
        coins: prev.coins + reward,
        lastSpinDate: today,
      }));
      setModal({
        emoji: '🎡',
        title: t.spinWonTitle,
        message: t.spinWonMsg(reward),
        primaryLabel: t.awesome,
        onPrimary: () => setModal(null),
      });
    },
    [t]
  );

  const baseAppUrl = getShareBaseUrl();
  const referralUrl = baseAppUrl
    ? `${baseAppUrl}/?ref=${encodeURIComponent((profile.name || 'player').trim())}`
    : '';
  const referralText =
    profile.language === 'hi'
      ? `🍬 Sweet Crush World में मेरा रिकॉर्ड!\n🏆 बेस्ट स्कोर: ${profile.bestScore}\n⭐ सर्वोच्च लेवल: ${profile.highestLevel}\n🪙 सिक्के: ${profile.coins}\n\n🎮 मेरे लिंक से खेलें (150 बोनस सिक्के पाएं):\n${referralUrl}`
      : `🍬 My Sweet Crush World Record!\n🏆 Best Score: ${profile.bestScore}\n⭐ Highest Level: ${profile.highestLevel}\n🪙 Coins: ${profile.coins}\n\n🎮 Play using my invite link (150 bonus coins):\n${referralUrl}`;

  const awardShareCoins = useCallback(() => {
    soundEngine.playWin();
    setProfile((prev) => ({
      ...prev,
      shareCount: prev.shareCount + 1,
      coins: prev.coins + 25,
    }));
  }, []);

  const handleShareRecord = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sweet Crush World',
          text: referralText,
          url: referralUrl,
        });
        awardShareCoins();
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // If blocked in iframe or unsupported, fall through to ShareModal
      }
    }
    setShareOpen(true);
  }, [awardShareCoins, referralText, referralUrl]);

  const handleWatchAdBonusCoins = useCallback(async () => {
    const rewarded = await showRewardedAd();
    if (!rewarded) {
      setModal({
        emoji: '📺',
        title: t.watchAdCoinsTitle,
        message: t.adUnavailableMsg,
        primaryLabel: t.ok,
        onPrimary: () => setModal(null),
      });
      return;
    }

    soundEngine.playWin();
    setProfile((prev) => ({
      ...prev,
      coins: prev.coins + 50,
    }));
    setModal({
      emoji: '🪙',
      title: t.watchAdCoinsTitle,
      message: t.spinWonMsg(50),
      primaryLabel: t.awesome,
      onPrimary: () => setModal(null),
    });
  }, [t]);

  const nativeBannerPadding =
    isAdMobNativeAvailable() && showBannerForScreen ? 'pb-16' : '';

  return (
    <main className={`min-h-dvh w-full ${nativeBannerPadding}`}>
      {screen === 'welcome' && (
        <WelcomeScreen
          initialName={profile.name}
          language={profile.language}
          onToggleLanguage={handleToggleLanguage}
          onStart={handleStartFromWelcome}
        />
      )}

      {screen === 'loading' && (
        <LoadingScreen language={profile.language} onComplete={() => setScreen('home')} />
      )}

      {screen === 'home' && (
        <HomeScreen
          profile={profile}
          onNavigate={setScreen}
          onPlayLevel={handleOpenPrep}
          onToggleLanguage={handleToggleLanguage}
          onToggleMusic={handleToggleMusic}
          onToggleSound={handleToggleSound}
          onClaimDailyGift={handleClaimDailyGift}
          onClaimChest={handleClaimChest}
          onShareRecord={handleShareRecord}
          onOpenGuide={() => setGuideOpen(true)}
          onWatchAdCoins={isAdMobNativeAvailable() ? handleWatchAdBonusCoins : undefined}
        />
      )}

      {screen === 'levels' && (
        <LevelMapScreen
          highestLevel={profile.highestLevel}
          testUnlockAll={profile.testUnlockAll}
          levelStars={profile.levelStars}
          coins={profile.coins}
          language={profile.language}
          onBack={() => setScreen('home')}
          onSelectLevel={handleOpenPrep}
        />
      )}

      {screen === 'spin' && (
        <SpinWheelScreen
          coins={profile.coins}
          lastSpinDate={profile.lastSpinDate}
          language={profile.language}
          onBack={() => setScreen('home')}
          onWinSpin={handleWinSpin}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          profile={profile}
          onBack={() => setScreen('home')}
          onSaveProfile={(name, avatar) => {
            soundEngine.playSelect();
            setProfile((prev) => ({ ...prev, name, avatar }));
          }}
          onToggleTestMode={handleToggleTestMode}
          onRequestReset={handleRequestReset}
        />
      )}

      {screen === 'record' && (
        <RecordScreen
          profile={profile}
          onBack={() => setScreen('home')}
          onShareRecord={handleShareRecord}
        />
      )}

      {screen === 'game' && (
        <GameBoard
          level={activeLevel}
          startBoosters={activeBoosters}
          profile={profile}
          onExitToMenu={() => setScreen('home')}
          onToggleSound={handleToggleSound}
          onOpenGuide={() => setGuideOpen(true)}
          onSpendCoins={handleSpendCoins}
          onLevelComplete={handleLevelComplete}
          onUpdateBestScore={handleUpdateBestScore}
          onOpenModal={setModal}
          onSelectLevel={(lvl) => {
            setActiveBoosters(EMPTY_BOOSTERS);
            setActiveLevel(lvl);
          }}
        />
      )}

      <LevelPrepModal
        level={prepLevel}
        coins={profile.coins}
        earnedStars={prepLevel ? profile.levelStars[prepLevel] || 0 : 0}
        language={profile.language}
        onClose={() => setPrepLevel(null)}
        onStartLevel={handleLaunchLevel}
      />
      <GameModal modal={modal} />
      <CandyGuideModal
        open={guideOpen}
        language={profile.language}
        onClose={() => setGuideOpen(false)}
      />
      <ShareModal
        open={shareOpen}
        language={profile.language}
        shareUrl={referralUrl}
        shareText={referralText}
        onClose={() => setShareOpen(false)}
        onRewardShare={awardShareCoins}
      />
    </main>
  );
}
