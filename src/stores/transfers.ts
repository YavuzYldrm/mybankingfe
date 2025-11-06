import { defineStore } from 'pinia'
import { ref } from 'vue'
import { isAxiosError } from 'axios'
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
      if (isAxiosError(err) && err.response?.data && typeof err.response.data === 'object') {
        const message = (err.response.data as { message?: string }).message
        error.value = message ?? 'We could not complete the transfer. Please try again.'
      } else if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = 'We could not complete the transfer. Please try again.'
      }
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
