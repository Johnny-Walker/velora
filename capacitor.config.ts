import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId:   'com.velora.app',
  appName: 'Velora',
  webDir:  'dist',
  server: {
    androidScheme: 'https',
    allowNavigation: ['velora-api-production-d342.up.railway.app'],
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#fdfbf7',
  },
  plugins: {
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#fdfbf7',
    },
  },
};

export default config;
