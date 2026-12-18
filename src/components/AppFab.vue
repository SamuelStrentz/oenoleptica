<script setup lang="ts">
/**
 * Bouton central vert.
 *  - Tap : ouvre deux bulles au-dessus du bouton, « Ajouter un vin » et
 *    « Dégustation » (plus « Vigneron » sur la page des vignerons).
 *  - Un tap ailleurs, sur le bouton lui-même ou le bouton retour d'Android
 *    referme les bulles.
 * La navigation entre l'accueil, les vignerons et le profil se fait par
 * glissement horizontal (voir composables/useGlisserEcrans.ts).
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Icone, { type CHEMINS } from './Icone.vue'
import { vibrer } from '@/stores/ui'
import { apresPanneau, retourHistorique } from '@/utils/panneaux'

interface Bulle {
  libelle: string
  icone: keyof typeof CHEMINS
  route: string
}

const VIN: Bulle = { libelle: 'Ajouter un vin', icone: 'bouteille', route: '/ajout' }
const DEGUSTATION: Bulle = { libelle: 'Dégustation', icone: 'verre', route: '/degustation' }
const VIGNERON: Bulle = { libelle: 'Vigneron', icone: 'vigneron', route: '/vignerons/nouveau' }

const router = useRouter()
const route = useRoute()
const ouvert = ref(false)

const visible = computed(() => !route.meta.formulaire)
const bulles = computed<Bulle[]>(() => (route.path === '/vignerons' ? [VIN, VIGNERON, DEGUSTATION] : [VIN, DEGUSTATION]))

/** Le bouton retour d'Android referme les bulles : on ajoute une entrée d'historique. */
function surRetour() {
  if (ouvert.value) ouvert.value = false
}

function ouvrir() {
  ouvert.value = true
  vibrer(12)
  history.pushState({ ...history.state, bulles: true }, '')
  window.addEventListener('popstate', surRetour, { once: true })
}

/** Referme les bulles et retire l'entrée d'historique ajoutée à l'ouverture. */
function fermer() {
  if (!ouvert.value) return
  ouvert.value = false
  window.removeEventListener('popstate', surRetour)
  retourHistorique()
}

function basculer() {
  if (ouvert.value) fermer()
  else ouvrir()
}

async function choisir(b: Bulle) {
  fermer()
  await apresPanneau()
  if (route.path !== b.route) router.push(b.route)
}

// Changement d'écran (glissement, lien…) : les bulles se ferment
watch(() => route.fullPath, () => {
  if (ouvert.value) {
    ouvert.value = false
    window.removeEventListener('popstate', surRetour)
  }
})

onBeforeUnmount(() => window.removeEventListener('popstate', surRetour))
</script>

<template>
  <Transition name="voile">
    <div v-if="ouvert" class="voile" @click="fermer" />
  </Transition>

  <div v-if="ouvert" class="bulles" :class="`n${bulles.length}`">
    <button
      v-for="(b, i) in bulles"
      :key="b.route"
      type="button"
      class="bulle"
      :style="{ '--i': i }"
      @click="choisir(b)"
    >
      <span class="rond"><Icone :nom="b.icone" :taille="24" /></span>
      <span class="etiquette">{{ b.libelle }}</span>
    </button>
  </div>

  <button
    v-show="visible"
    class="fab"
    :class="{ ouvert }"
    :aria-label="ouvert ? 'Fermer' : 'Ajouter'"
    :aria-expanded="ouvert"
    @click="basculer"
    @contextmenu.prevent
  >
    <Icone nom="plus" :taille="32" />
  </button>
</template>

<style scoped>
.fab {
  position: fixed;
  left: 50%;
  bottom: calc(var(--bas-sur) + 20px);
  width: 68px;
  height: 68px;
  margin-left: -34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--vert);
  color: #fff;
  box-shadow: 0 6px 18px rgb(46 158 91 / 45%), 0 2px 4px rgb(0 0 0 / 12%);
  z-index: 60;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  transition: transform 0.2s cubic-bezier(0.3, 1.4, 0.5, 1), background 0.15s;
}
.fab:active {
  background: var(--vert-fonce);
}
.fab.ouvert {
  transform: rotate(45deg);
  background: var(--vert-fonce);
}

.voile {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgb(43 35 38 / 35%);
  backdrop-filter: blur(2px);
}

/* Bulles en arc au-dessus du bouton */
.bulles {
  position: fixed;
  left: 50%;
  bottom: calc(var(--bas-sur) + 20px + 34px);
  width: 0;
  height: 0;
  z-index: 55;
}
.bulle {
  --x: 0px;
  --y: -104px;
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  justify-items: center;
  gap: 6px;
  transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y)));
  animation: sortir 0.24s cubic-bezier(0.3, 1.4, 0.5, 1) both;
  animation-delay: calc(var(--i) * 40ms);
}
.n2 .bulle:nth-child(1) {
  --x: -62px;
}
.n2 .bulle:nth-child(2) {
  --x: 62px;
}
.n3 .bulle:nth-child(1) {
  --x: -96px;
  --y: -80px;
}
.n3 .bulle:nth-child(2) {
  --y: -126px;
}
.n3 .bulle:nth-child(3) {
  --x: 96px;
  --y: -80px;
}
.rond {
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: var(--carte);
  color: var(--bordeaux);
  display: grid;
  place-items: center;
  box-shadow: var(--ombre-forte);
  transition: transform 0.12s;
}
.bulle:active .rond {
  transform: scale(0.92);
  background: var(--vert);
  color: #fff;
}
.etiquette {
  color: #fff;
  font-size: 0.82rem;
  font-weight: 600;
  white-space: nowrap;
  text-shadow: 0 1px 3px rgb(0 0 0 / 45%);
}
@keyframes sortir {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.4);
  }
}
.voile-enter-active,
.voile-leave-active {
  transition: opacity 0.15s;
}
.voile-enter-from,
.voile-leave-to {
  opacity: 0;
}
</style>
