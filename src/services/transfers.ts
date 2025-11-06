import apiClient from './api'

export interface TransferRequest {
  fromAccountId: string
  toAccountNumber: string
  amount: number
}

export interface TransferResponse {
  fromAccountId: string
  toAccountNumber: string
  transferred: number
  feeCharged: number
  fromNewBalance: number
  toNewBalance: number
}

export async function executeTransfer(payload: TransferRequest): Promise<TransferResponse> {
  const { data } = await apiClient.post<TransferResponse>('/api/transactions/transfer', payload)

  return {
    ...data,
    transferred: Number(data.transferred),
    feeCharged: Number(data.feeCharged),
    fromNewBalance: Number(data.fromNewBalance),
    toNewBalance: Number(data.toNewBalance),
  }
}
