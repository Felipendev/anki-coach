type StatusType = 'idle' | 'loading' | 'success' | 'error'

interface StatusAreaProps {
  type: StatusType
  message: string
}

export function StatusArea({ type, message }: StatusAreaProps) {
  if (type === 'idle' || !message) return null

  const styles = {
    loading: 'text-[#4a2e6b] bg-[#ede4f7] border-[#4a2e6b]/20',
    success: 'text-green-800 bg-green-50 border-green-200',
    error: 'text-red-800 bg-red-50 border-red-200',
  }

  return (
    <div
      className={`mt-4 rounded-lg border px-4 py-3 text-sm ${styles[type === 'loading' ? 'loading' : type]}`}
      role="status"
    >
      {message}
    </div>
  )
}
