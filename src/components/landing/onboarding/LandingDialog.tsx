'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export default function LandingDialog({
  label,
  children,
  onClose
}: {
  label: string
  children: ReactNode
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div>
        <button className="round dismiss" type="button" aria-label="닫기" onClick={onClose}>
          <X className="i" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
