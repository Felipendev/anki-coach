import { env } from '@/config/env'
import type { MensagemHistorico, SessaoIterativa, StatusSessao } from '@/types/sessao'

async function apiFetch(path: string, options: RequestInit = {}) {
  const response = await fetch(`${env.apiUrl()}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API ${response.status}`)
  }

  if (response.status === 204) return null
  return response.json()
}

export async function criarSessao(idSessao: string, transcricao: string) {
  await apiFetch('/api/sessoes', {
    method: 'POST',
    body: JSON.stringify({ id_sessao: idSessao, transcricao }),
  })
}

export async function atualizarSessao(
  idSessao: string,
  updates: {
    historico?: MensagemHistorico[]
    status?: StatusSessao
    transcricao?: string
  },
) {
  await apiFetch(`/api/sessoes/${idSessao}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  })
}

export async function buscarSessao(idSessao: string): Promise<SessaoIterativa> {
  return apiFetch(`/api/sessoes/${idSessao}`) as Promise<SessaoIterativa>
}
