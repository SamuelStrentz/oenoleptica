import { Capacitor } from '@capacitor/core'

/** Vrai dans l'appli Android (APK Capacitor), faux dans la PWA. */
export const natif = Capacitor.isNativePlatform()
