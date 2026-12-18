<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCaveStore } from '@/stores/cave'
import AppFab from '@/components/AppFab.vue'
import ToastHost from '@/components/ToastHost.vue'
import BandeauDossier from '@/components/BandeauDossier.vue'
import { useDossierStore } from '@/stores/dossier'
import { useGlisserEcrans } from '@/composables/useGlisserEcrans'

const icone = `${import.meta.env.BASE_URL}icons/icon.svg`
const store = useCaveStore()
const dossier = useDossierStore()
const router = useRouter()
const route = useRoute()
const { sens } = useGlisserEcrans()

/** Retire l'écran de lancement (index.html), après un court temps de présence. */
function finLancement() {
  const ecran = document.getElementById('lancement')
  if (!ecran) return
  const reste = Math.max(0, 1100 - performance.now())
  setTimeout(() => {
    ecran.classList.add('fini')
    setTimeout(() => ecran.remove(), 500)
  }, reste)
}

onMounted(async () => {
  await store.demarrer().finally(finLancement)
  await dossier.initialiser()
  // Pas de cave : seul l'accueil (écran de création) est accessible
  if (!store.prete && route.name !== 'accueil') router.replace('/')
})
</script>

<template>
  <div v-if="store.chargement" class="demarrage" aria-busy="true">
    <img :src="icone" alt="" width="72" height="72" />
  </div>
  <div v-else-if="store.erreur" class="demarrage erreur">
    <h2>La cave n'a pas pu s'ouvrir</h2>
    <p>{{ store.erreur }}</p>
  </div>
  <template v-else>
    <BandeauDossier />
    <RouterView v-slot="{ Component }">
      <Transition :name="sens ? `glisse-${sens}` : 'page'" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
    <AppFab v-if="store.prete" />
  </template>
  <ToastHost />
  <!-- Appli Android (bord à bord) : bandeau bordeaux sous la barre d'état, comme la PWA -->
  <div class="barre-etat" aria-hidden="true" />
  <div class="barre-navigation" aria-hidden="true" />
</template>

<style scoped>
.barre-etat {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--haut-sur);
  background: var(--bordeaux);
  z-index: 200;
  pointer-events: none;
}
.barre-navigation {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--bas-sur);
  background: var(--fond);
  z-index: 40;
  pointer-events: none;
}
.demarrage {
  min-height: 100dvh;
  display: grid;
  place-content: center;
  gap: 8px;
  text-align: center;
  padding: 24px;
}
.demarrage img {
  border-radius: 18px;
  animation: pulse 1.2s ease-in-out infinite;
}
.erreur p {
  color: var(--discret);
}
@keyframes pulse {
  50% {
    transform: scale(0.92);
    opacity: 0.7;
  }
}
.page-enter-active,
.page-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
}
/* Changement d'écran par glissement : la page suit le sens du doigt */
.glisse-gauche-enter-active,
.glisse-gauche-leave-active,
.glisse-droite-enter-active,
.glisse-droite-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}
.glisse-gauche-enter-from,
.glisse-droite-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
.glisse-gauche-leave-to,
.glisse-droite-enter-from {
  opacity: 0;
  transform: translateX(-40px);
}
</style>
