<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { isAxiosError } from 'axios'
import { useRoute } from 'vue-router'
import AppShell from '@/components/layouts/AppShell.vue'
import { useAuthStore } from '@/stores/auth'
import { useAccountsStore } from '@/stores/accounts'
import { deposit, withdraw } from '@/services/accounts'

const route = useRoute()
const authStore = useAuthStore()
const accountsStore = useAccountsStore()

const isGeneric = computed(() => route.meta.scope === 'generic')
const accountScope = computed(() => (isGeneric.value ? 'generic' : 'personal'))

const overviewLabel = computed(() => (isGeneric.value ? 'Generic Overview' : 'Overview'))
const overviewDescription = computed(() =>
  isGeneric.value
    ? 'Review aggregate balances across every account in the platform.'
    : 'Keep an eye on balances linked to your profile.'
)

const accountListTitle = computed(() => (isGeneric.value ? 'All Accounts' : 'Your Accounts'))
const accountListDescription = computed(() =>
  isGeneric.value
    ? 'A compact overview of every account currently managed by the bank.'
    : 'A compact overview of the accounts tied to your profile.'
)

const navigationLinks = computed(() => {
  const links = authStore.isAdmin
    ? [
        { name: 'dashboard-generic' as const, label: 'Generic Overview' },
        { name: 'dashboard' as const, label: 'Overview' },
      ]
    : [{ name: 'dashboard' as const, label: 'Overview' }]

  return links
})

onMounted(() => {
  if (!accountsStore.accounts.length || accountsStore.currentScope !== accountScope.value) {
    accountsStore.loadAccounts(accountScope.value)
  }
})

watch(accountScope, (value) => {
  if (accountsStore.currentScope !== value || !accountsStore.accounts.length) {
    accountsStore.loadAccounts(value)
  }

  clearOperationState()
})

function handleRefresh() {
  accountsStore.loadAccounts(accountScope.value)
  clearOperationState()
}

const amountInputs = reactive<Record<string, string>>({})
const processing = reactive<Record<string, boolean>>({})
const operationMessage = ref<string | null>(null)
const operationError = ref<string | null>(null)

function clearOperationState() {
  Object.keys(amountInputs).forEach((key) => delete amountInputs[key])
  Object.keys(processing).forEach((key) => delete processing[key])
  operationMessage.value = null
  operationError.value = null
}

async function handleOperation(type: 'deposit' | 'withdraw', accountId: string) {
  if (isGeneric.value) {
    return
  }

  const rawAmount = amountInputs[accountId] ?? ''
  const amount = Number(rawAmount)

  operationMessage.value = null
  operationError.value = null

  if (!Number.isFinite(amount) || amount <= 0) {
    operationError.value = 'Amount must be greater than zero.'
    return
  }

  processing[accountId] = true

  try {
    if (type === 'deposit') {
      await deposit(accountId, amount)
      operationMessage.value = `Deposited ${amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
      })}`
    } else {
      await withdraw(accountId, amount)
      operationMessage.value = `Withdrew ${amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
      })}`
    }

    await accountsStore.loadAccounts(accountScope.value)
    amountInputs[accountId] = ''
  } catch (err) {
    if (isAxiosError(err) && err.response?.data && typeof err.response.data === 'object') {
      const message = (err.response.data as { message?: string }).message
      operationError.value = message ?? 'We could not complete the operation.'
    } else if (err instanceof Error) {
      operationError.value = err.message
    } else {
      operationError.value = 'We could not complete the operation.'
    }
  } finally {
    processing[accountId] = false
  }
}
</script>

<template>
  <AppShell>
    <template #sidebar>
      <ul class="space-y-1 text-sm font-medium text-slate-600">
        <li v-for="link in navigationLinks" :key="link.name">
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
      <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-slate-900">{{ overviewLabel }}</h1>
          <p class="text-sm text-slate-500">
            {{ overviewDescription }}
          </p>
        </div>
        <button
          type="button"
          class="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-blue hover:text-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="accountsStore.isLoading"
          @click="handleRefresh"
        >
          Refresh accounts
        </button>
      </header>

      <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <h2 class="text-lg font-semibold text-slate-900">Total Balance</h2>
        <p class="mt-3 text-3xl font-bold text-slate-900">
          {{ accountsStore.totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
        </p>
        <p class="text-sm text-slate-500">
          {{ authStore.isAdmin ? 'Across' : 'Across your' }} {{ accountsStore.accounts.length }} accounts
        </p>
      </article>

      <article class="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
        <div class="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900">{{ accountListTitle }}</h2>
            <p class="text-sm text-slate-500">
              {{ accountListDescription }}
            </p>
          </div>
        </div>

        <div
          v-if="accountsStore.isLoading"
          class="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500"
        >
          Loading accounts...
        </div>
        <div
          v-else-if="accountsStore.error"
          class="rounded-xl border border-red-200 bg-red-50 px-4 py-10 text-center text-sm font-semibold text-red-600"
        >
          Failed to load accounts: {{ accountsStore.error }}
        </div>
        <div v-else>
          <template v-if="accountsStore.accounts.length">
            <div class="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead class="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th class="px-4 py-3">Account Number</th>
                    <th class="px-4 py-3">Card Type</th>
                    <th class="px-4 py-3">Balance</th>
                    <th class="px-4 py-3">Account ID</th>
                    <th v-if="!isGeneric" class="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 bg-white">
                  <tr v-for="account in accountsStore.accounts" :key="account.accountId" class="even:bg-slate-50/60">
                    <td class="px-4 py-3 font-mono text-sm text-slate-900">{{ account.accountNumber }}</td>
                    <td class="px-4 py-3">
                      <span class="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                        {{ account.cardType }}
                      </span>
                    </td>
                    <td class="px-4 py-3 text-sm font-semibold text-slate-900">
                      {{ account.balance.toLocaleString(undefined, { minimumFractionDigits: 2 }) }}
                    </td>
                    <td class="px-4 py-3 text-xs text-slate-400">
                      {{ account.accountId }}
                    </td>
                    <td v-if="!isGeneric" class="px-4 py-3 text-right">
                      <div class="flex flex-col items-end gap-2 sm:flex-row sm:items-center sm:justify-end">
                        <input
                          v-model="amountInputs[account.accountId]"
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="0.00"
                          class="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20"
                        />
                        <div class="flex gap-2">
                          <button
                            type="button"
                            class="inline-flex items-center rounded-lg bg-green-500 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-70"
                            :disabled="processing[account.accountId]"
                            @click="handleOperation('deposit', account.accountId)"
                          >
                            Deposit
                          </button>
                          <button
                            type="button"
                            class="inline-flex items-center rounded-lg bg-red-500 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70"
                            :disabled="processing[account.accountId]"
                            @click="handleOperation('withdraw', account.accountId)"
                          >
                            Withdraw
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-if="!isGeneric" class="mt-4 space-y-2">
              <p v-if="operationMessage" class="text-sm font-semibold text-green-600">
                {{ operationMessage }}
              </p>
              <p v-if="operationError" class="text-sm font-semibold text-red-600">
                {{ operationError }}
              </p>
            </div>
          </template>
          <p
            v-else
            class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500"
          >
            No accounts to show.
          </p>
        </div>
      </article>
    </section>
  </AppShell>
</template>
