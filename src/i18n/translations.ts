import type { Language } from '../types/game';

export const CHAPTERS = [
  { id: 1, start: 1, end: 20, en: 'Sugar Meadow', hi: 'शुगर मीडो', emoji: '🍓' },
  { id: 2, start: 21, end: 40, en: 'Berry Glade', hi: 'बेरी ग्लेड', emoji: '🫐' },
  { id: 3, start: 41, end: 60, en: 'Caramel Falls', hi: 'कैरामेल फॉल्स', emoji: '🍯' },
  { id: 4, start: 61, end: 80, en: 'Mint Peak', hi: 'मिंट पीक', emoji: '🍏' },
  { id: 5, start: 81, end: 100, en: 'Royal Castle', hi: 'रॉयल कैसल', emoji: '👑' },
];

export const TRANSLATIONS: Record<
  Language,
  {
    appSubtitle: string;
    enterNameLabel: string;
    enterNamePlaceholder: string;
    startPlaying: string;
    welcomeHint: string;
    footerTagline: string;
    gettingReady: string;
    preparingWorld: string;
    welcomeBack: string;
    readyToCrush: string;
    heroDesc: string;
    playLevel: string;
    musicOn: string;
    musicOff: string;
    soundOn: string;
    soundOff: string;
    levelMap: string;
    levelMapSub: string;
    dailySpin: string;
    dailySpinSub: string;
    dailyGift: string;
    dailyGiftSub: string;
    treasureChest: string;
    treasureChestSub: string;
    myRecord: string;
    myRecordSub: string;
    myProfile: string;
    myProfileSub: string;
    shareEarn: string;
    shareEarnSub: string;
    back: string;
    spinTitle: string;
    spinReady: string;
    spinUsed: string;
    spinBtn: string;
    spinWonTitle: string;
    spinWonMsg: (coins: number) => string;
    levelsTitle: string;
    levelsDesc: string;
    bossTag: string;
    profileTitle: string;
    chooseAvatar: string;
    playerName: string;
    saveProfile: string;
    profileSaved: string;
    xpPoints: string;
    unlockedLevel: string;
    totalStars: string;
    levelLabel: string;
    targetLabel: string;
    scoreLabel: string;
    movesLabel: string;
    bestLabel: string;
    swipeHint: string;
    hammerLabel: string;
    hammerPrompt: string;
    shuffleLabel: string;
    hintLabel: string;
    menuLabel: string;
    freeLabel: string;
    noMovesTitle: string;
    noMovesMsg: (score: number, target: number) => string;
    buyMovesBtn: (cost: number) => string;
    retryBtn: string;
    levelWinTitle: string;
    bossWinTitle: string;
    levelWinMsg: (player: string, score: number, reward: number, bonus: number) => string;
    nextLevelBtn: string;
    replayBtn: string;
    alreadyClaimed: string;
    dailyGiftClaimedMsg: string;
    dailyGiftTitle: string;
    dailyGiftMsg: string;
    chestEmptyMsg: string;
    chestTitle: string;
    chestMsg: (coins: number) => string;
    awesome: string;
    ok: string;
    recordTitle: string;
    highestLevel: string;
    bestScore: string;
    coinsCollected: string;
    shareRewards: string;
    shareRecordBtn: string;
    recordCopiedTitle: string;
    recordCopiedMsg: string;
    shufflingBoard: string;
    tryThisMove: string;
    powerCandy: string;
    stripedCandy: string;
    colorBomb: string;
    megaBlast: string;
    sweet: string;
    delicious: string;
    divine: string;
    combo: (n: number) => string;
    notEnoughCoins: string;
    iceLeft: string;
    ordersLabel: string;
    modeScore: string;
    modeIce: string;
    modeOrders: string;
    modeBoss: string;
    guideBtn: string;
    guideTitle: string;
    guideMatch4Title: string;
    guideMatch4Desc: string;
    guideMatch5Title: string;
    guideMatch5Desc: string;
    guideIceTitle: string;
    guideIceDesc: string;
    shareModalTitle: string;
    shareModalDesc: string;
    shareLinkLabel: string;
    copyFullInvite: string;
    copyLinkOnly: string;
    shareWhatsApp: string;
    copiedSuccess: string;
    prepBoostersTitle: string;
    boosterBombTitle: string;
    boosterBombDesc: string;
    boosterStripesTitle: string;
    boosterStripesDesc: string;
    boosterMovesTitle: string;
    boosterMovesDesc: string;
    startLevelBtn: string;
    cancelBtn: string;
    boosterTotal: string;
    testingControlsTitle: string;
    testModeLabel: string;
    testModeDesc: string;
    testModeBanner: string;
    resetProgressBtn: string;
    resetConfirmTitle: string;
    resetConfirmMsg: string;
    resetConfirmYes: string;
    sharePublishHint: string;
    downloadSingleHtml: string;
    watchAdMovesBtn: string;
    watchAdCoinsTitle: string;
    watchAdCoinsSub: string;
    adUnavailableMsg: string;
  }
