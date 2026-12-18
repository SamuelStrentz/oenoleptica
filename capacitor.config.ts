import type { CapacitorConfig } from '@capacitor/cli'

/** Appli Android (APK) : même code que la PWA, emballé par Capacitor. */
const config: CapacitorConfig = {
  appId: 'fr.strentz.oenoleptica',
  appName: 'Œnoleptica',
  webDir: 'dist',
  plugins: {
    // marges des barres système d'Android 15+ (bord à bord) : voir --haut-sur / --bas-sur ;
    // icônes claires sur le bandeau bordeaux de la barre d'état
    SystemBars: { insetsHandling: 'css', initialViewportFitValueHint: 'cover', style: 'DARK' },
  },
  android: {
    // l'écran de lancement de index.html suffit
    backgroundColor: '#4A1325',
  },
}

export default config
