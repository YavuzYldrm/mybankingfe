import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import apiClient from '@/services/api'
import { useAccountsStore } from '@/stores/accounts'

interface LoginPayload {
  email: string
  password: string
}

interface AuthResponse {
  token: string
  refreshToken?: string
  expiresIn?: number
  roles?: string[]
}

interface StoredAuth {
  token: string
  refreshToken?: string | null
  expiresAt?: number | null
  roles?: string[]
}

const STORAGE_KEY = 'mybanking-auth'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const expiresAt = ref<number | null>(null)
  const roles = ref<string[]>([])

  const isAuthenticated = computed(() => Boolean(accessToken.value))
  const isAdmin = computed(() => roles.value.some((role) => role.toUpperCase() === 'ADMIN'))

  async function login(payload: LoginPayload) {
    const { data } = await apiClient.post<AuthResponse>('/api/auth/login', payload)
    const calculatedExpiresAt = data.expiresIn ? Date.now() + data.expiresIn * 1000 : null
    const normalizedRoles = (data.roles ?? []).map((role) => role.toUpperCase())
    hydrate(data.token, data.refreshToken ?? null, calculatedExpiresAt, normalizedRoles)
    persist()
  }

  function hydrate(
    token: string,
    refresh?: string | null,
    expires?: number | null,
    assignedRoles: string[] = []
  ) {
    accessToken.value = token
    refreshToken.value = refresh ?? null
    expiresAt.value = expires ?? null
    roles.value = assignedRoles.map((role) => role.toUpperCase())
    apiClient.defaults.headers.common.Authorization = `Bearer ${token}`
  }

  function logout() {
    accessToken.value = null
    refreshToken.value = null
    expiresAt.value = null
    roles.value = []
    delete apiClient.defaults.headers.common.Authorization

    const accountsStore = useAccountsStore()
    accountsStore.reset()

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }

  function persist() {
    if (typeof window === 'undefined') return

    if (!accessToken.value) {
      window.localStorage.removeItem(STORAGE_KEY)
      return
    }

    const payload: StoredAuth = {
      token: accessToken.value,
      refreshToken: refreshToken.value,
      expiresAt: expiresAt.value,
      roles: roles.value,
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }

  if (typeof window !== 'undefined') {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StoredAuth
        if (parsed.token && (!parsed.expiresAt || parsed.expiresAt > Date.now())) {
          hydrate(parsed.token, parsed.refreshToken ?? null, parsed.expiresAt ?? null, parsed.roles ?? [])
        } else {
          window.localStorage.removeItem(STORAGE_KEY)
        }
      } catch {
        window.localStorage.removeItem(STORAGE_KEY)
      }
    }
  }

  return {
    accessToken,
    refreshToken,
    expiresAt,
    roles,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    hydrate,
  }
})
