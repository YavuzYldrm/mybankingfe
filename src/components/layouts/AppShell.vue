<template>
  <div class="flex min-h-screen flex-col bg-slate-50 text-slate-900">
    <header
      class="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/80 px-6 py-4 backdrop-blur"
    >
      <div class="flex items-center gap-3 font-semibold text-slate-900">
        <span class="text-2xl">🏦</span>
        <span class="text-lg">MyBanking</span>
      </div>
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
        @click="handleLogout"
      >
        Sign Out
      </button>
    </header>

    <div class="grid flex-1 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
      <nav class="border-b border-slate-200 bg-white/90 px-6 py-6 lg:border-b-0 lg:border-r">
        <slot name="sidebar" />
      </nav>
      <main class="px-6 py-8 lg:px-10 lg:py-10">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const router = useRouter()
const authStore = useAuthStore()

defineSlots<{
  sidebar?: () => unknown
  default?: () => unknown
}>()

function handleLogout() {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>
