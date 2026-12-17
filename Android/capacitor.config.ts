import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.guli.musicattendant',
  appName: '故里音乐助手',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
    },
    SystemBars: {
      insetsHandling: 'disable',
      style: 'DARK',
    },
  },
}

export default config
