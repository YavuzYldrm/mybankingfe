import { defineStore } from 'pinia'
import { ref } from 'vue'
import { executeTransfer, type TransferRequest, type TransferResponse } from '@/services/transfers'
import { useAccountsStore } from '@/stores/accounts'

export const useTransferStore = defineStore('transfers', () => {
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)
  const lastTransfer = ref<TransferResponse | null>(null)

  async function submitTransfer(payload: TransferRequest) {
    const accountsStore = useAccountsStore()
    const sourceAccount = accountsStore.accounts.find(
      (account) => account.accountId === payload.fromAccountId
    )

    if (sourceAccount && sourceAccount.accountNumber === payload.toAccountNumber) {
      error.value = 'Source and destination accounts must be different'
      lastTransfer.value = null
      return
    }

    isSubmitting.value = true
    error.value = null

    try {
      lastTransfer.value = await executeTransfer(payload)
      await accountsStore.loadAccounts('personal')
    } catch (err) {
      error.value =
        err instanceof Error ? err.message : 'We could not complete the transfer. Please try again.'
      lastTransfer.value = null
    } finally {
      isSubmitting.value = false
    }
  }

  function reset() {
    error.value = null
    lastTransfer.value = null
  }

  return {
    isSubmitting,
    error,
    lastTransfer,
    submitTransfer,
    reset,
  }
})
