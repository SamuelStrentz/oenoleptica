/**
 * Dossier local dans l'appli Android : pont vers le plugin natif DossierCave
 * (natif/DossierCavePlugin.java). Les noms de fichier passés ici finissent
 * par « .db » ; le plugin travaille sans l'extension.
 */
import { registerPlugin } from '@capacitor/core'
import type { EtatDossier, FichierDossier } from './dossier-local'

interface EtatNatif {
  etat: 'aucun' | 'a-autoriser' | 'pret'
  nom?: string | null
}

interface DossierCave {
  etat(): Promise<EtatNatif>
  choisir(): Promise<EtatNatif>
  oublier(): Promise<void>
  lister(): Promise<{ fichiers: FichierDossier[] }>
  info(o: { nom: string }): Promise<{ fichier?: FichierDossier }>
  lire(o: { nom: string }): Promise<{ donnees: string }>
  ecrire(o: { nom: string; donnees: string }): Promise<{ modifie: number }>
  supprimer(o: { nom: string }): Promise<void>
}

const plugin = registerPlugin<DossierCave>('DossierCave')
let nomCourant: string | null = null

const sansExtension = (fichier: string) => fichier.replace(/\.db$/i, '')

function retenir(e: EtatNatif): EtatDossier {
  nomCourant = e.nom ?? null
  return e.etat
}

export const charger = async () => retenir(await plugin.etat())
export const etat = charger
export const nom = () => nomCourant

export async function choisir(): Promise<EtatDossier> {
  try {
    return retenir(await plugin.choisir())
  } catch (e) {
    if ((e as { code?: string }).code === 'ANNULE') return charger()
    throw e
  }
}

export const oublier = async () => {
  await plugin.oublier()
  nomCourant = null
}

export async function lister(): Promise<FichierDossier[]> {
  const { fichiers } = await plugin.lister()
  return fichiers.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
}

export async function info(fichier: string, nomCave: string): Promise<FichierDossier | null> {
  const r = await plugin.info({ nom: sansExtension(fichier) })
  return r.fichier ? { ...r.fichier, nom: nomCave } : null
}

export async function lire(fichier: string): Promise<Uint8Array> {
  const { donnees } = await plugin.lire({ nom: sansExtension(fichier) })
  return versOctets(donnees)
}

export async function ecrire(fichier: string, octets: Uint8Array): Promise<number> {
  return (await plugin.ecrire({ nom: sansExtension(fichier), donnees: versBase64(octets) })).modifie
}

export const supprimer = (fichier: string) => plugin.supprimer({ nom: sansExtension(fichier) })

export function versBase64(octets: Uint8Array): string {
  let binaire = ''
  for (let i = 0; i < octets.length; i += 0x8000) binaire += String.fromCharCode(...octets.subarray(i, i + 0x8000))
  return btoa(binaire)
}

export function versOctets(base64: string): Uint8Array {
  const binaire = atob(base64)
  const octets = new Uint8Array(binaire.length)
  for (let i = 0; i < binaire.length; i++) octets[i] = binaire.charCodeAt(i)
  return octets
}
