import { useState } from 'react'
import { Header } from '@/components/Header'
import { StatusArea } from '@/components/StatusArea'
import { useAutoResizeTextarea } from '@/hooks/useAutoResizeTextarea'
import { env, LIMITES } from '@/config/env'
import { fetchN8n, contarCardsCsv } from '@/lib/n8n'
import { downloadCsv, estimarTokens } from '@/lib/utils'

export function InstantPage() {
  const [texto, setTexto] = useState('')
  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error'
    message: string
  }>({ type: 'idle', message: '' })
  const [loading, setLoading] = useState(false)
  const { ref: textareaRef } = useAutoResizeTextarea(texto, 600)

  const chars = texto.length
  const tokens = estimarTokens(chars)

  async function handleGerar() {
    const trimmed = texto.trim()

    if (!trimmed) {
      setStatus({ type: 'error', message: 'Cola alguma coisa aí 😉' })
      return
    }

    if (texto.length > LIMITES.maxChars) {
      setStatus({
        type: 'error',
        message:
          'Transcrição muito grande (máx 150.000 chars — equivale a ~2 horas de aula). Tenta dividir em 2 pedaços.',
      })
      return
    }

    setLoading(true)
    setStatus({ type: 'loading', message: 'Pensando... 🧠' })

    try {
      const csv = await fetchN8n(env.n8nWebhookInstantaneoUrl(), {
        transcricao: texto,
      })

      const quantidadeCards = contarCardsCsv(csv)

      if (quantidadeCards === 0) {
        throw new Error('CSV vazio')
      }

      downloadCsv(csv)
      setStatus({
        type: 'success',
        message: `Pronto! ${quantidadeCards} cards gerados 🎉`,
      })
    } catch {
      setStatus({
        type: 'error',
        message:
          'Ops, deu uma travadinha. Não foi sua culpa. Tenta de novo em 1 minutinho 🙂',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans">
      <Header subtitle="Cola a transcrição, recebe deck Anki. Direto." />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-8">
        <textarea
          ref={textareaRef}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={15}
          placeholder="Cola aqui o texto da aula..."
          className="w-full resize-none overflow-y-auto rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-800 shadow-sm focus:border-[#4a2e6b] focus:outline-none focus:ring-2 focus:ring-[#4a2e6b]/20"
          style={{ maxHeight: 600 }}
        />

        <p className="mt-2 text-sm text-gray-500">
          {chars} chars / ~{tokens} tokens
        </p>

        <button
          type="button"
          onClick={handleGerar}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-6 py-4 text-lg font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Gerar Deck Anki
        </button>

        <StatusArea type={status.type} message={status.message} />

        <p className="mt-6 text-center text-sm text-gray-400">
          <a href="/inicio" className="text-[#4a2e6b] hover:underline">
            Ver outros modos →
          </a>
        </p>
      </main>
    </div>
  )
}
