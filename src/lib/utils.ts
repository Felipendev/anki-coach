export function downloadCsv(csv: string, prefix = 'anki-deck') {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  const filename = `${prefix}-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.csv`

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export function estimarTokens(chars: number): number {
  return Math.ceil(chars / 4)
}

export function sessaoExpirada(ultimaInteracao: string): boolean {
  const diff = Date.now() - new Date(ultimaInteracao).getTime()
  return diff > 30 * 60 * 1000
}

export function criarMensagem(
  papel: 'sistema' | 'usuario' | 'assistente',
  texto: string,
) {
  return {
    papel,
    texto,
    timestamp: new Date().toISOString(),
  }
}
