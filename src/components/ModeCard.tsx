import { Link } from 'react-router-dom'

interface ModeCardProps {
  title: string
  description: string
  to: string
}

export function ModeCard({ title, description, to }: ModeCardProps) {
  return (
    <div className="flex flex-col rounded-xl border border-[#4a2e6b]/20 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
      <h2 className="text-xl font-semibold text-[#2d1b4e]">{title}</h2>
      <p className="mt-3 flex-1 text-gray-600">{description}</p>
      <Link
        to={to}
        className="mt-6 inline-block rounded-lg bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-6 py-3 text-center font-medium text-white transition-opacity hover:opacity-90"
      >
        Começar
      </Link>
    </div>
  )
}
