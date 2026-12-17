import type { CapacitorConfig } from '@capacitor/cli'

/** Appli Android (APK) : même code que la PWA, emballé par Capacitor. */
const config: CapacitorConfig = {
  appId: 'fr.strentz.oenoleptica',
  appName: 'Œnoleptica',
  webDir: 'dist',
  plugins: {
    // marges des barres système d'Android 15+ (bord à bord) : voir --haut-sur / --bas-sur
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
  },
  android: {
    // l'écran de lancement de index.html suffit
    backgroundColor: '#4A1325',
  },
}

export default config
