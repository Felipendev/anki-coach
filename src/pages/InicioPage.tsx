import { Header } from '@/components/Header'
import { ModeCard } from '@/components/ModeCard'

export function InicioPage() {
  return (
    <div className="min-h-screen bg-[#fafafa] font-sans">
      <Header subtitle="Escolhe seu modo abaixo" />

      <main className="mx-auto grid max-w-4xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-8">
        <ModeCard
          title="Modo Instantâneo 🎯"
          description="Cola transcrição, recebe deck direto."
          to="/"
        />
        <ModeCard
          title="Modo Iterativo 💬"
          description="O agente faz perguntas pra entender seu nível e intenção, depois gera deck personalizado."
          to="/iterativo"
        />
      </main>
    </div>
  )
}
