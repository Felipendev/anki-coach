import { LIMITES } from '@/config/env'

export function parseN8nOutput(data: unknown): string {
  const payload = Array.isArray(data) ? data[0] : data
  if (!payload || typeof payload !== 'object') {
    throw new Error('Resposta sem campo output')
  }
  const output = (payload as { output?: string }).output ?? ''
  if (!output) throw new Error('Resposta sem campo output')
  return output
}

export async function fetchN8n(
  url: string,
  body: Record<string, string>,
  headers: Record<string, string> = {},
): Promise<string> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), LIMITES.timeoutMs)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data: unknown = await response.json()
    return parseN8nOutput(data)
  } finally {
    clearTimeout(timeoutId)
  }
}

export function contarCardsCsv(csv: string): number {
  return csv.split('\n').filter((l) => l.trim().includes(';')).length
}

export function extrairCsvDeOutput(output: string, sinal: string): string | null {
  if (!output.includes(sinal)) return null
  return output.substring(output.indexOf(sinal) + sinal.length).trim()
}
