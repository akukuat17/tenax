import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.akukuat17.tenax',
  appName: 'tenax',
  webDir: 'dist',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_tenax', iconColor: '#F97316' },
  },
}

export default config
