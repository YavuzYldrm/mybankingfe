import apiClient from './api'

export interface AccountSummary {
  accountId: string
  accountNumber: string
  cardType: string
  balance: number
}

interface AccountSummaryResponse {
  accountId: string
  accountNumber: string
  cardType: string
  balance: number
}

export type AccountsScope = 'personal' | 'generic'

export async function fetchAccounts(scope: AccountsScope = 'personal'): Promise<AccountSummary[]> {
  const endpoint =
    scope === 'generic' ? '/api/accounts/admin/balances' : '/api/accounts/detail'
  const { data } = await apiClient.get<unknown>(endpoint)
  const accounts = (Array.isArray(data) ? data : []) as AccountSummaryResponse[]
  return accounts.map((account) => ({
    ...account,
    balance: Number(account.balance),
  }))
}

export interface DepositResponse {
  accountId: string
  deposited: number
  feeCharged: number
  newBalance: number
}

export interface WithdrawResponse {
  accountId: string
  withdrawn: number
  feeCharged: number
  newBalance: number
}

export async function deposit(accountId: string, amount: number): Promise<DepositResponse> {
  const { data } = await apiClient.post<DepositResponse>(`/api/accounts/${accountId}/deposit`, {
    amount,
  })

  return {
    ...data,
    deposited: Number(data.deposited),
    feeCharged: Number(data.feeCharged),
    newBalance: Number(data.newBalance),
  }
}

export async function withdraw(accountId: string, amount: number): Promise<WithdrawResponse> {
  const { data } = await apiClient.post<WithdrawResponse>(`/api/accounts/${accountId}/withdraw`, {
    amount,
  })

  return {
    ...data,
    withdrawn: Number(data.withdrawn),
    feeCharged: Number(data.feeCharged),
    newBalance: Number(data.newBalance),
  }
}
