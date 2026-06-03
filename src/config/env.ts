function requireEnv(key: string): string {
  const value = import.meta.env[key]
  if (!value || typeof value !== 'string') {
    throw new Error(
      `Variável ${key} não configurada. Copie .env.example → .env.local e preencha os valores.`,
    )
  }
  return value
}

/** URLs editáveis via .env.local — ideal para usar como template. */
export const env = {
  n8nWebhookInstantaneoUrl: () =>
    requireEnv('VITE_N8N_WEBHOOK_INSTANTANEO_URL'),
  n8nWebhookIterativoUrl: () =>
    requireEnv('VITE_N8N_WEBHOOK_ITERATIVO_URL'),
  /** API local (Express) que fala com o Postgres no Docker */
  apiUrl: () => requireEnv('VITE_API_URL'),
} as const

export const LIMITES = {
  maxChars: 150_000,
  timeoutMs: 120_000,
  ttlMinutos: 30,
  maxPerguntasAssistente: 5,
} as const

export const SINAL_GERANDO_CARDS = 'GERANDO CARDS...'
