import { useState, useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import clsx from 'clsx'

const STORAGE_KEY = 'cardioai_disclaimer_dismissed'

export default function DisclaimerBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const dismissed = sessionStorage.getItem(STORAGE_KEY)
    if (!dismissed) setVisible(true)
  }, [])

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, '1')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      className={clsx(
        'bg-amber-50 border-b border-amber-200 px-4 py-2.5 z-40',
        'animate-fade-in'
      )}
      role="alert"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-2.5 flex-1">
          <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm text-amber-800 leading-snug">
            <span className="font-bold">Educational Prototype — </span>
            CardioAI is an educational ML prototype. Results are{' '}
            <span className="font-bold underline">NOT</span> a medical diagnosis. Always consult a qualified healthcare professional.
          </p>
        </div>
        <button
          onClick={dismiss}
          className="flex-shrink-0 p-1 text-amber-600 hover:text-amber-800 hover:bg-amber-100 rounded-lg transition-colors"
          aria-label="Dismiss disclaimer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
