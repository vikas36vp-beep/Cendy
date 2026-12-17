import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sweetcrush.world',
  appName: 'Sweet Crush World',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    AdMob: {
      appIdAndroid: process.env.VITE_ADMOB_APP_ID || 'ca-app-pub-4424282761396749~5748144838',
    },
  },
};

export default config;
