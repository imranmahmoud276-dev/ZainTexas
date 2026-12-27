import { isAxiosError } from 'axios'
import { useState, type FormEvent } from 'react'
import { dangerButton, errorBox, input, plainButton } from '../../products/styles'
import { useExpenseText } from '../text'

interface Props {
  onVoid: (reason: string) => Promise<void>
  onClose: () => void
}

/** Asks for a reason before an expense is cancelled. */
export default function VoidPanel({ onVoid, onClose }: Props) {
  const { t } = useExpenseText()
  const [reason, setReason] = useState('')
  const [error, setError] = useState<'reasonRequired' | 'saveFailed' | 'alreadyCancelled' | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!reason.trim()) {
      setError('reasonRequired')
      return
    }
    setError(null)
    setSaving(true)
    try {
      await onVoid(reason.trim())
    } catch (err) {
      setError(isAxiosError(err) && err.response?.status === 409 ? 'alreadyCancelled' : 'saveFailed')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-3 rounded-xl bg-[#f6efe2] p-3 text-sm" noValidate>
      <p>{t.voidQuestion}</p>
      <label className="flex flex-col gap-1 font-medium text-[#4a2c1d]">
        {t.reason}
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={500}
          autoFocus
          className={input}
        />
      </label>
      {error && (
        <p role="alert" className={errorBox}>
          {t[error]}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" disabled={saving} onClick={onClose} className={`${plainButton} flex-1`}>
          {t.back}
        </button>
        <button type="submit" disabled={saving} className={`${dangerButton} flex-1`}>
          {saving ? t.saving : t.voidConfirm}
        </button>
      </div>
    </form>
  )
}
