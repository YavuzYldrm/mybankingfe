<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({
  email: '',
  password: '',
})

const isSubmitting = ref(false)
const error = ref<string | null>(null)

async function handleSubmit() {
  error.value = null
  isSubmitting.value = true

  try {
    await authStore.login({
      email: form.email,
      password: form.password,
    })

    const redirectTarget = route.query.redirect as string | undefined
    if (redirectTarget) {
      router.push(redirectTarget)
    } else if (authStore.isAdmin) {
      router.push({ name: 'dashboard-generic' })
    } else {
      router.push({ name: 'dashboard' })
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login failed'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center bg-gradient-to-b from-blue-100/40 to-transparent px-6 py-12"
  >
    <section
      class="w-full max-w-md rounded-2xl border border-white/60 bg-white/80 p-8 shadow-soft backdrop-blur"
    >
      <header class="mb-8 text-center">
        <h1 class="text-2xl font-bold text-slate-900">Welcome to MyBanking</h1>
        <p class="mt-2 text-sm text-slate-500">Sign in to access your customer dashboard.</p>
      </header>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <label class="block space-y-2 text-sm font-medium text-slate-600">
          <span>Email</span>
          <input
            v-model="form.email"
            type="email"
            required
            placeholder="example@mybanking.com"
            class="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
          />
        </label>

        <label class="block space-y-2 text-sm font-medium text-slate-600">
          <span>Password</span>
          <input
            v-model="form.password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 shadow-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
          />
        </label>

        <p v-if="error" class="text-center text-sm font-medium text-red-600">{{ error }}</p>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full rounded-xl bg-brand-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-navy disabled:cursor-not-allowed disabled:opacity-70"
        >
          {{ isSubmitting ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>
    </section>
  </div>
</template>
