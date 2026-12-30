import { isAxiosError } from 'axios'
import { useState, type FormEvent, type ReactNode } from 'react'
import { errorBox, input, plainButton, primaryButton } from '../../products/styles'
import { today } from '../dates'
import { birrToSantim, santimToBirr } from '../money'
import { useExpenseText } from '../text'
import type { Expense, ExpenseCategory, ExpenseDetails, PaymentMethod } from '../types/expense.types'

interface Props {
  /** The expense being corrected, or undefined when adding a new one. */
  expense?: Expense
  /** `changes` has every field when adding, and only the changed ones when correcting. */
  onSave: (changes: Partial<ExpenseDetails>, reason: string) => Promise<void>
  onBack: () => void
}

type FormError =
  | 'amountInvalid'
  | 'categoryRequired'
  | 'descriptionRequired'
  | 'dateInvalid'
  | 'reasonRequired'
  | 'nothingChanged'
  | 'saveFailed'
  | 'alreadySaved'
  | 'alreadyCancelled'

/**
 * Add / correct form. These checks are only for convenience; the server
 * (expenses.controller.ts parseDetails) runs the real validation.
 */
export default function ExpenseForm({ expense, onSave, onBack }: Props) {
  const { t } = useExpenseText()
  const [form, setForm] = useState({
    amount: expense ? santimToBirr(expense.amountSantim) : '',
    category: expense?.category ?? ('' as ExpenseCategory | ''),
    description: expense?.description ?? '',
    date: expense?.date ?? today(),
    paymentMethod: expense?.paymentMethod ?? ('CASH' as PaymentMethod),
    reason: '',
  })
  const [errors, setErrors] = useState<FormError[]>([])
  const [saving, setSaving] = useState(false)

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const amountSantim = birrToSantim(form.amount)
    const { category, date, paymentMethod } = form
    const description = form.description.trim()
    const reason = form.reason.trim()

    const found: FormError[] = []
    if (amountSantim === undefined) found.push('amountInvalid')
    if (!category) found.push('categoryRequired')
    if (!description) found.push('descriptionRequired')
    if (!date || date > today()) found.push('dateInvalid')
    if (expense && !reason) found.push('reasonRequired')
    setErrors(found)
    if (found.length || amountSantim === undefined || !category) return

    const details: ExpenseDetails = { amountSantim, category, description, date, paymentMethod }
    const changes: Partial<ExpenseDetails> = expense
      ? Object.fromEntries(
          Object.entries(details).filter(([key, value]) => value !== expense[key as keyof ExpenseDetails]),
        )
      : details
    if (Object.keys(changes).length === 0) {
      setErrors(['nothingChanged'])
      return
    }

    setSaving(true)
    try {
      await onSave(changes, reason)
    } catch (err) {
      const conflict = isAxiosError(err) && err.response?.status === 409
      setErrors([!conflict ? 'saveFailed' : expense ? 'alreadyCancelled' : 'alreadySaved'])
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-xl flex-col gap-4" noValidate>
      <h1 className="text-2xl font-bold">{expense ? t.correctTitle : t.addTitle}</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.amount}>
          <input
            value={form.amount}
            onChange={(e) => set('amount', e.target.value)}
            inputMode="decimal"
            autoFocus={!expense}
            className={input}
          />
        </Field>
        <Field label={`${t.category} *`}>
          <select
            value={form.category}
            onChange={(e) => set('category', e.target.value as ExpenseCategory)}
            className={input}
          >
            <option value="" disabled>
              {t.chooseCategory}
            </option>
            {Object.entries(t.categories).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label={t.description}>
        <input
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          placeholder={t.descriptionHint}
          maxLength={500}
          className={input}
        />
      </Field>

      <Field label={t.date}>
        <input
          type="date"
          value={form.date}
          max={today()}
          onChange={(e) => set('date', e.target.value)}
          className={input}
        />
      </Field>

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-[#4a2c1d]">{t.paymentMethod}</legend>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(t.methods).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-[#c9a15a] bg-[#fffaf0] px-2 text-center font-semibold text-[#4a2c1d] has-checked:border-[#4a2c1d] has-checked:bg-[#4a2c1d] has-checked:text-[#fffaf0] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#4a2c1d]"
            >
              <input
                type="radio"
                name="paymentMethod"
                value={value}
                checked={form.paymentMethod === value}
                onChange={() => set('paymentMethod', value as PaymentMethod)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      {expense && (
        <Field label={t.reason}>
          <input
            value={form.reason}
            onChange={(e) => set('reason', e.target.value)}
            placeholder={t.reasonHint}
            maxLength={500}
            className={input}
          />
        </Field>
      )}

      {errors.length > 0 && (
        <ul role="alert" className={errorBox}>
          {errors.map((err) => (
            <li key={err}>{t[err]}</li>
          ))}
        </ul>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onBack} disabled={saving} className={`${plainButton} flex-1`}>
          {t.back}
        </button>
        <button type="submit" disabled={saving} className={`${primaryButton} flex-1`}>
          {saving ? t.saving : t.save}
        </button>
      </div>
    </form>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-[#4a2c1d]">
      {label}
      {children}
    </label>
  )
}
