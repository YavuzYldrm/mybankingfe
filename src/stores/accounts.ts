import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchAccounts, type AccountSummary, type AccountsScope } from '@/services/accounts'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<AccountSummary[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const currentScope = ref<AccountsScope>('personal')

  const totalBalance = computed(() =>
    accounts.value.reduce((total, account) => total + account.balance, 0)
  )

  async function loadAccounts(scope: AccountsScope = currentScope.value) {
    const targetScope = scope ?? currentScope.value
    isLoading.value = true
    error.value = null

    try {
      accounts.value = await fetchAccounts(targetScope)
      currentScope.value = targetScope
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'We could not load the account list'
    } finally {
      isLoading.value = false
    }
  }

  function reset() {
    accounts.value = []
    error.value = null
    currentScope.value = 'personal'
    isLoading.value = false
  }

  return {
    accounts,
    totalBalance,
    isLoading,
    error,
    currentScope,
    loadAccounts,
    reset,
  }
})
