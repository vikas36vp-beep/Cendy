import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sweetcrush.world',
  appName: 'Sweet Crush World',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
  },
};

export default config;
