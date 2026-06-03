import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { InstantPage } from '@/pages/InstantPage'
import { InicioPage } from '@/pages/InicioPage'

const IterativoPage = lazy(() =>
  import('@/pages/IterativoPage').then((m) => ({ default: m.IterativoPage })),
)

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InstantPage />} />
        <Route path="/inicio" element={<InicioPage />} />
        <Route
          path="/iterativo"
          element={
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#fafafa] text-[#4a2e6b]">
                  Carregando...
                </div>
              }
            >
              <IterativoPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
