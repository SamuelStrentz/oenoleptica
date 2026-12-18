/**
 * Navigation par glissement horizontal entre les trois écrans principaux :
 * Les vignerons sont « à gauche » de l'accueil, le profil « à droite » :
 *   glisser vers la droite depuis l'accueil  -> Vignerons
 *   glisser vers la gauche depuis l'accueil  -> Profil
 *   glisser dans l'autre sens               -> retour à l'accueil
 * L'accueil comprend ses onglets (Historique, Statistiques).
 * Rien ne se passe si un panneau ou les bulles du bouton central sont ouverts,
 * ni si le geste part d'un champ, d'un curseur ou d'une zone qui défile en largeur.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { vibrer } from '@/stores/ui'

const ACCUEIL = ['/', '/historique', '/statistiques']
const DISTANCE_MIN = 60 // px
const DUREE_MAX = 900 // ms
const RAPPORT = 1.3 // le geste doit être plus horizontal que vertical
const EXCLUS = 'input, textarea, select, [data-sans-glisser], .voile, .bulles, .panneau, .champ-liste'

export type SensGlisse = 'gauche' | 'droite' | null

export function useGlisserEcrans() {
  const router = useRouter()
  const route = useRoute()
  /** Sens du dernier glissement, pour l'animation de la page. */
  const sens = ref<SensGlisse>(null)
  let depart: { x: number; y: number; t: number } | null = null

  function cible(dx: number): string | null {
    const p = route.path
    if (ACCUEIL.includes(p)) return dx > 0 ? '/vignerons' : '/profil'
    if (p === '/vignerons' && dx < 0) return '/'
    if (p === '/profil' && dx > 0) return '/'
    return null
  }

  /** Une zone qui défile en largeur garde le geste pour elle. */
  function defileEnLargeur(el: Element | null): boolean {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e)
      if (/(auto|scroll)/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 2) return true
    }
    return false
  }

  function surDebut(e: TouchEvent) {
    depart = null
    if (e.touches.length !== 1) return
    const el = e.target as Element
    if (el.closest(EXCLUS) || document.querySelector('.voile, .panneau') || defileEnLargeur(el)) return
    const t = e.touches[0]
    // bord gauche réservé au geste « retour » d'Android
    if (t.clientX < 16 || t.clientX > window.innerWidth - 16) return
    depart = { x: t.clientX, y: t.clientY, t: performance.now() }
  }

  /** Après un glissement, le « clic » qui suit (sur une vignette…) est ignoré. */
  let ignorerClicJusqua = 0
  function surClic(e: MouseEvent) {
    if (performance.now() < ignorerClicJusqua) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  function surFin(e: TouchEvent) {
    if (!depart) return
    const t = e.changedTouches[0]
    const dx = t.clientX - depart.x
    const dy = t.clientY - depart.y
    const duree = performance.now() - depart.t
    depart = null
    if (Math.abs(dx) < DISTANCE_MIN || Math.abs(dx) < RAPPORT * Math.abs(dy) || duree > DUREE_MAX) return
    const destination = cible(dx)
    if (!destination) return
    sens.value = dx < 0 ? 'gauche' : 'droite'
    ignorerClicJusqua = performance.now() + 400
    vibrer(8)
    router.push(destination)
  }

  onMounted(() => {
    document.addEventListener('touchstart', surDebut, { passive: true })
    document.addEventListener('touchend', surFin, { passive: true })
    document.addEventListener('touchcancel', () => (depart = null), { passive: true })
    document.addEventListener('click', surClic, true)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('touchstart', surDebut)
    document.removeEventListener('touchend', surFin)
    document.removeEventListener('click', surClic, true)
  })
  router.afterEach(() => setTimeout(() => (sens.value = null), 400))

  return { sens }
}
