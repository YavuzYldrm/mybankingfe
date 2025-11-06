<script setup lang="ts">
import { computed, reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppShell from '@/components/layouts/AppShell.vue'
import { useAccountsStore } from '@/stores/accounts'
import { useAuthStore } from '@/stores/auth'
import { useTransferStore } from '@/stores/transfers'

const route = useRoute()
const authStore = useAuthStore()
const accountsStore = useAccountsStore()
const transferStore = useTransferStore()

const overviewLinks = computed(() => {
  const links = authStore.isAdmin
    ? [
        { name: 'dashboard-generic' as const, label: 'Generic Overview' },
        { name: 'dashboard' as const, label: 'Overview' },
      ]
    : [{ name: 'dashboard' as const, label: 'Overview' }]

  return links
})

const form = reactive({
  fromAccountId: '',
  toAccountNumber: '',
  amount: '',
})

const localError = ref<string | null>(null)

onMounted(() => {
  if (!accountsStore.accounts.length || accountsStore.currentScope !== 'personal') {
    accountsStore.loadAccounts('personal')
  }
})

function formatAmount(value: number) {
  return value.toLocaleString(undefined, { minimumFractionDigits: 2 })
}

async function handleSubmit() {
  localError.value = null
  transferStore.error = null

  if (!form.fromAccountId || !form.toAccountNumber) {
    localError.value = 'Please provide both accounts.'
    return
  }

  const amountNumber = Number(form.amount)

  if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
    localError.value = 'Transfer amount must be greater than zero.'
    return
  }

  await transferStore.submitTransfer({
    fromAccountId: form.fromAccountId,
    toAccountNumber: form.toAccountNumber,
    amount: amountNumber,
  })

  if (!transferStore.error) {
    form.amount = ''
  }
}
</script>

<template>
  <AppShell>
    <template #sidebar>
      <ul class="space-y-1 text-sm font-medium text-slate-600">
        <li v-for="link in overviewLinks" :key="link.name">
          <RouterLink
            :to="{ name: link.name }"
            class="block rounded-lg px-3 py-2 transition hover:bg-blue-50 hover:text-brand-blue"
            :class="{
              'bg-blue-100 text-brand-blue font-semibold': route.name === link.name,
            }"
          >
            {{ link.label }}
          </RouterLink>
        </li>
        <li>
          <RouterLink
            :to="{ name: 'transfers' }"
            class="block rounded-lg px-3 py-2 transition hover:bg-blue-50 hover:text-brand-blue"
            :class="{ 'bg-blue-100 text-brand-blue font-semibold': route.name === 'transfers' }"
          >
            Transfers
          </RouterLink>
        </li>
      </ul>
    </template>

    <section class="space-y-6">
      <header class="space-y-2">
        <h1 class="text-2xl font-semibold text-slate-900">Money Transfer</h1>
        <p class="text-sm text-slate-500">Move funds between accounts in just a few steps.</p>
      </header>

      <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <header class="mb-4 flex items-center justify-between">
          <h2 class="text-lg font-semibold text-slate-900">Transfer Details</h2>
        </header>

        <form class="space-y-5" @submit.prevent="handleSubmit">
          <label class="block space-y-2 text-sm font-medium text-slate-600">
            <span>From account</span>
            <select
              v-model="form.fromAccountId"
              required
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
            >
              <option disabled value="">Select an account</option>
              <option
                v-for="account in accountsStore.accounts"
                :key="account.accountId"
                :value="account.accountId"
              >
                {{ account.accountNumber }} ({{ account.cardType }})
              </option>
            </select>
          </label>

          <label class="block space-y-2 text-sm font-medium text-slate-600">
            <span>To account</span>
            <input
              v-model="form.toAccountNumber"
              type="text"
              required
              placeholder="Enter destination account number"
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
            />
          </label>

          <label class="block space-y-2 text-sm font-medium text-slate-600">
            <span>Amount</span>
            <input
              v-model="form.amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              required
              class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
            />
          </label>

          <p v-if="localError" class="text-sm font-semibold text-red-600">{{ localError }}</p>
          <p v-else-if="transferStore.error" class="text-sm font-semibold text-red-600">
            {{ transferStore.error }}
          </p>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              class="inline-flex flex-1 items-center justify-center rounded-xl bg-brand-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-navy disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              :disabled="transferStore.isSubmitting"
            >
              {{ transferStore.isSubmitting ? 'Transferring...' : 'Submit Transfer' }}
            </button>
            <button
              class="inline-flex flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
              type="button"
              :disabled="transferStore.isSubmitting"
              @click="transferStore.reset"
            >
              Clear
            </button>
          </div>
        </form>
      </article>

      <article
        v-if="transferStore.lastTransfer"
        class="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
      >
        <header class="mb-4">
          <h2 class="text-lg font-semibold text-slate-900">Transfer Summary</h2>
        </header>
        <dl class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">From account</dt>
            <dd class="font-mono text-sm text-slate-900">
              {{ transferStore.lastTransfer.fromAccountId }}
            </dd>
          </div>
          <div class="space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Transferred</dt>
            <dd class="text-sm font-semibold text-slate-900">
              {{ formatAmount(transferStore.lastTransfer.transferred) }}
            </dd>
          </div>
          <div class="space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">Fee charged</dt>
            <dd class="text-sm font-semibold text-slate-900">
              {{ formatAmount(transferStore.lastTransfer.feeCharged) }}
            </dd>
          </div>
          <div class="space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <dt class="text-xs font-semibold uppercase tracking-wide text-slate-500">
              From balance
            </dt>
            <dd class="text-sm font-semibold text-slate-900">
              {{ formatAmount(transferStore.lastTransfer.fromNewBalance) }}
            </dd>
          </div>
        </dl>
      </article>
    </section>
  </AppShell>
</template>
