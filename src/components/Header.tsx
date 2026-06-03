import type { ReactNode } from 'react'

interface HeaderProps {
  subtitle: string
  children?: ReactNode
}

export function Header({ subtitle, children }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-[#2d1b4e] to-[#4a2e6b] px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Anki Coach <span className="text-[#ffd700]">🧠</span>
        </h1>
        <p className="mt-2 text-white/90">{subtitle}</p>
        {children}
      </div>
    </header>
  )
}
