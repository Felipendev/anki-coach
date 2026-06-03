import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Header } from '@/components/Header'
import { StatusArea } from '@/components/StatusArea'
import { useAutoResizeTextarea } from '@/hooks/useAutoResizeTextarea'
import { env, LIMITES, SINAL_GERANDO_CARDS } from '@/config/env'
import { fetchN8n, contarCardsCsv, extrairCsvDeOutput } from '@/lib/n8n'
import {
  atualizarSessao,
  buscarSessao,
  criarSessao,
} from '@/lib/sessoes'
import { criarMensagem, downloadCsv, sessaoExpirada } from '@/lib/utils'
import type { MensagemHistorico } from '@/types/sessao'

const MSG_LIMITE_SISTEMA =
  'Limite de perguntas atingido. Gere os cards agora com o contexto disponível, sinalizando com GERANDO CARDS...'

type Fase = 'setup' | 'chat' | 'expirada' | 'concluida'

export function IterativoPage() {
  const [fase, setFase] = useState<Fase>('setup')
  const [transcricao, setTranscricao] = useState('')
  const [idSessao, setIdSessao] = useState<string | null>(null)
  const [historico, setHistorico] = useState<MensagemHistorico[]>([])
  const [ultimaInteracao, setUltimaInteracao] = useState<string | null>(null)
  const [mensagemInput, setMensagemInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error'
    message: string
  }>({ type: 'idle', message: '' })

  const chatEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { ref: setupTextareaRef } = useAutoResizeTextarea(transcricao, 600)
  const { ref: chatTextareaRef, resize: resizeChat } = useAutoResizeTextarea(
    mensagemInput,
    200,
  )

  const mensagensVisiveis = historico.filter(
    (m) => m.papel === 'usuario' || m.papel === 'assistente',
  )

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensagensVisiveis.length, loading])

  useEffect(() => {
    if (fase === 'chat' && !loading) {
      inputRef.current?.focus()
    }
  }, [fase, loading, mensagensVisiveis.length])

  const verificarExpiracao = useCallback(async () => {
    if (!idSessao || !ultimaInteracao) return false

    if (!sessaoExpirada(ultimaInteracao)) return false

    await atualizarSessao(idSessao, { status: 'expirada' })
    setFase('expirada')
    setStatus({
      type: 'error',
      message:
        'Sessão expirou após 30min de inatividade. Inicia de novo, sem stress 🙂',
    })
    return true
  }, [idSessao, ultimaInteracao])

  async function processarResposta(
    sessaoId: string,
    output: string,
    historicoAtual: MensagemHistorico[],
  ): Promise<boolean> {
    const csv = extrairCsvDeOutput(output, SINAL_GERANDO_CARDS)

    if (csv !== null) {
      const quantidadeCards = contarCardsCsv(csv)
      if (quantidadeCards > 0) {
        downloadCsv(csv)
      }

      const msgAssistente = criarMensagem('assistente', output)
      const novoHistorico = [...historicoAtual, msgAssistente]

      await atualizarSessao(sessaoId, {
        historico: novoHistorico,
        status: 'concluida',
      })

      setHistorico(novoHistorico)
      setUltimaInteracao(new Date().toISOString())
      setFase('concluida')
      setStatus({
        type: 'success',
        message: `Deck gerado com ${quantidadeCards} cards 🎉`,
      })
      return true
    }

    const msgAssistente = criarMensagem('assistente', output)
    const novoHistorico = [...historicoAtual, msgAssistente]

    await atualizarSessao(sessaoId, { historico: novoHistorico })

    setHistorico(novoHistorico)
    setUltimaInteracao(new Date().toISOString())
    return false
  }

  async function handleIniciarSessao() {
    const trimmed = transcricao.trim()

    if (!trimmed) {
      setStatus({ type: 'error', message: 'Cola alguma coisa aí 😉' })
      return
    }

    if (transcricao.length > LIMITES.maxChars) {
      setStatus({
        type: 'error',
        message:
          'Transcrição muito grande (máx 150.000 chars — equivale a ~2 horas de aula). Tenta dividir em 2 pedaços.',
      })
      return
    }

    const novaId = crypto.randomUUID()
    setLoading(true)
    setStatus({ type: 'loading', message: 'Pensando... 🧠' })

    try {
      await criarSessao(novaId, transcricao)

      const msgUsuario = criarMensagem('usuario', transcricao)
      let historicoAtual: MensagemHistorico[] = [msgUsuario]

      const output = await fetchN8n(
        env.n8nWebhookIterativoUrl(),
        { mensagem: transcricao },
        { 'X-Sessao-Id': novaId },
      )

      setIdSessao(novaId)
      setUltimaInteracao(new Date().toISOString())

      const concluida = await processarResposta(novaId, output, historicoAtual)
      if (!concluida) {
        setFase('chat')
        setStatus({ type: 'idle', message: '' })
      }
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError'
      setStatus({
        type: 'error',
        message: isAbort
          ? 'Demorou demais. Tenta de novo 🙂'
          : 'Ops, deu uma travadinha. Não foi sua culpa. Tenta de novo em 1 minutinho 🙂',
      })
    } finally {
      setLoading(false)
    }
  }

  async function handleEnviar() {
    const trimmed = mensagemInput.trim()
    if (!trimmed || loading || !idSessao || fase === 'concluida') return

    if (await verificarExpiracao()) return

    setLoading(true)
    setStatus({ type: 'loading', message: 'Pensando... 🧠' })
    setMensagemInput('')

    try {
      let historicoAtual = [...historico]

      const perguntasAssistente = historicoAtual.filter(
        (m) => m.papel === 'assistente',
      ).length

      if (perguntasAssistente >= LIMITES.maxPerguntasAssistente) {
        const msgSistema = criarMensagem('sistema', MSG_LIMITE_SISTEMA)
        historicoAtual = [...historicoAtual, msgSistema]
      }

      const msgUsuario = criarMensagem('usuario', trimmed)
      historicoAtual = [...historicoAtual, msgUsuario]
      setHistorico(historicoAtual)
      await atualizarSessao(idSessao, { historico: historicoAtual })

      const output = await fetchN8n(
        env.n8nWebhookIterativoUrl(),
        { mensagem: trimmed },
        { 'X-Sessao-Id': idSessao },
      )

      const concluida = await processarResposta(idSessao, output, historicoAtual)
      if (!concluida) {
        setStatus({ type: 'idle', message: '' })
      }
    } catch (err) {
      const isAbort = err instanceof DOMException && err.name === 'AbortError'
      setStatus({
        type: 'error',
        message: isAbort
          ? 'Demorou demais. Tenta de novo 🙂'
          : 'Ops, deu uma travadinha. Não foi sua culpa. Tenta de novo em 1 minutinho 🙂',
      })
    } finally {
      setLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleEnviar()
    }
  }

  function handleRecomecar() {
    setFase('setup')
    setTranscricao('')
    setIdSessao(null)
    setHistorico([])
    setUltimaInteracao(null)
    setMensagemInput('')
    setStatus({ type: 'idle', message: '' })
  }

  // Verifica TTL ao montar se houver sessão ativa (edge case)
  useEffect(() => {
    if (!idSessao || fase !== 'chat') return

    void (async () => {
      try {
        const sessao = await buscarSessao(idSessao)
        if (sessaoExpirada(sessao.ultima_interacao)) {
          await verificarExpiracao()
        }
      } catch {
        // sessão inexistente — ignora
      }
    })()
  }, [idSessao, fase, verificarExpiracao])

  const inputDesabilitado =
    loading || fase === 'concluida' || fase === 'expirada'

  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] font-sans">
      <Header subtitle="Modo iterativo — conversa com o agente antes de gerar o deck." />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-8">
        {fase === 'setup' && (
          <>
            <textarea
              ref={setupTextareaRef}
              value={transcricao}
              onChange={(e) => setTranscricao(e.target.value)}
              rows={15}
              placeholder="Cola aqui o texto da aula..."
              className="w-full resize-none overflow-y-auto rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-800 shadow-sm focus:border-[#4a2e6b] focus:outline-none focus:ring-2 focus:ring-[#4a2e6b]/20"
              style={{ maxHeight: 600 }}
            />

            <button
              type="button"
              onClick={handleIniciarSessao}
              disabled={loading}
              className="mt-6 w-full rounded-lg bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-6 py-4 text-lg font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Iniciar Sessão
            </button>
          </>
        )}

        {(fase === 'chat' || fase === 'concluida' || fase === 'expirada') && (
          <>
            <div className="mb-4 flex-1 space-y-3 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4" style={{ minHeight: 300, maxHeight: 'calc(100vh - 320px)' }}>
              {mensagensVisiveis.map((msg, i) => (
                <div
                  key={`${msg.timestamp}-${i}`}
                  className={`flex ${msg.papel === 'usuario' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap ${
                      msg.papel === 'usuario'
                        ? 'bg-[#ede4f7] text-[#2d1b4e]'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {msg.texto}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl bg-gray-100 px-4 py-2 text-sm text-gray-500">
                    Pensando... 🧠
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {fase !== 'expirada' && fase !== 'concluida' && (
              <div className="mt-auto">
                <div className="flex items-end gap-3">
                  <textarea
                    ref={(el) => {
                      chatTextareaRef.current = el
                      inputRef.current = el
                    }}
                    value={mensagemInput}
                    onChange={(e) => {
                      setMensagemInput(e.target.value)
                      resizeChat()
                    }}
                    onKeyDown={handleKeyDown}
                    rows={4}
                    disabled={inputDesabilitado}
                    placeholder="Sua resposta..."
                    className="w-[80%] resize-none overflow-y-auto rounded-lg border border-gray-200 bg-white px-4 py-3 text-gray-800 shadow-sm focus:border-[#4a2e6b] focus:outline-none focus:ring-2 focus:ring-[#4a2e6b]/20 disabled:opacity-50"
                    style={{ maxHeight: 200 }}
                  />
                  <button
                    type="button"
                    onClick={handleEnviar}
                    disabled={inputDesabilitado || !mensagemInput.trim()}
                    className="rounded-lg bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-6 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Enviar
                  </button>
                </div>
                <p className="mt-2 text-xs text-gray-400">
                  Enter pra quebrar linha • Cmd/Ctrl+Enter pra enviar
                </p>
              </div>
            )}

            {fase === 'expirada' && (
              <button
                type="button"
                onClick={handleRecomecar}
                className="mt-4 w-full rounded-lg bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-6 py-3 font-medium text-white"
              >
                Recomeçar
              </button>
            )}
          </>
        )}

        <StatusArea type={status.type} message={status.message} />

        <p className="mt-6 text-center text-sm text-gray-400">
          <Link to="/inicio" className="text-[#4a2e6b] hover:underline">
            ← Voltar aos modos
          </Link>
        </p>
      </main>
    </div>
  )
}
