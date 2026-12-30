import { useEffect, useState } from 'react'
import { fetchCorrections } from '../api/expensesApi'
import { formatDay, formatTime } from '../dates'
import { santimToBirr } from '../money'
import { useExpenseText } from '../text'
import type { ExpenseCorrection, ExpenseDetails } from '../types/expense.types'

/** What the owner changed on one expense, when and why. */
export default function HistoryPanel({ expenseId }: { expenseId: string }) {
  const { t, lang } = useExpenseText()
  const [history, setHistory] = useState<ExpenseCorrection[] | 'loading' | 'failed'>('loading')

  useEffect(() => {
    let cancelled = false
    fetchCorrections(expenseId)
      .then((list) => !cancelled && setHistory(list))
      .catch(() => !cancelled && setHistory('failed'))
    return () => {
      cancelled = true
    }
  }, [expenseId])

  function show(details: Partial<ExpenseDetails>, field: keyof ExpenseDetails): string {
    const { amountSantim, category, date, description, paymentMethod } = details
    if (field === 'amountSantim' && amountSantim !== undefined) return `${santimToBirr(amountSantim)} ${t.birr}`
    if (field === 'category' && category) return t.categories[category]
    if (field === 'paymentMethod' && paymentMethod) return t.methods[paymentMethod]
    if (field === 'date' && date) return formatDay(date, lang)
    return description ?? ''
  }

  return (
    <div className="mt-3 rounded-xl bg-[#f6efe2] p-3 text-sm text-[#4a2c1d]">
      {history === 'loading' && <p>{t.loading}</p>}
      {history === 'failed' && <p role="alert">{t.historyFailed}</p>}
      {Array.isArray(history) && (
        <ul className="divide-y divide-[#e3d2b4]">
          {history.map((correction) => (
            <li key={correction.id} className="space-y-1 py-2 first:pt-0 last:pb-0">
              {(Object.keys(correction.after) as (keyof ExpenseDetails)[]).map((field) => (
                <p key={field} className="break-words text-[#2b1a12]">
                  {t.fields[field]}: {show(correction.before, field)} → <strong>{show(correction.after, field)}</strong>
                </p>
              ))}
              <p className="break-words">
                {t.reason.replace(' *', '')}: {correction.reason}
              </p>
              <p>
                {formatTime(correction.changedAt, lang)} · {correction.changedBy}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
