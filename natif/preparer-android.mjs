/**
 * Prépare le projet Android généré par « npx cap add android » (dans GitHub
 * Actions) : plugin du dossier local, icônes, écran de lancement, version
 * lue dans package.json et signature. Le dossier android/ n'est jamais
 * versionné : il est recréé à chaque compilation.
 */
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ANDROID = 'android'
const APP = join(ANDROID, 'app')
const MAIN = join(APP, 'src/main')
const PAQUET = join(MAIN, 'java/fr/strentz/oenoleptica')
const RES = join(MAIN, 'res')
const FOND = '#4A1325'

function modifier(fichier, remplacements) {
  let s = readFileSync(fichier, 'utf8')
  for (const [avant, apres] of remplacements) {
    if (!s.includes(avant)) throw new Error(`${fichier} : motif introuvable « ${avant.slice(0, 60)} »`)
    s = s.replace(avant, apres)
  }
  writeFileSync(fichier, s)
}

// 1. Plugin natif du dossier local, enregistré dans l'activité principale
cpSync('natif/DossierCavePlugin.java', join(PAQUET, 'DossierCavePlugin.java'))
writeFileSync(join(PAQUET, 'MainActivity.java'), `package fr.strentz.oenoleptica;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(DossierCavePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`)

// 2. Version (package.json), signature (clé fournie par le workflow), dépendance DocumentFile
const version = JSON.parse(readFileSync('package.json', 'utf8')).version
const [maj, min, cor] = version.split('.').map(Number)
modifier(join(APP, 'build.gradle'), [
  ['versionCode 1', `versionCode ${maj * 10000 + min * 100 + cor}`],
  ['versionName "1.0"', `versionName "${version}"`],
  ['    buildTypes {', `    signingConfigs {
        release {
            storeFile file('oenoleptica.keystore')
            storePassword System.getenv('OENO_MOT_DE_PASSE')
            keyAlias 'oenoleptica'
            keyPassword System.getenv('OENO_MOT_DE_PASSE')
        }
    }
    buildTypes {`],
  ['            minifyEnabled false', `            minifyEnabled false
            signingConfig signingConfigs.release`],
  ['dependencies {', `dependencies {
    implementation "androidx.documentfile:documentfile:1.0.1"`],
])

// 3. Icônes : on retire celles de Capacitor et on pose celles d'Œnoleptica
for (const d of readdirSync(RES)) {
  if (d.startsWith('mipmap-') && d !== 'mipmap-anydpi-v26') {
    for (const f of readdirSync(join(RES, d))) if (f.startsWith('ic_launcher')) rmSync(join(RES, d, f))
  }
  if (d.startsWith('drawable')) {
    for (const f of readdirSync(join(RES, d))) if (f === 'splash.png') rmSync(join(RES, d, f))
  }
}
cpSync('natif/res', RES, { recursive: true })
writeFileSync(join(RES, 'values/ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${FOND}</color>
</resources>
`)

// 4. Écran de lancement : fond bordeaux et logo au centre
writeFileSync(join(RES, 'drawable/splash.xml'), `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item><color android:color="${FOND}" /></item>
    <item android:gravity="center" android:width="144dp" android:height="144dp" android:drawable="@drawable/logo_lancement" />
</layer-list>
`)
modifier(join(RES, 'values/styles.xml'), [
  ['<item name="android:background">@drawable/splash</item>', `<item name="android:background">@drawable/splash</item>
        <item name="windowSplashScreenBackground">${FOND}</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>`],
])

if (!existsSync(join(PAQUET, 'DossierCavePlugin.java'))) throw new Error('Plugin non copié')
console.log(`Projet Android prêt : Œnoleptica ${version}`)
