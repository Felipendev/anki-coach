export type PapelMensagem = 'sistema' | 'usuario' | 'assistente'

export interface MensagemHistorico {
  papel: PapelMensagem
  texto: string
  timestamp: string
}

export type StatusSessao = 'em_andamento' | 'concluida' | 'expirada'

export interface SessaoIterativa {
  id_sessao: string
  transcricao: string
  historico: MensagemHistorico[]
  status: StatusSessao
  criada_em: string
  ultima_interacao: string
}