> = {
  en: {
    appSubtitle: 'World of Sweet Adventure',
    enterNameLabel: 'Enter Your Name',
    enterNamePlaceholder: 'Your player name...',
    startPlaying: "Let's Play",
    welcomeHint: 'Enter your name and step into a world of glowing candies and rewards.',
    footerTagline: 'A Match-3 Puzzle Adventure · Progress saved locally',
    gettingReady: 'Getting Your World Ready',
    preparingWorld: 'Polishing candies, wheels, and 100 levels...',
    welcomeBack: 'Welcome back,',
    readyToCrush: 'Ready to Crush?',
    heroDesc: 'Match 3 or more candies, forge striped & rainbow bombs, and earn 3 stars.',
    playLevel: 'Play Level',
    musicOn: 'Music: On',
    musicOff: 'Music: Off',
    soundOn: 'Sound: On',
    soundOff: 'Sound: Off',
    levelMap: 'Level Map',
    levelMapSub: '100 levels across 5 chapters',
    dailySpin: 'Daily Spin',
    dailySpinSub: 'Win up to 500 coins daily',
    dailyGift: 'Daily Gift',
    dailyGiftSub: 'Claim +75 coins & +25 XP',
    treasureChest: 'Treasure Chest',
    treasureChestSub: 'Open for surprise coins',
    myRecord: 'My Record',
    myRecordSub: 'Best score & milestones',
    myProfile: 'My Profile',
    myProfileSub: 'Customize avatar & name',
    shareEarn: 'Share & Earn',
    shareEarnSub: 'Share record for +25 coins',
    back: 'Back',
    spinTitle: 'Daily Lucky Spin',
    spinReady: 'Your daily spin is ready! Tap below to win free coins.',
    spinUsed: 'Today’s spin is already used. Come back tomorrow!',
    spinBtn: 'Spin & Win',
    spinWonTitle: 'Wheel Reward!',
    spinWonMsg: (c) => `Congratulations! ${c} coins have been added to your stash.`,
    levelsTitle: 'Your Level Journey',
    levelsDesc: 'Complete levels to earn up to 3 stars and unlock new chapters.',
    bossTag: 'Boss',
    profileTitle: 'Player Profile',
    chooseAvatar: 'Choose Your Avatar',
    playerName: 'Player Name',
    saveProfile: 'Save Profile',
    profileSaved: 'Profile saved!',
    xpPoints: 'Experience',
    unlockedLevel: 'Unlocked Level',
    totalStars: 'Stars Earned',
    levelLabel: 'Level',
    targetLabel: 'Target',
    scoreLabel: 'Score',
    movesLabel: 'Moves',
    bestLabel: 'Best',
    swipeHint: 'Swipe or tap two adjacent candies to match 3 or more',
    hammerLabel: 'Hammer',
    hammerPrompt: 'Tap any candy on the board to crush it!',
    shuffleLabel: 'Shuffle',
    hintLabel: 'Hint',
    menuLabel: 'Menu',
    freeLabel: 'Free',
    noMovesTitle: 'Out of Moves!',
    noMovesMsg: (score, target) => `You scored ${score.toLocaleString()} out of ${target.toLocaleString()}. Keep going or try again!`,
    buyMovesBtn: (cost) => `+5 Moves (${cost} Coins)`,
    retryBtn: 'Retry Level',
    levelWinTitle: 'Level Complete!',
    bossWinTitle: 'Boss Level Cleared!',
    levelWinMsg: (player, score, reward, bonus) =>
      `Well played, ${player}! Score: ${score.toLocaleString()}${bonus > 0 ? ` (+${bonus} move bonus)` : ''}. Earned ${reward} coins!`,
    nextLevelBtn: 'Next Level',
    replayBtn: 'Replay',
    alreadyClaimed: 'Already Claimed',
    dailyGiftClaimedMsg: "You've already claimed today's Daily Gift. Come back tomorrow!",
    dailyGiftTitle: 'Daily Gift Claimed!',
    dailyGiftMsg: 'You received 75 Coins and 25 XP!',
    chestEmptyMsg: "Today's Treasure Chest has already been opened. Come back tomorrow!",
    chestTitle: 'Treasure Found!',
    chestMsg: (c) => `You uncovered ${c} Coins and 40 XP!`,
    awesome: 'Awesome!',
    ok: 'OK',
    recordTitle: 'My Game Record',
    highestLevel: 'Highest Level',
    bestScore: 'Best Score',
    coinsCollected: 'Total Coins',
    shareRewards: 'Share Rewards',
    shareRecordBtn: 'Share My Record (+25 Coins)',
    recordCopiedTitle: 'Record Copied!',
    recordCopiedMsg: 'Your Sweet Crush record was copied to clipboard and +25 coins were awarded!',
    shufflingBoard: 'No moves left — shuffling board!',
    tryThisMove: 'Try this glowing move!',
    powerCandy: 'Rainbow Bomb!',
    stripedCandy: 'Striped Candy!',
    colorBomb: 'Color Blast!',
    megaBlast: 'Mega Board Clear!',
    sweet: 'Sweet!',
    delicious: 'Delicious!',
    divine: 'Divine!',
    combo: (n) => `${n}x Combo!`,
    notEnoughCoins: 'Not enough coins!',
    iceLeft: 'Frosted Ice',
    ordersLabel: 'Candy Orders',
    modeScore: 'Score Rush',
    modeIce: 'Ice Breaker',
    modeOrders: 'Candy Order',
    modeBoss: 'Boss Challenge',
    guideBtn: 'Guide',
    guideTitle: 'Candy & Power-Up Guide',
    guideMatch4Title: 'Match 4 → Striped Candy',
    guideMatch4Desc: 'Clears an entire row or column in a laser burst when matched.',
    guideMatch5Title: 'Match 5 or L/T → Rainbow Bomb',
    guideMatch5Desc: 'Swap with any candy to clear all of that color, or tap to blast 3×3.',
    guideIceTitle: 'Frosted Ice Tiles',
    guideIceDesc: 'Match or blast candies over ice tiles to crack and clear them.',
    shareModalTitle: 'Refer & Earn +25 Coins',
    shareModalDesc: 'Share your record and game link with friends. Invited friends start with 150 bonus coins!',
    shareLinkLabel: 'Your App Invite Link',
    copyFullInvite: 'Copy Record & App Link',
    copyLinkOnly: 'Copy Link Only',
    shareWhatsApp: 'Share on WhatsApp',
    copiedSuccess: 'Copied! +25 Coins Added',
    prepBoostersTitle: 'Starting Coin Boosters (Optional)',
    boosterBombTitle: 'Rainbow Bomb Start',
    boosterBombDesc: 'Begin with 1 Rainbow Bomb on the board',
    boosterStripesTitle: 'Striped Duo Start',
    boosterStripesDesc: 'Begin with 2 Striped Candies on the board',
    boosterMovesTitle: '+5 Extra Moves',
    boosterMovesDesc: 'Add 5 extra moves to this level',
    startLevelBtn: 'Start Level',
    cancelBtn: 'Cancel',
    boosterTotal: 'Booster Cost',
    testingControlsTitle: 'Testing & Progress',
    testModeLabel: 'Unlock All 100 Levels (Test Mode)',
    testModeDesc: 'Preview any level on the map without losing your real progress.',
    testModeBanner: 'Test Mode Active — All 100 levels unlocked',
    resetProgressBtn: 'Reset Progress',
    resetConfirmTitle: 'Reset All Progress?',
    resetConfirmMsg: 'This will reset your coins to 100, scores, stars, unlocked levels, and daily cooldowns. Your language choice stays.',
    resetConfirmYes: 'Yes, Reset Everything',
    sharePublishHint: 'Note: Make sure the app is Shared or Published in AI Studio so friends can open this link.',
    downloadSingleHtml: 'Download Single index.html',
    watchAdMovesBtn: 'Watch Ad (+5 Free Moves)',
    watchAdCoinsTitle: 'Free Coins',
    watchAdCoinsSub: 'Watch Ad for +50 coins',
    adUnavailableMsg: 'Ad is loading, please try again in a moment.',
  },
  hi: {
    appSubtitle: 'मिठाइयों और पहेलियों की जादुई दुनिया',
    enterNameLabel: 'अपना नाम लिखें',
    enterNamePlaceholder: 'खिलाड़ी का नाम...',
    startPlaying: 'खेल शुरू करें',
    welcomeHint: 'अपना नाम डालें और चमकती कैंडीज़ की रंगीन दुनिया में कदम रखें।',
    footerTagline: 'मैच-3 पज़ल एडवेंचर · आपकी प्रगति सेव रहती है',
    gettingReady: 'आपकी दुनिया तैयार हो रही है',
    preparingWorld: 'कैंडी, स्पिन व्हील और 100 लेवल सज रहे हैं...',
    welcomeBack: 'वापसी पर स्वागत है,',
    readyToCrush: 'क्रश करने के लिए तैयार?',
    heroDesc: '3 या अधिक कैंडी मिलाएँ, स्ट्राइप्ड व रेनबो बम बनाएँ और 3 सितारे जीतें।',
    playLevel: 'लेवल खेलें',
    musicOn: 'संगीत: चालू',
    musicOff: 'संगीत: बंद',
    soundOn: 'आवाज़: चालू',
    soundOff: 'आवाज़: बंद',
    levelMap: 'लेवल मैप',
    levelMapSub: '5 अध्यायों में 100 लेवल',
    dailySpin: 'डेली स्पिन',
    dailySpinSub: 'रोज़ 500 सिक्कों तक जीतें',
    dailyGift: 'रोज़ का उपहार',
    dailyGiftSub: '+75 सिक्के और +25 XP पाएँ',
    treasureChest: 'खज़ाने का संदूक',
    treasureChestSub: 'सरप्राइज़ सिक्के खोलें',
    myRecord: 'मेरा रिकॉर्ड',
    myRecordSub: 'बेस्ट स्कोर और उपलब्धियाँ',
    myProfile: 'मेरी प्रोफ़ाइल',
    myProfileSub: 'अवतार और नाम बदलें',
    shareEarn: 'शेयर व कमाई',
    shareEarnSub: 'शेयर करने पर +25 सिक्के',
    back: 'वापस',
    spinTitle: 'डेली लकी स्पिन',
    spinReady: 'आज का स्पिन तैयार है! मुफ्त सिक्के जीतने के लिए घुमाएँ।',
    spinUsed: 'आज का स्पिन इस्तेमाल हो चुका है। कल फिर आइए!',
    spinBtn: 'स्पिन करें और जीतें',
    spinWonTitle: 'शानदार जीत!',
    spinWonMsg: (c) => `बधाई हो! आपके खाते में ${c} सिक्के जोड़ दिए गए हैं।`,
    levelsTitle: 'आपका लेवल सफर',
    levelsDesc: 'लेवल जीतकर 3 सितारे कमाएँ और नए अध्याय अनलॉक करें।',
    bossTag: 'बॉस',
    profileTitle: 'खिलाड़ी प्रोफ़ाइल',
    chooseAvatar: 'अपना अवतार चुनें',
    playerName: 'खिलाड़ी का नाम',
    saveProfile: 'प्रोफ़ाइल सेव करें',
    profileSaved: 'प्रोफ़ाइल सेव हो गई!',
    xpPoints: 'अनुभव (XP)',
    unlockedLevel: 'अनलॉक लेवल',
    totalStars: 'कुल सितारे',
    levelLabel: 'लेवल',
    targetLabel: 'लक्ष्य',
    scoreLabel: 'स्कोर',
    movesLabel: 'चालें',
    bestLabel: 'सर्वश्रेष्ठ',
    swipeHint: 'मैच करने के लिए कैंडी स्वाइप करें या पास वाली कैंडी टैप करें',
    hammerLabel: 'हथौड़ा',
    hammerPrompt: 'हटाने के लिए किसी भी कैंडी पर टैप करें!',
    shuffleLabel: 'शफल',
    hintLabel: 'संकेत',
    menuLabel: 'मेन्यू',
    freeLabel: 'मुफ्त',
    noMovesTitle: 'चालें समाप्त!',
    noMovesMsg: (score, target) => `आपका स्कोर ${score.toLocaleString()} है (लक्ष्य: ${target.toLocaleString()})। जारी रखें या फिर प्रयास करें!`,
    buyMovesBtn: (cost) => `+5 चालें (${cost} सिक्के)`,
    retryBtn: 'फिर से खेलें',
    levelWinTitle: 'लेवल पूरा हुआ!',
    bossWinTitle: 'बॉस लेवल जीत लिया!',
    levelWinMsg: (player, score, reward, bonus) =>
      `बहुत बढ़िया ${player}! स्कोर: ${score.toLocaleString()}${bonus > 0 ? ` (+${bonus} बची चालों का बोनस)` : ''}। ${reward} सिक्के मिले!`,
    nextLevelBtn: 'अगला लेवल',
    replayBtn: 'दोबारा खेलें',
    alreadyClaimed: 'पहले ही मिल चुका है',
    dailyGiftClaimedMsg: 'आज का Daily Gift मिल चुका है। कल फिर आइए!',
    dailyGiftTitle: 'दैनिक उपहार मिला!',
    dailyGiftMsg: 'आपको 75 सिक्के और 25 XP मिले!',
    chestEmptyMsg: 'आज का खज़ाने का संदूक खुल चुका है। कल वापस आइए!',
    chestTitle: 'खज़ाना मिल गया!',
    chestMsg: (c) => `आपको ${c} सिक्के और 40 XP मिले!`,
    awesome: 'शानदार!',
    ok: 'ठीक है',
    recordTitle: 'मेरा गेम रिकॉर्ड',
    highestLevel: 'सर्वोच्च लेवल',
    bestScore: 'बेस्ट स्कोर',
    coinsCollected: 'कुल सिक्के',
    shareRewards: 'शेयर पुरस्कार',
    shareRecordBtn: 'मेरा रिकॉर्ड शेयर करें (+25 सिक्के)',
    recordCopiedTitle: 'रिकॉर्ड कॉपी हुआ!',
    recordCopiedMsg: 'आपका रिकॉर्ड कॉपी हो गया और +25 सिक्के मिल गए!',
    shufflingBoard: 'कोई चाल नहीं बची — बोर्ड शफल हो रहा है!',
    tryThisMove: 'यह चमकती चाल आज़माएँ!',
    powerCandy: 'रेनबो बम!',
    stripedCandy: 'स्ट्राइप्ड कैंडी!',
    colorBomb: 'कलर ब्लास्ट!',
    megaBlast: 'मेगा बोर्ड क्लियर!',
    sweet: 'स्वीट!',
    delicious: 'लाजवाब!',
    divine: 'कमाल!',
    combo: (n) => `${n}x कॉम्बो!`,
    notEnoughCoins: 'पर्याप्त सिक्के नहीं हैं!',
    iceLeft: 'जमी बर्फ',
    ordersLabel: 'कैंडी ऑर्डर',
    modeScore: 'स्कोर चैलेंज',
    modeIce: 'बर्फ तोड़ें',
    modeOrders: 'कैंडी कलेक्शन',
    modeBoss: 'बॉस चैलेंज',
    guideBtn: 'गाइड',
    guideTitle: 'कैंडी और पावर-अप गाइड',
    guideMatch4Title: '4 मिलाएँ → स्ट्राइप्ड कैंडी',
    guideMatch4Desc: 'मैच होने पर पूरी पंक्ति या कॉलम को लेज़र बीम से साफ़ करती है।',
    guideMatch5Title: '5 या L/T मिलाएँ → रेनबो बम',
    guideMatch5Desc: 'किसी भी कैंडी से स्वैप कर उस रंग की सारी कैंडी साफ़ करें, या टैप कर 3×3 ब्लास्ट करें।',
    guideIceTitle: 'जमी हुई बर्फ के टाइल',
    guideIceDesc: 'बर्फ के ऊपर कैंडी मैच या ब्लास्ट करके उन्हें तोड़ें और साफ़ करें।',
    shareModalTitle: 'रेफर करें और +25 सिक्के कमाएँ',
    shareModalDesc: 'अपने दोस्तों के साथ अपना रिकॉर्ड और ऐप लिंक शेयर करें। आपके लिंक से जुड़ने पर उन्हें 150 बोनस सिक्के मिलेंगे!',
    shareLinkLabel: 'आपका ऐप रेफर लिंक',
    copyFullInvite: 'रिकॉर्ड और ऐप लिंक कॉपी करें',
    copyLinkOnly: 'सिर्फ लिंक कॉपी करें',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    copiedSuccess: 'कॉपी हो गया! +25 सिक्के मिले',
    prepBoostersTitle: 'शुरुआती कॉइन बूस्टर (वैकल्पिक)',
    boosterBombTitle: 'रेनबो बम स्टार्ट',
    boosterBombDesc: 'बोर्ड पर 1 रेनबो बम के साथ शुरू करें',
    boosterStripesTitle: 'स्ट्राइप्ड जोड़ी',
    boosterStripesDesc: 'बोर्ड पर 2 स्ट्राइप्ड कैंडी के साथ शुरू करें',
    boosterMovesTitle: '+5 एक्स्ट्रा चालें',
    boosterMovesDesc: 'इस लेवल के लिए 5 अतिरिक्त चालें जोड़ें',
    startLevelBtn: 'लेवल शुरू करें',
    cancelBtn: 'रद्द करें',
    boosterTotal: 'बूस्टर खर्च',
    testingControlsTitle: 'टेस्टिंग और प्रगति कंट्रोल',
    testModeLabel: 'सभी 100 लेवल खोलें (टेस्ट मोड)',
    testModeDesc: 'अपनी असली प्रगति खोए बिना किसी भी लेवल का परीक्षण करें।',
    testModeBanner: 'टेस्ट मोड चालू — सभी 100 लेवल खुले हैं',
    resetProgressBtn: 'प्रगति रीसेट करें',
    resetConfirmTitle: 'क्या पूरी प्रगति रीसेट करें?',
    resetConfirmMsg: 'इससे आपके सिक्के (100), स्कोर, सितारे, लेवल और डेली गिफ्ट टाइमर रीसेट हो जाएँगे। आपकी भाषा वही रहेगी।',
    resetConfirmYes: 'हाँ, सब रीसेट करें',
    sharePublishHint: 'ध्यान दें: दोस्तों के फोन पर लिंक खुलने के लिए AI Studio में ऐप को Share या Publish ज़रूर करें।',
    downloadSingleHtml: 'सिंगल index.html डाउनलोड करें',
    watchAdMovesBtn: 'विज्ञापन देखें (+5 मुफ्त चालें)',
    watchAdCoinsTitle: 'मुफ्त सिक्के',
    watchAdCoinsSub: 'विज्ञापन देखकर +50 सिक्के पाएँ',
    adUnavailableMsg: 'विज्ञापन लोड हो रहा है, कृपया थोड़ी देर में फिर प्रयास करें।',
  },
};
