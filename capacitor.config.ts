import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.modawanamaroc.app',
  appName: 'المدوّنة',
  webDir: 'dist',
  android: { adjustMarginsForEdgeToEdge: 'auto' },
  plugins: {
    CapacitorSQLite: { androidIsEncryption: false, androidBiometric: { biometricAuth: false } },
  },
};

export default config;
